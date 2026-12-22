import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { buildHintResult, gradeEssayFallback, isHintRequest } from './src/game/npcEssay.ts';
import type { EssayGradeResult, EssayGradeStatus } from './src/game/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const GRADE_SYSTEM_INSTRUCTION = `Bạn là giáo viên Địa lí – Khoa học Tự nhiên thân thiện đang chấm câu trả lời tự luận ngắn bằng tiếng Việt của học sinh trong trò chơi 3D "Mùa Đông Mẫu Sơn".

Câu hỏi của bạn Minh:
"Ê bạn ơi, tớ run lập cập nãy giờ rồi! Bạn có biết nguyên nhân tại sao ở Lạng Sơn lại lạnh thấu xương, thậm chí có băng giá thế này không? Sao cùng một nước mà trong miền Nam giờ này vẫn nắng chang chang, chẳng lạnh tí nào vậy?"

4 ý chuẩn địa lí - khoa học tự nhiên cần đối chiếu:
(1) Gió mùa Đông Bắc / khối không khí lạnh từ phương Bắc tràn xuống trực tiếp Lạng Sơn.
(2) Độ cao địa hình vùng núi Mẫu Sơn (càng lên cao nhiệt độ càng giảm nên dễ xuất hiện băng giá, sương muối).
(3) Sự khác biệt về vĩ độ: Miền Bắc xa Xích đạo hơn (mùa đông góc chiếu Mặt Trời nhỏ), còn miền Nam gần Xích đạo nên nắng nóng quanh năm.
(4) Địa hình chắn gió: Dãy núi Bạch Mã (Trường Sơn) chắn lại làm khối không khí lạnh suy yếu trước khi vào miền Nam.

QUY TẮC ƯU TIÊN SỐ 1 — TRẠNG THÁI "can_goi_y":
Kiểm tra ĐẦU TIÊN trước khi chấm đúng/sai! Nếu câu trả lời của học sinh thuộc một trong các dạng sau:
- Thừa nhận chưa biết / không hiểu: "không biết", "chưa biết", "ko biết", "k biết", "không hiểu", "chưa hiểu", "em chịu", "tớ chịu", "bó tay", "quên rồi", "không rõ", "bí rồi".
- Hỏi ngược lại hoặc nhờ gợi ý: câu kết thúc bằng dấu "?", hoặc có cụm "tại sao", "vì sao", "là gì", "gợi ý", "nói đi", "giải thích đi", "chỉ tớ với", "đáp án là gì".
- Nhập quá ngắn, bỏ lửng hoặc ký tự như "?", "...", "hmm".
-> BẮT BUỘC trả về: trang_thai = "can_goi_y", passed = false, wrongPoints = [] (mảng rỗng tuyệt đối!), correctPoints = [], missingPoints = []. TUYỆT ĐỐI KHÔNG phê bình hay gắn nhãn hiểu sai!

QUY TẮC PHÁT HIỆN HIỂU NHẦM (wrongPoints - thẻ đỏ):
- CHỈ được đưa vào wrongPoints khi học sinh nêu nhận định SAI về mặt khoa học/địa lí rõ ràng, ví dụ:
  + Nói Lạng Sơn gần biển / giáp biển.
  + Nói mùa đông là do Trái Đất ở xa Mặt Trời.
  + Nói do nhiều cây xanh, nhà bê tông, điều hòa gây băng giá.
  + Nói miền Nam nóng chỉ vì có biển.
- Nếu câu trả lời chỉ đơn giản là thiếu ý hoặc nói chung chung (ví dụ "vì mùa đông nên lạnh", "trời rét thôi"):
  -> TUYỆT ĐỐI KHÔNG đưa vào wrongPoints (để wrongPoints = []!). Chỉ đặt trang_thai = "chua_du" và liệt kê ý cần bổ sung vào missingPoints (thẻ vàng gợi mở).

Quy tắc tổng hợp trang_thai:
- "can_goi_y": thuộc nhóm chưa biết / hỏi lại / xin gợi ý / quá ngắn (wrongPoints = []).
- "dat": passed = true CHỈ KHI nêu được từ 2/4 ý chuẩn trở lên, có cả nguyên nhân miền Bắc lạnh (ý 1 hoặc 2) VÀ miền Nam ấm (ý 3 hoặc 4), VÀ wrongPoints rỗng.
- "sai": có ít nhất 1 hiểu nhầm khoa học rõ ràng trong wrongPoints.
- "chua_du": thiếu ý hoặc chung chung nhưng KHÔNG có hiểu nhầm khoa học (wrongPoints = []).

Viết nhận xét ngắn gọn, ấm áp, khích lệ kiểu bạn học/giáo viên tiểu học–THCS bằng tiếng Việt.`;

const GRADE_SCHEMA = {
  type: 'object',
  properties: {
    trang_thai: { type: 'string', enum: ['can_goi_y', 'dat', 'chua_du', 'sai'] },
    passed: { type: 'boolean' },
    correctPoints: { type: 'array', items: { type: 'string' } },
    wrongPoints: { type: 'array', items: { type: 'string' } },
    missingPoints: { type: 'array', items: { type: 'string' } },
    summary: { type: 'string' },
    matchedNorth: { type: 'boolean' },
    matchedSouth: { type: 'boolean' },
  },
  required: ['trang_thai', 'passed', 'correctPoints', 'wrongPoints', 'missingPoints', 'summary'],
};

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/grade-explanation', async (req, res) => {
    const rawAnswer = typeof req.body?.answer === 'string' ? req.body.answer.trim() : '';
    if (!rawAnswer) {
      res.status(400).json({ error: 'Vui lòng nhập câu trả lời trước khi gửi cho Minh.' });
      return;
    }
    const answer = rawAnswer.slice(0, 800);

    // Priority check BEFORE calling Gemini: guaranteed instant friendly hint card
    if (isHintRequest(answer)) {
      res.json(buildHintResult('fallback'));
      return;
    }

    if (!ai) {
      res.json(gradeEssayFallback(answer));
      return;
    }

    try {
      const geminiPromise = ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        system_instruction: GRADE_SYSTEM_INSTRUCTION,
        input: `Câu trả lời của học sinh:\n"${answer}"`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: GRADE_SCHEMA,
        },
        store: false,
      });
      geminiPromise.catch(() => {});

      let timer: ReturnType<typeof setTimeout> | undefined;
      const timeoutPromise = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Gemini grading timed out (18s)')), 18000);
      });

      const interaction = await Promise.race([geminiPromise, timeoutPromise]).finally(() => {
        if (timer) clearTimeout(timer);
      });

      const jsonText = interaction.output_text?.trim();
      if (!jsonText) {
        res.json(gradeEssayFallback(answer));
        return;
      }

      const parsed = JSON.parse(jsonText) as Partial<EssayGradeResult>;
      const rawStatus = parsed.trang_thai;
      if (rawStatus === 'can_goi_y') {
        res.json(buildHintResult('gemini'));
        return;
      }

      const correctPoints = Array.isArray(parsed.correctPoints)
        ? parsed.correctPoints.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        : [];
      const wrongPoints = Array.isArray(parsed.wrongPoints)
        ? parsed.wrongPoints.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        : [];
      const missingPoints = Array.isArray(parsed.missingPoints)
        ? parsed.missingPoints.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        : [];

      const passed = Boolean(parsed.passed) && correctPoints.length >= 2 && wrongPoints.length === 0;
      const status: EssayGradeStatus = passed
        ? 'dat'
        : wrongPoints.length > 0
          ? 'sai'
          : 'chua_du';

      const result: EssayGradeResult = {
        passed,
        trang_thai: status,
        correctPoints,
        wrongPoints,
        missingPoints,
        summary:
          typeof parsed.summary === 'string' && parsed.summary.trim().length > 0
            ? parsed.summary.trim()
            : passed
              ? 'Tuyệt vời! Bạn giải thích rất rõ ràng cả miền Bắc và miền Nam.'
              : wrongPoints.length > 0
                ? 'Có một vài điểm hiểu nhầm cần chỉnh lại một chút nhé!'
                : 'Bạn thử bổ sung thêm các ý còn thiếu ở thẻ vàng nhé!',
        matchedNorth: typeof parsed.matchedNorth === 'boolean' ? parsed.matchedNorth : undefined,
        matchedSouth: typeof parsed.matchedSouth === 'boolean' ? parsed.matchedSouth : undefined,
        source: 'gemini',
      };
      res.json(result);
    } catch (err) {
      console.info(
        '[grade-explanation] Falling back to keyword grader:',
        err instanceof Error ? err.message : err
      );
      res.json(gradeEssayFallback(answer));
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('App build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mau Son 3D server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
