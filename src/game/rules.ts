import { OUTDOOR_TEMP_C, QUIZ_QUESTIONS } from './questions';
import type {
  EnvironmentState,
  EssayGradeResult,
  GameStateSnapshot,
  OptionLetter,
  QuizOption,
  QuizQuestion,
  ZoneId,
} from './types';

export const OPTION_LETTERS: readonly OptionLetter[] = ['A', 'B', 'C', 'D'];
export const INITIAL_HEALTH = 62;
export const MIN_HEALTH = 10;
export const MAX_HEALTH = 100;

export function shuffleOptionOrder(
  rng: () => number = Math.random,
  previousOrder?: OptionLetter[]
): OptionLetter[] {
  const arr: OptionLetter[] = [...OPTION_LETTERS];
  const shuffleOnce = () => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
  };
  shuffleOnce();
  // Try once more if it matched the previous order so retries visibly reshuffle
  if (
    previousOrder &&
    previousOrder.length === arr.length &&
    arr.every((letter, idx) => letter === previousOrder[idx])
  ) {
    shuffleOnce();
    if (arr.every((letter, idx) => letter === previousOrder[idx])) {
      const tmp = arr[0];
      arr[0] = arr[1];
      arr[1] = tmp;
    }
  }
  return arr;
}

export function createShuffledOptionOrders(
  rng: () => number = Math.random
): Record<number, OptionLetter[]> {
  const orders: Record<number, OptionLetter[]> = {};
  for (let i = 0; i < QUIZ_QUESTIONS.length; i++) {
    orders[i] = shuffleOptionOrder(rng);
  }
  return orders;
}

export function getDisplayedOptions(
  question: QuizQuestion,
  order?: OptionLetter[]
): { displayLetter: OptionLetter; option: QuizOption }[] {
  const effectiveOrder =
    order && order.length === question.options.length ? order : [...OPTION_LETTERS];
  return effectiveOrder
    .map((letter, idx) => {
      const option = question.options.find((o) => o.letter === letter);
      if (!option) return null;
      return {
        displayLetter: OPTION_LETTERS[idx] ?? letter,
        option,
      };
    })
    .filter((item): item is { displayLetter: OptionLetter; option: QuizOption } => item !== null);
}

export function createInitialEnvironment(): EnvironmentState {
  return {
    hasWarmCoat: false,
    hasOutdoorGear: false,
    houseShuttersClosed: false,
    kitchenVentOpen: false,
    kitchenSmokeHazard: false,
    barnTarpActive: false,
    gardenMulchActive: false,
    gardenIceDamage: false,
    warmthLevel: 0,
    studentPose: 'shiver-mild',
    npcPose: 'npc-shiver-rub',
    activeQuestionIndex: 0,
  };
}

export function createInitialGameState(startImmediately = false): GameStateSnapshot {
  const firstZone = QUIZ_QUESTIONS[0].zoneId;
  return {
    phase: startImmediately ? 'playing' : 'title',
    currentQuestionIndex: 0,
    health: INITIAL_HEALTH,
    outdoorTempC: OUTDOOR_TEMP_C,
    selectedOptionLetter: null,
    completedQuestions: [],
    wrongAttempts: 0,
    lockedWrongLetters: [],
    activeZone: startImmediately ? firstZone : 'overview',
    freeOrbit: false,
    optionOrders: createShuffledOptionOrders(),
    knowledgeScore: 0,
    npcAttempts: 0,
    npcHintCount: 0,
    npcPassed: false,
    npcCompleted: false,
    npcResult: null,
    env: createInitialEnvironment(),
  };
}

export function clampHealth(value: number): number {
  return Math.max(MIN_HEALTH, Math.min(MAX_HEALTH, Math.round(value)));
}

export function getHealthStatusLabel(health: number): string {
  if (health >= 85) return 'Rất khỏe & ấm áp';
  if (health >= 65) return 'Ổn định';
  if (health >= 45) return 'Đang nhiễm lạnh';
  return 'Cảnh báo rét hại';
}

export function getRankBadge(health: number, wrongAttempts: number): {
  title: string;
  subtitle: string;
} {
  if (wrongAttempts === 0 && health >= 95) {
    return {
      title: 'Chiến Binh Vượt Rét Xứ Lạng',
      subtitle: 'Xuất sắc tuyệt đối — trả lời đúng ngay lần đầu cả 4 tình huống.',
    };
  }
  if (wrongAttempts <= 2) {
    return {
      title: 'Chiến Binh Vượt Rét Xứ Lạng',
      subtitle: 'Rất vững kiến thức — biết rút kinh nghiệm và xử lý chuẩn xác.',
    };
  }
  return {
    title: 'Chiến Binh Vượt Rét Xứ Lạng',
    subtitle: 'Hoàn thành thử thách — ghi nhớ kỹ các quy tắc giữ ấm khi dưới 7°C nhé.',
  };
}

export function startGame(state: GameStateSnapshot): GameStateSnapshot {
  const firstZone = QUIZ_QUESTIONS[0].zoneId;
  return {
    ...state,
    phase: 'playing',
    currentQuestionIndex: 0,
    health: INITIAL_HEALTH,
    selectedOptionLetter: null,
    completedQuestions: [],
    wrongAttempts: 0,
    lockedWrongLetters: [],
    activeZone: firstZone,
    freeOrbit: false,
    optionOrders: createShuffledOptionOrders(),
    knowledgeScore: 0,
    npcAttempts: 0,
    npcHintCount: 0,
    npcPassed: false,
    npcCompleted: false,
    npcResult: null,
    env: createInitialEnvironment(),
  };
}

export function applyEnvironmentForOption(
  env: EnvironmentState,
  questionIndex: number,
  option: QuizOption
): EnvironmentState {
  const next: EnvironmentState = { ...env, activeQuestionIndex: questionIndex };

  if (option.isCorrect) {
    next.kitchenSmokeHazard = false;
    next.gardenIceDamage = false;
    next.warmthLevel = Math.min(1, next.warmthLevel + 0.25);

    switch (option.actionKind) {
      case 'put-on-coat':
        next.hasWarmCoat = true;
        next.houseShuttersClosed = true;
        next.studentPose = 'jump-coat-cheer';
        break;
      case 'vent-window-warm':
        next.kitchenVentOpen = true;
        next.hasWarmCoat = true;
        next.studentPose = 'jump-fan-warm';
        break;
      case 'gear-up-frost':
        next.hasOutdoorGear = true;
        next.hasWarmCoat = true;
        next.studentPose = 'jump-gear-ta-da';
        break;
      case 'protect-farm':
        next.barnTarpActive = true;
        next.gardenMulchActive = true;
        next.studentPose = 'jump-farm-clap';
        break;
      default:
        next.studentPose = 'happy-wave';
        break;
    }
  } else {
    switch (option.actionKind) {
      case 'shiver-hard':
        next.studentPose = 'shiver-hard';
        break;
      case 'sneeze-headache':
        next.studentPose = 'sneeze-headache';
        break;
      case 'smoke-cough':
        next.studentPose = 'smoke-cough';
        next.kitchenSmokeHazard = true;
        break;
      case 'slip-cold':
        next.studentPose = 'slip-cold';
        break;
      case 'frozen-garden-fail':
        next.studentPose = 'shiver-hard';
        next.gardenIceDamage = true;
        break;
      default:
        next.studentPose = 'shiver-hard';
        break;
    }
  }

  return next;
}

export function submitAnswer(
  state: GameStateSnapshot,
  letter: OptionLetter
): GameStateSnapshot {
  if (state.phase !== 'playing') return state;
  const question = QUIZ_QUESTIONS[state.currentQuestionIndex];
  if (!question) return state;
  const option = question.options.find((opt) => opt.letter === letter);
  if (!option) return state;

  const nextHealth = clampHealth(state.health + option.healthDelta);
  const nextEnv = applyEnvironmentForOption(state.env, state.currentQuestionIndex, option);

  if (option.isCorrect) {
    const completed = state.completedQuestions.includes(question.id)
      ? state.completedQuestions
      : [...state.completedQuestions, question.id];

    return {
      ...state,
      phase: 'feedback-correct',
      health: nextHealth,
      selectedOptionLetter: letter,
      completedQuestions: completed,
      freeOrbit: false,
      env: nextEnv,
    };
  }

  const locked = state.lockedWrongLetters.includes(letter)
    ? state.lockedWrongLetters
    : [...state.lockedWrongLetters, letter];

  return {
    ...state,
    phase: 'feedback-wrong',
    health: nextHealth,
    selectedOptionLetter: letter,
    wrongAttempts: state.wrongAttempts + 1,
    lockedWrongLetters: locked,
    freeOrbit: false,
    env: nextEnv,
  };
}

export function retryCurrentQuestion(state: GameStateSnapshot): GameStateSnapshot {
  if (state.phase !== 'feedback-wrong') return state;
  const qIdx = state.currentQuestionIndex;
  const nextOrders = {
    ...state.optionOrders,
    [qIdx]: shuffleOptionOrder(Math.random, state.optionOrders[qIdx]),
  };
  return {
    ...state,
    phase: 'playing',
    selectedOptionLetter: null,
    optionOrders: nextOrders,
    env: {
      ...state.env,
      kitchenSmokeHazard: false,
      gardenIceDamage: false,
      studentPose: state.env.hasWarmCoat ? 'happy-wave' : 'shiver-mild',
    },
  };
}

export function advanceAfterCorrect(state: GameStateSnapshot): GameStateSnapshot {
  if (state.phase !== 'feedback-correct') return state;

  // Insert NPC Minh essay challenge right after Question 1 (index 0), before Question 2
  if (state.currentQuestionIndex === 0 && !state.npcCompleted) {
    return {
      ...state,
      phase: 'npc-dialogue',
      selectedOptionLetter: null,
      lockedWrongLetters: [],
      activeZone: 'npc-minh',
      freeOrbit: false,
      npcResult: null,
      env: {
        ...state.env,
        studentPose: state.env.hasWarmCoat ? 'happy-wave' : 'shiver-mild',
        npcPose: 'npc-shiver-rub',
      },
    };
  }

  const nextIndex = state.currentQuestionIndex + 1;

  if (nextIndex >= QUIZ_QUESTIONS.length) {
    return {
      ...state,
      phase: 'victory',
      selectedOptionLetter: null,
      lockedWrongLetters: [],
      activeZone: 'overview',
      freeOrbit: true,
      env: {
        ...state.env,
        studentPose: 'jump-farm-clap',
        npcPose: 'npc-clap-happy',
        warmthLevel: 1,
      },
    };
  }

  return {
    ...state,
    phase: 'playing',
    currentQuestionIndex: nextIndex,
    selectedOptionLetter: null,
    lockedWrongLetters: [],
    activeZone: QUIZ_QUESTIONS[nextIndex].zoneId,
    freeOrbit: false,
    env: {
      ...state.env,
      activeQuestionIndex: nextIndex,
      studentPose: state.env.hasWarmCoat ? 'happy-wave' : 'shiver-mild',
    },
  };
}

export function applyNpcGradeResult(
  state: GameStateSnapshot,
  result: EssayGradeResult
): GameStateSnapshot {
  if (state.phase !== 'npc-dialogue') return state;

  // Friendly hint requests NEVER penalize health/knowledge or count as a wrong attempt
  if (result.trang_thai === 'can_goi_y') {
    return {
      ...state,
      npcHintCount: state.npcHintCount + 1,
      npcResult: {
        ...result,
        wrongPoints: [],
      },
      env: {
        ...state.env,
        npcPose: 'npc-nod-encourage',
        studentPose: state.env.hasWarmCoat ? 'happy-wave' : 'shiver-mild',
      },
    };
  }

  const attempts = state.npcAttempts + 1;
  const alreadyPassed = state.npcPassed;
  const bonus = result.passed && !alreadyPassed ? 15 : 0;
  const healthBonus = result.passed && !alreadyPassed ? 6 : 0;
  const hasWrong = result.wrongPoints.length > 0;

  return {
    ...state,
    npcAttempts: attempts,
    npcPassed: alreadyPassed || result.passed,
    npcResult: result,
    knowledgeScore: state.knowledgeScore + bonus,
    health: clampHealth(state.health + healthBonus),
    env: {
      ...state.env,
      npcPose: result.passed
        ? 'npc-clap-happy'
        : hasWrong
          ? 'npc-scratch-head'
          : 'npc-nod-encourage',
      studentPose: result.passed ? 'jump-coat-cheer' : state.env.hasWarmCoat ? 'happy-wave' : 'shiver-mild',
      warmthLevel: result.passed ? Math.min(1, state.env.warmthLevel + 0.1) : state.env.warmthLevel,
    },
  };
}

export function retryNpcDialogue(state: GameStateSnapshot): GameStateSnapshot {
  if (state.phase !== 'npc-dialogue') return state;
  return {
    ...state,
    npcResult: null,
    env: {
      ...state.env,
      npcPose: 'npc-shiver-rub',
      studentPose: state.env.hasWarmCoat ? 'happy-wave' : 'shiver-mild',
    },
  };
}

export function continueFromNpcToQ2(state: GameStateSnapshot): GameStateSnapshot {
  if (state.phase !== 'npc-dialogue') return state;
  const nextIndex = 1;
  return {
    ...state,
    phase: 'playing',
    currentQuestionIndex: nextIndex,
    selectedOptionLetter: null,
    lockedWrongLetters: [],
    activeZone: QUIZ_QUESTIONS[nextIndex].zoneId,
    freeOrbit: false,
    npcCompleted: true,
    npcResult: null,
    env: {
      ...state.env,
      activeQuestionIndex: nextIndex,
      npcPose: state.npcPassed ? 'npc-clap-happy' : 'npc-shiver-rub',
      studentPose: state.env.hasWarmCoat ? 'happy-wave' : 'shiver-mild',
    },
  };
}

export function enterExploreMode(state: GameStateSnapshot): GameStateSnapshot {
  return {
    ...state,
    phase: 'explore',
    selectedOptionLetter: null,
    freeOrbit: true,
    activeZone: 'overview',
    env: {
      ...state.env,
      kitchenSmokeHazard: false,
      gardenIceDamage: false,
    },
  };
}

export function setZoneView(state: GameStateSnapshot, zoneId: ZoneId, freeOrbit = false): GameStateSnapshot {
  return {
    ...state,
    activeZone: zoneId,
    freeOrbit,
  };
}
