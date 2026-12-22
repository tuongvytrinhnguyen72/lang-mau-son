import type { EssayGradeResult } from './types';

/** Exact verbatim dialogue requested for NPC Minh */
export const MINH_DIALOGUE =
  'Ê bạn ơi, tớ run lập cập nãy giờ rồi! Bạn có biết nguyên nhân tại sao ở Lạng Sơn lại lạnh thấu xương, thậm chí có băng giá thế này không? Sao cùng một nước mà trong miền Nam giờ này vẫn nắng chang chang, chẳng lạnh tí nào vậy?';

export const MINH_HINT =
  'Gợi ý nhỏ: Hãy thử nghĩ về (1) hướng gió thổi từ phương Bắc xuống, (2) độ cao ở Mẫu Sơn, (3) vị trí miền Bắc/miền Nam so với Xích đạo (vĩ độ), và (4) dãy núi lớn nào chắn gió ở miền Trung nhé!';

export const MINH_FULL_SOLUTION =
  'Lạng Sơn lạnh giá và có băng giá vì đón trực tiếp gió mùa Đông Bắc lạnh từ phương Bắc tràn xuống, kết hợp độ cao ở Mẫu Sơn nên nhiệt độ giảm mạnh theo độ cao. Miền Nam vẫn nắng ấm vì nằm gần Xích đạo hơn (góc chiếu Mặt Trời lớn quanh năm) và được dãy núi Bạch Mã (Trường Sơn) chắn gió làm khối không khí lạnh suy yếu trước khi đi vào Nam.';

export const MINH_PROGRESSIVE_HINTS = {
  level1: {
    message:
      'Không sao đâu, câu này hơi khó thật! Để tớ gợi ý nhé: Mùa đông có một loại gió lạnh thổi từ phương Bắc xuống, cộng thêm việc tụi mình đang đứng trên núi rất cao... Còn miền Nam thì nằm gần đường nào trên bản đồ nhỉ?',
    keywords: ['Gió mùa Đông Bắc', 'độ cao núi Mẫu Sơn', 'Xích đạo'],
  },
  level2: {
    message:
      'Cố lên chút nữa nha! Ở miền Trung có một dãy núi nổi tiếng đóng vai trò như "bức tường" chắn gió lạnh không cho tràn sâu vào miền Nam — đó chính là dãy núi Bạch Mã! Bạn thử ghép các từ khóa dưới đây hoặc nghe tớ giải thích trọn vẹn nhé.',
    keywords: ['Gió mùa Đông Bắc', 'độ cao núi Mẫu Sơn', 'Xích đạo', 'dãy núi Bạch Mã'],
  },
};

export interface RubricPoint {
  id: 'monsoon' | 'altitude' | 'latitude' | 'barrier';
  label: string;
  praise: string;
  missingTip: string;
}

export const RUBRIC_POINTS: RubricPoint[] = [
  {
    id: 'monsoon',
    label: 'Gió mùa Đông Bắc',
    praise: 'Bạn đã nêu đúng gió mùa Đông Bắc / khối không khí lạnh từ phương Bắc tràn xuống trực tiếp Lạng Sơn.',
    missingTip: 'Bổ sung ý gió mùa Đông Bắc (không khí lạnh từ phương Bắc) tràn thẳng xuống miền Bắc và Lạng Sơn.',
  },
  {
    id: 'altitude',
    label: 'Độ cao địa hình Mẫu Sơn',
    praise: 'Rất chuẩn! Bạn nhớ quy luật càng lên núi cao nhiệt độ càng giảm nên Mẫu Sơn dễ có băng giá, sương muối.',
    missingTip: 'Nhắc thêm độ cao vùng núi Mẫu Sơn: càng lên cao nhiệt độ càng giảm nên dễ xuất hiện băng giá, sương muối.',
  },
  {
    id: 'latitude',
    label: 'Khác biệt vĩ độ (Bắc - Nam)',
    praise: 'Chuẩn xác! Miền Bắc xa Xích đạo (mùa đông góc chiếu Mặt Trời nhỏ), còn miền Nam gần Xích đạo nên nắng ấm quanh năm.',
    missingTip: 'Giải thích sự khác biệt vĩ độ: miền Bắc xa Xích đạo hơn, miền Nam gần Xích đạo nên nhận được nhiều nhiệt hơn quanh năm.',
  },
  {
    id: 'barrier',
    label: 'Địa hình chắn gió (dãy Bạch Mã)',
    praise: 'Tuyệt vời! Bạn chỉ ra đúng dãy Bạch Mã (Trường Sơn) chắn lại làm khối khí lạnh suy yếu trước khi vào miền Nam.',
    missingTip: 'Thêm vai trò chắn gió của dãy núi Bạch Mã (Trường Sơn) khiến gió lạnh suy yếu trước khi tới miền Nam.',
  },
];

function normalizeVi(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasAny(norm: string, patterns: string[]): boolean {
  return patterns.some((p) => norm.includes(p));
}

const ADMIT_UNKNOWN_PATTERNS: RegExp[] = [
  /\bkhong biet\b/,
  /\bchua biet\b/,
  /\bko biet\b/,
  /\bk biet\b/,
  /\bkhong bik\b/,
  /\bko bik\b/,
  /\bk bik\b/,
  /\bkhong hieu\b/,
  /\bchua hieu\b/,
  /\bem chiu\b/,
  /\bto chiu\b/,
  /\bminh chiu\b/,
  /\bchiu thua\b/,
  /\bbo tay\b/,
  /\bquen roi\b/,
  /\bkhong ro\b/,
  /\bbi roi\b/,
  /\bkhong nho\b/,
  /\bidk\b/,
];

const ASK_BACK_PATTERNS: RegExp[] = [
  /\btai sao\b/,
  /\bvi sao\b/,
  /\bla gi\b/,
  /\bgoi y\b/,
  /\bnoi di\b/,
  /\bgiai thich di\b/,
  /\bchi to voi\b/,
  /\bchi minh voi\b/,
  /\bdap an la gi\b/,
  /\bgiup voi\b/,
  /\bgiup to\b/,
];

const SHORT_FILLERS = new Set(['hmm', 'hm', 'hmmm', 'uhm', 'um', 'uh', 'a', 'o', 'k', 'ko', 'ok', 'chịu', 'chiu', 'bi']);

/**
 * Priority check for student answers expressing uncertainty, asking back,
 * requesting a hint, or entering trivial/empty punctuation ("?", "...", "hmm").
 * Must ALWAYS run before grading so the UI never shows a red error card.
 */
export function isHintRequest(rawAnswer: string): boolean {
  const trimmed = rawAnswer.trim();
  if (!trimmed) return true;
  if (trimmed.endsWith('?')) return true;

  const norm = normalizeVi(trimmed);
  if (norm.length < 3) return true;
  if (SHORT_FILLERS.has(norm)) return true;

  if (ADMIT_UNKNOWN_PATTERNS.some((re) => re.test(norm))) return true;
  if (ASK_BACK_PATTERNS.some((re) => re.test(norm))) return true;

  return false;
}

export function buildHintResult(source: 'gemini' | 'fallback' = 'fallback'): EssayGradeResult {
  return {
    passed: false,
    trang_thai: 'can_goi_y',
    correctPoints: [],
    wrongPoints: [],
    missingPoints: [],
    summary: MINH_PROGRESSIVE_HINTS.level1.message,
    source,
    matchedNorth: false,
    matchedSouth: false,
  };
}

/**
 * Deterministic Vietnamese keyword + misconception grader used as fallback
 * when Gemini API is unavailable or returns an error, and covered by unit tests.
 */
export function gradeEssayFallback(rawAnswer: string): EssayGradeResult {
  // 1. Always check can_goi_y FIRST so "không biết", questions, or "..." never show a red card
  if (isHintRequest(rawAnswer)) {
    return buildHintResult('fallback');
  }

  const norm = normalizeVi(rawAnswer);
  const correctPoints: string[] = [];
  const wrongPoints: string[] = [];
  const missingPoints: string[] = [];
  const matchedIds = new Set<RubricPoint['id']>();

  if (norm.length < 6) {
    return buildHintResult('fallback');
  }

  // Detect the 4 standard geography/science concepts
  const hitMonsoon = hasAny(norm, [
    'gio mua dong bac',
    'gio mua',
    'khong khi lanh',
    'khi lanh',
    'gio lanh',
    'phuong bac',
    'dot ret',
    'trung quoc',
    'xibia',
    'siberia',
    'ap cao',
    'don truc tiep',
    'dong bac',
  ]);
  const hitAltitude = hasAny(norm, [
    'do cao',
    'nui cao',
    'dinh nui',
    'len cao',
    'cang cao',
    'dia hinh cao',
    'mien nui',
    'vung nui',
    'dinh mau son',
    'mau son cao',
    'giam nhiet do',
    'giam theo do cao',
    '1500',
    '1 500',
    'bang gia',
    'suong muoi',
  ]) && hasAny(norm, ['cao', 'nui', 'dinh', 'dia hinh', '1500', '1 500', 'mau son']);

  const hitLatitude = hasAny(norm, [
    'vi do',
    'xich dao',
    'goc chieu',
    'mat troi chieu',
    'xa xich dao',
    'gan xich dao',
    'khi hau nhiet doi',
    'can xich dao',
    'mien nam nong quanh nam',
    'nong quanh nam',
    'nang quanh nam',
    'nhieu nang hon',
    'nhieu nhiet hon',
    'gan chi tuyen',
    'chi tuyen',
    'ban cau bac',
  ]);

  const hitBarrier = hasAny(norm, [
    'bach ma',
    'truong son',
    'day nui chan',
    'chan gio',
    'chan khong khi lanh',
    'can gio',
    'chan lai',
    'suy yeu',
    'hoanh son',
    'hai van',
    'deo hai van',
    'chan dot lanh',
  ]);

  if (hitMonsoon) matchedIds.add('monsoon');
  if (hitAltitude) matchedIds.add('altitude');
  if (hitLatitude) matchedIds.add('latitude');
  if (hitBarrier) matchedIds.add('barrier');

  // Detect common geographic misconceptions & vague answers
  if (hasAny(norm, ['gan bien', 'sat bien', 'giap bien', 'o bien', 'gio bien lanh', 'bien dong lam lanh'])) {
    wrongPoints.push(
      'Nhầm lẫn: Lạng Sơn là tỉnh miền núi biên giới phía Bắc (không giáp biển). Lạnh sâu là do gió mùa Đông Bắc và địa hình núi cao.'
    );
  }
  if (hasAny(norm, ['trai dat xa mat troi', 'xa mat troi hon', 'o xa mat troi', 'cach xa mat troi'])) {
    wrongPoints.push(
      'Nhầm lẫn: Mùa đông không phải do Trái Đất ở xa Mặt Trời, mà do độ nghiêng trục Trái Đất làm góc chiếu Mặt Trời vào mùa đông ở bán cầu Bắc nhỏ hơn.'
    );
  }
  if (hasAny(norm, ['nhieu cay', 'do nhieu cay', 'do nha be tong', 'nhieu be tong', 'dieu hoa', 'do may lanh'])) {
    wrongPoints.push(
      'Nhầm lẫn: Nhiều cây xanh hay nhà bê tông không phải nguyên nhân chính tạo ra băng giá rét hại trên diện rộng ở Mẫu Sơn.'
    );
  }
  if (hasAny(norm, ['mien nam co bien nen nong', 'mien nam o gan bien nen nong'])) {
    wrongPoints.push(
      'Chưa chính xác: Miền Nam nóng quanh năm chủ yếu do nằm gần Xích đạo (vĩ độ thấp) và được dãy Bạch Mã chắn gió lạnh, không chỉ vì gần biển.'
    );
  }

  for (const r of RUBRIC_POINTS) {
    if (matchedIds.has(r.id)) {
      correctPoints.push(r.praise);
    } else {
      missingPoints.push(r.missingTip);
    }
  }

  // STRICT rule: Red cards (wrongPoints) are ONLY for actual scientific/geographic misconceptions.
  // Vague/incomplete answers like "vì mùa đông nên lạnh" only show yellow missing-point cards!
  const matchedNorth = matchedIds.has('monsoon') || matchedIds.has('altitude');
  const matchedSouth = matchedIds.has('latitude') || matchedIds.has('barrier');
  const hasSeriousWrong = wrongPoints.length > 0;
  const passed = matchedIds.size >= 2 && matchedNorth && matchedSouth && !hasSeriousWrong;

  const trang_thai: EssayGradeResult['trang_thai'] = passed
    ? 'dat'
    : hasSeriousWrong
      ? 'sai'
      : 'chua_du';

  let summary: string;
  if (passed) {
    summary =
      matchedIds.size === 4
        ? 'Xuất sắc tuyệt đối! Bạn nêu trọn vẹn cả 4 ý địa lí giải thích rõ ràng sự khác biệt giữa Lạng Sơn và miền Nam!'
        : `Tuyệt vời! Bạn nêu đúng ${matchedIds.size}/4 ý chuẩn và giải thích rõ cả hai miền Bắc – Nam.`;
  } else if (hasSeriousWrong) {
    summary = 'Có một vài điểm hiểu nhầm cần chỉnh lại một chút nhé. Bạn xem thẻ đỏ rồi thử trả lời lại cho Minh nha!';
  } else if (matchedIds.size >= 2 && (!matchedNorth || !matchedSouth)) {
    summary = 'Bạn đã nắm được một vế rất tốt! Hãy bổ sung thêm lý do của miền còn lại (Bắc hoặc Nam) để qua màn nhé.';
  } else if (matchedIds.size === 1) {
    summary = 'Đúng hướng rồi đó! Bạn bổ sung thêm các gợi ý màu vàng để hoàn thiện câu trả lời nha.';
  } else {
    summary = 'Ý của bạn hơi chung chung thôi, không sao đâu! Bạn xem các gợi ý màu vàng bên dưới rồi nói cụ thể hơn cho Minh nhé.';
  }

  return {
    passed,
    trang_thai,
    correctPoints,
    wrongPoints,
    missingPoints,
    summary,
    source: 'fallback',
    matchedNorth,
    matchedSouth,
  };
}
