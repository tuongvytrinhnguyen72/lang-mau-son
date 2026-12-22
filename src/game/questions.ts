import type { QuizQuestion } from './types';

export const OUTDOOR_TEMP_C = 4;

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    zoneId: 'house',
    zoneLabel: 'Hiên nhà trình tường',
    scenarioHint: 'Gió mùa Đông Bắc thổi mạnh, nhiệt độ ngoài trời giảm xuống còn 4°C.',
    prompt:
      'Khi trời trở lạnh, nhiệt độ dưới 7 độ C, bạn sẽ làm gì để bảo vệ sức khỏe của bản thân?',
    goodEndingBadge: 'Chống rét chủ động',
    badEndingBadge: 'Nguy cơ cảm lạnh',
    options: [
      {
        letter: 'A',
        text: 'Mặc phong phanh cho thoải mái rồi chạy bộ sớm ngoài trời gió lạnh.',
        isCorrect: false,
        feedbackTitle: 'Chưa an toàn! Cơ thể dễ mất nhiệt đột ngột',
        feedbackDetail:
          'Dưới 7°C kèm gió lạnh, mặc mỏng khi vận động sớm làm mạch máu co đột ngột, mồ hôi ngấm lạnh dễ gây cảm cúm và viêm phổi.',
        healthDelta: -18,
        actionKind: 'shiver-hard',
      },
      {
        letter: 'B',
        text: 'Mặc ấm nhiều lớp, giữ ấm cổ - tay - chân, uống nước ấm, hạn chế ra gió và theo dõi thông báo nghỉ học khi dưới ngưỡng rét hại.',
        isCorrect: true,
        feedbackTitle: 'Tuyệt vời! Bạn xử lý rất thông minh và khoa học',
        feedbackDetail:
          'Mặc nhiều lớp giúp giữ lớp không khí cách nhiệt quanh cơ thể. Giữ ấm cổ, bàn tay, bàn chân và uống nước ấm giúp duy trì thân nhiệt ổn định trong đợt rét hại.',
        healthDelta: 12,
        actionKind: 'put-on-coat',
      },
      {
        letter: 'C',
        text: 'Tắm nước thật nóng rồi bước ngay ra ngoài hiên sân hóng gió cho mát.',
        isCorrect: false,
        feedbackTitle: 'Nguy hiểm! Dễ sốc nhiệt do chênh lệch nhiệt độ',
        feedbackDetail:
          'Nước nóng làm giãn nở mạch máu ngoài da; bước ngay ra gió 4°C khiến cơ thể co mạch đột ngột, dễ chóng mặt, cảm lạnh nặng hoặc co giật.',
        healthDelta: -20,
        actionKind: 'sneeze-headache',
      },
      {
        letter: 'D',
        text: 'Ngồi im ngoài hiên đón gió lạnh và uống nước đá/nước lạnh.',
        isCorrect: false,
        feedbackTitle: 'Cơ thể bị hạ thân nhiệt nhanh chóng',
        feedbackDetail:
          'Ngồi yên ngoài gió 4°C khiến cơ thể không sinh nhiệt, kết hợp nước lạnh làm giảm nhiệt từ bên trong, dễ đau họng và hạ thân nhiệt.',
        healthDelta: -16,
        actionKind: 'shiver-hard',
      },
    ],
  },
  {
    id: 2,
    zoneId: 'kitchen',
    zoneLabel: 'Khu bếp củi liền kề',
    scenarioHint: 'Trời sập tối, nhiệt độ có thể xuống gần 2°C. Gia đình chuẩn bị sưởi ấm ban đêm.',
    prompt:
      'Vào ban đêm rét đậm tại nhà trình tường, cách sưởi ấm nào vừa ấm vừa an toàn tính mạng?',
    goodEndingBadge: 'Sưởi ấm an toàn',
    badEndingBadge: 'Cảnh báo khí CO độc',
    options: [
      {
        letter: 'A',
        text: 'Đóng kín mít mọi cửa rồi đặt chậu than tổ ong/bếp củi ngay trong phòng ngủ để giữ hơi ấm.',
        isCorrect: false,
        feedbackTitle: 'Cực kỳ nguy hiểm! Nguy cơ ngộ độc khí CO',
        feedbackDetail:
          'Đốt than/củi trong phòng kín sinh ra khí CO (cacbon monoxit) không màu, không mùi. Ngủ quên hít phải có thể gây ngạt thở, hôn mê và tử vong.',
        healthDelta: -26,
        actionKind: 'smoke-cough',
      },
      {
        letter: 'B',
        text: 'Mặc đồ ngủ giữ nhiệt, đắp chăn bông dày kín kẽ; nếu sưởi bằng bếp củi ngoài gian bếp thì luôn mở hé cửa sổ thông gió và dập tắt trước khi ngủ.',
        isCorrect: true,
        feedbackTitle: 'Rất chính xác! Gia đình bạn vừa ấm áp vừa an toàn',
        feedbackDetail:
          'Thông gió tự nhiên giúp thoát khói và khí độc CO, còn giữ nhiệt bằng chăn ấm và quần áo là giải pháp an toàn nhất cho giấc ngủ mùa đông.',
        healthDelta: 12,
        actionKind: 'vent-window-warm',
      },
      {
        letter: 'C',
        text: 'Mở toang toàn bộ cửa sổ và cửa chính để thông thoáng, nằm sát nền đất cho dễ thở.',
        isCorrect: false,
        feedbackTitle: 'Gió lùa trực tiếp gây nhiễm lạnh sâu',
        feedbackDetail:
          'Mở toang cửa trong đêm 2–4°C và nằm sát nền đất ẩm lạnh làm cơ thể mất nhiệt liên tục, rất dễ đau khớp và viêm đường hô hấp.',
        healthDelta: -16,
        actionKind: 'shiver-hard',
      },
      {
        letter: 'D',
        text: 'Để máy sưởi điện sát cạnh chăn bông và ổ cắm cũ suốt cả đêm không ai trông.',
        isCorrect: false,
        feedbackTitle: 'Nguy cơ chập điện và cháy nổ ban đêm',
        feedbackDetail:
          'Vật liệu dễ cháy như chăn bông, rơm khô đặt sát thiết bị tỏa nhiệt cao có thể bén lửa bất cứ lúc nào khi cả nhà đang ngủ.',
        healthDelta: -18,
        actionKind: 'smoke-cough',
      },
    ],
  },
  {
    id: 3,
    zoneId: 'courtyard',
    zoneLabel: 'Sân 4°C & Đường dốc đá',
    scenarioHint: 'Sáng sớm có sương muối phủ mỏng trên mặt sân, chậu nước đóng váng băng.',
    prompt:
      'Nếu bắt buộc phải ra ngoài trời có sương muối và đường dốc trơn trượt, bạn cần chuẩn bị gì?',
    goodEndingBadge: 'Sẵn sàng vượt sương muối',
    badEndingBadge: 'Trượt ngã & nhiễm lạnh',
    options: [
      {
        letter: 'A',
        text: 'Đi dép lê cho nhanh khô, không cần đội mũ hay đeo khẩu trang để dễ quan sát.',
        isCorrect: false,
        feedbackTitle: 'Dễ trượt ngã và buốt tai, viêm họng',
        feedbackDetail:
          'Sương muối tan tạo màng nước cực trơn trên đá dốc; không che tai và mũi miệng khiến không khí lạnh 4°C đi thẳng vào phổi.',
        healthDelta: -18,
        actionKind: 'slip-cold',
      },
      {
        letter: 'B',
        text: 'Chỉ cần cầm thêm chiếc ô che mưa, mặc áo khoác ngắn hở cổ và chân trần đi ủng nhựa mỏng.',
        isCorrect: false,
        feedbackTitle: 'Chưa đủ giữ ấm đầu, cổ và bàn chân',
        feedbackDetail:
          'Phần đầu, cổ và bàn chân là nơi mất nhiệt nhanh nhất. Ủng nhựa mỏng không lót tất dày dễ khiến chân tê buốt, mất thăng bằng.',
        healthDelta: -15,
        actionKind: 'shiver-hard',
      },
      {
        letter: 'C',
        text: 'Chạy thật nhanh qua đoạn dốc đóng băng để về nhà sớm trước khi lạnh thêm.',
        isCorrect: false,
        feedbackTitle: 'Rất dễ té ngã chấn thương trên băng giá',
        feedbackDetail:
          'Chạy nhanh trên nền đá phủ sương muối làm giảm ma sát đột ngột, dễ trượt ngã gây chấn thương xương khớp.',
        healthDelta: -20,
        actionKind: 'slip-cold',
      },
      {
        letter: 'D',
        text: 'Đội mũ len che tai, đeo găng tay, quàng khăn, đeo khẩu trang giữ ấm đường thở và đi giày đế bám chống trơn trượt.',
        isCorrect: true,
        feedbackTitle: 'Hoàn hảo! Trang bị chuẩn khi ra ngoài dưới 7°C',
        feedbackDetail:
          'Khẩu trang giúp làm ấm luồng khí trước khi vào mũi họng; mũ len, găng tay giữ ấm đầu mút cơ thể; giày đế bám giúp bước chắc chắn trên dốc sương muối.',
        healthDelta: 12,
        actionKind: 'gear-up-frost',
      },
    ],
  },
  {
    id: 4,
    zoneId: 'garden-barn',
    zoneLabel: 'Chuồng gia súc & Vườn đào',
    scenarioHint: 'Băng giá bám trên cành đào và lá rau cải; đàn bê/bò trong chuồng gỗ đang co ro trước gió.',
    prompt:
      'Để phụ giúp gia đình bảo vệ vật nuôi và vườn rau trong sân khi có băng giá, bạn chọn cách nào?',
    goodEndingBadge: 'Hộ gia đình kiểu mẫu',
    badEndingBadge: 'Hại vật nuôi & cây trồng',
    options: [
      {
        letter: 'A',
        text: 'Dùng nước thật lạnh tưới thẳng lên lá rau đang phủ băng cho băng tan thật nhanh.',
        isCorrect: false,
        feedbackTitle: 'Sai lầm! Lá rau dễ bị dập nát và thối nhũn',
        feedbackDetail:
          'Tưới nước lạnh trực tiếp khi trời còn rét hại làm vỡ tế bào lá rau đang đông cứng và khiến nền đất đóng băng sâu hơn.',
        healthDelta: -16,
        actionKind: 'frozen-garden-fail',
      },
      {
        letter: 'B',
        text: 'Thả gia súc ra ngoài đồi cỏ lúc sáng sớm để chúng tự chạy nhảy cho ấm người.',
        isCorrect: false,
        feedbackTitle: 'Vật nuôi dễ chết rét khi gặp sương muối',
        feedbackDetail:
          'Khi nhiệt độ dưới 7°C và có sương muối, gia súc tuyệt đối không nên thả rông sớm vì dễ bị cước chân, hạ thân nhiệt và ngộ độc cỏ phủ băng.',
        healthDelta: -20,
        actionKind: 'shiver-hard',
      },
      {
        letter: 'C',
        text: 'Quây bạt xanh kín gió cho chuồng gia súc, lót rơm khô giữ ấm nền, và che phủ gốc rau bằng rơm/nilon chống sương muối.',
        isCorrect: true,
        feedbackTitle: 'Xuất sắc! Cả chuồng nuôi và vườn rau đều được bảo vệ',
        feedbackDetail:
          'Bạt xanh chắn trực tiếp gió mùa Đông Bắc, rơm khô cách ẩm nền chuồng giúp vật nuôi ấm bụng, còn lớp rơm/nilon bảo vệ rau khỏi cháy sương muối.',
        healthDelta: 14,
        actionKind: 'protect-farm',
      },
      {
        letter: 'D',
        text: 'Đổ nước lên nền chuồng rửa sạch rồi để trống bốn mặt chuồng cho khô tự nhiên.',
        isCorrect: false,
        feedbackTitle: 'Nền chuồng ướt lạnh làm vật nuôi suy kiệt',
        feedbackDetail:
          'Nền chuồng ẩm ướt kết hợp gió lùa 4°C khiến thân nhiệt gia súc tụt rất nhanh, tăng nguy cơ mắc bệnh hô hấp và tiêu chảy.',
        healthDelta: -18,
        actionKind: 'frozen-garden-fail',
      },
    ],
  },
];
