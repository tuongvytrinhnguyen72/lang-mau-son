import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceAfterCorrect,
  applyNpcGradeResult,
  clampHealth,
  continueFromNpcToQ2,
  createInitialGameState,
  enterExploreMode,
  getDisplayedOptions,
  getRankBadge,
  INITIAL_HEALTH,
  retryCurrentQuestion,
  retryNpcDialogue,
  startGame,
  submitAnswer,
} from './rules';
import { gradeEssayFallback, MINH_DIALOGUE } from './npcEssay';
import { QUIZ_QUESTIONS } from './questions';
import {
  COMPOUND_AREA_M2,
  isInsideCompound,
  rectsOverlap,
  STRUCTURES,
} from './zones';

test('compound bounds equal exact 550 m² (25m × 22m) with zero overlapping buildings', () => {
  assert.equal(COMPOUND_AREA_M2, 550);

  const rects = [
    { name: 'house', r: STRUCTURES.house },
    { name: 'kitchen', r: STRUCTURES.kitchen },
    { name: 'courtyard', r: STRUCTURES.courtyard },
    { name: 'barn', r: STRUCTURES.barn },
    { name: 'garden', r: STRUCTURES.garden },
  ];

  for (const item of rects) {
    assert.equal(
      isInsideCompound(item.r),
      true,
      `${item.name} must sit completely inside the 550 m² compound`
    );
  }

  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      assert.equal(
        rectsOverlap(rects[i].r, rects[j].r),
        false,
        `${rects[i].name} overlaps ${rects[j].name}`
      );
    }
  }
});

test('question 1 uses the exact mandated Vietnamese prompt and each question has exactly one correct option', () => {
  assert.equal(QUIZ_QUESTIONS.length, 4);
  assert.equal(
    QUIZ_QUESTIONS[0].prompt,
    'Khi trời trở lạnh, nhiệt độ dưới 7 độ C, bạn sẽ làm gì để bảo vệ sức khỏe của bản thân?'
  );

  for (const q of QUIZ_QUESTIONS) {
    const correct = q.options.filter((o) => o.isCorrect);
    assert.equal(correct.length, 1, `Question ${q.id} must have exactly 1 correct answer`);
  }
});

test('wrong answer triggers bad ending, reduces health, allows retry without locking progression', () => {
  let state = startGame(createInitialGameState(false));
  assert.equal(state.phase, 'playing');
  assert.equal(state.health, INITIAL_HEALTH);

  const wrongLetter = QUIZ_QUESTIONS[0].options.find((o) => !o.isCorrect)!.letter;
  state = submitAnswer(state, wrongLetter);
  assert.equal(state.phase, 'feedback-wrong');
  assert.ok(state.health < INITIAL_HEALTH);
  assert.equal(state.wrongAttempts, 1);
  assert.ok(state.lockedWrongLetters.includes(wrongLetter));

  state = retryCurrentQuestion(state);
  assert.equal(state.phase, 'playing');
  assert.equal(state.selectedOptionLetter, null);
});

test('answering all 4 questions correctly activates 3D environment protections and reaches victory', () => {
  let state = createInitialGameState(true);

  for (let i = 0; i < QUIZ_QUESTIONS.length; i++) {
    const correct = QUIZ_QUESTIONS[i].options.find((o) => o.isCorrect)!;
    state = submitAnswer(state, correct.letter);
    assert.equal(state.phase, 'feedback-correct');
    state = advanceAfterCorrect(state);
    if (i === 0) {
      assert.equal(state.phase, 'npc-dialogue');
      assert.equal(state.activeZone, 'npc-minh');
      state = continueFromNpcToQ2(state);
      assert.equal(state.phase, 'playing');
      assert.equal(state.currentQuestionIndex, 1);
    }
  }

  assert.equal(state.phase, 'victory');
  assert.equal(state.completedQuestions.length, 4);
  assert.equal(state.env.hasWarmCoat, true);
  assert.equal(state.env.houseShuttersClosed, true);
  assert.equal(state.env.kitchenVentOpen, true);
  assert.equal(state.env.hasOutdoorGear, true);
  assert.equal(state.env.barnTarpActive, true);
  assert.equal(state.env.gardenMulchActive, true);
  assert.equal(state.health, clampHealth(INITIAL_HEALTH + 12 + 12 + 12 + 14));
  assert.equal(getRankBadge(state.health, state.wrongAttempts).title, 'Chiến Binh Vượt Rét Xứ Lạng');

  state = enterExploreMode(state);
  assert.equal(state.phase, 'explore');
  assert.equal(state.freeOrbit, true);
});

test('option order shuffling preserves all 4 choices, assigns sequential A-D display badges, reshuffles on retry, and triggers cute jump poses', () => {
  const state0 = startGame(createInitialGameState(false));
  const order0 = state0.optionOrders[0];
  assert.equal(order0.length, 4);
  assert.deepEqual([...order0].sort(), ['A', 'B', 'C', 'D']);

  const displayed = getDisplayedOptions(QUIZ_QUESTIONS[0], order0);
  assert.deepEqual(
    displayed.map((d) => d.displayLetter),
    ['A', 'B', 'C', 'D']
  );
  assert.equal(displayed.filter((d) => d.option.isCorrect).length, 1);

  // Wrong answer -> retry must reshuffle to a different order
  const wrongLetter = QUIZ_QUESTIONS[0].options.find((o) => !o.isCorrect)!.letter;
  const afterWrong = submitAnswer(state0, wrongLetter);
  const afterRetry = retryCurrentQuestion(afterWrong);
  assert.notDeepEqual(afterRetry.optionOrders[0], order0);

  // Verify each question's correct answer triggers its bespoke joyful jump pose
  let run = startGame(createInitialGameState(false));
  const expectedPoses = ['jump-coat-cheer', 'jump-fan-warm', 'jump-gear-ta-da', 'jump-farm-clap'];
  for (let i = 0; i < QUIZ_QUESTIONS.length; i++) {
    const correct = QUIZ_QUESTIONS[i].options.find((o) => o.isCorrect)!;
    run = submitAnswer(run, correct.letter);
    assert.equal(run.env.studentPose, expectedPoses[i]);
    run = advanceAfterCorrect(run);
    if (i === 0) {
      assert.equal(run.phase, 'npc-dialogue');
      run = continueFromNpcToQ2(run);
    }
  }
  assert.equal(run.env.studentPose, 'jump-farm-clap');
});

test('NPC Minh dialogue and fallback essay grader evaluate 4 rubric points, misconceptions, and bonus points', () => {
  assert.equal(
    MINH_DIALOGUE,
    'Ê bạn ơi, tớ run lập cập nãy giờ rồi! Bạn có biết nguyên nhân tại sao ở Lạng Sơn lại lạnh thấu xương, thậm chí có băng giá thế này không? Sao cùng một nước mà trong miền Nam giờ này vẫn nắng chang chang, chẳng lạnh tí nào vậy?'
  );

  // Strong answer covering all 4 points -> passes with 0 wrong points
  const full = gradeEssayFallback(
    'Vì Lạng Sơn đón gió mùa Đông Bắc trực tiếp, độ cao ở Mẫu Sơn lớn nên lạnh có băng giá. Còn miền Nam gần Xích đạo (vĩ độ thấp) và có dãy núi Bạch Mã chắn gió lạnh nên nắng nóng quanh năm.'
  );
  assert.equal(full.passed, true);
  assert.equal(full.correctPoints.length, 4);
  assert.equal(full.wrongPoints.length, 0);
  assert.equal(full.missingPoints.length, 0);

  // Misconception answer -> fails with red card explanation ('sai')
  const bad = gradeEssayFallback('Vì Lạng Sơn gần biển và mùa đông Trái Đất ở xa Mặt Trời.');
  assert.equal(bad.passed, false);
  assert.equal(bad.trang_thai, 'sai');
  assert.ok(bad.wrongPoints.length >= 2);

  // Vague answer -> NO red card! Only amber missing points ('chua_du')
  const vague = gradeEssayFallback('tại mùa đông nên lạnh thôi');
  assert.equal(vague.passed, false);
  assert.equal(vague.trang_thai, 'chua_du');
  assert.equal(vague.wrongPoints.length, 0);
  assert.ok(vague.missingPoints.length === 4);

  // "I don't know" / asking back / short punctuation -> ALWAYS 'can_goi_y' with empty wrongPoints
  const hintCases = [
    'không biết',
    'em chưa biết đâu',
    'ko biết',
    'k biết',
    'chịu rồi, tớ chịu',
    'bó tay luôn',
    'quên rồi',
    'bí rồi',
    'vì sao thế?',
    'tại sao lại lạnh',
    'gợi ý giúp tớ với',
    'đáp án là gì',
    '?',
    '...',
    'hmm',
  ];
  for (const sample of hintCases) {
    const res = gradeEssayFallback(sample);
    assert.equal(res.passed, false, `Expected passed=false for "${sample}"`);
    assert.equal(res.trang_thai, 'can_goi_y', `Expected can_goi_y for "${sample}"`);
    assert.equal(res.wrongPoints.length, 0, `Expected empty wrongPoints for "${sample}"`);
  }

  // State transition & NPC poses (hint does NOT deduct health or increment npcAttempts)
  let st = startGame(createInitialGameState(false));
  const q1Correct = QUIZ_QUESTIONS[0].options.find((o) => o.isCorrect)!;
  st = advanceAfterCorrect(submitAnswer(st, q1Correct.letter));
  assert.equal(st.phase, 'npc-dialogue');
  assert.equal(st.env.npcPose, 'npc-shiver-rub');
  const healthBeforeHint = st.health;

  const hintRes = gradeEssayFallback('không biết');
  st = applyNpcGradeResult(st, hintRes);
  assert.equal(st.npcHintCount, 1);
  assert.equal(st.npcAttempts, 0);
  assert.equal(st.health, healthBeforeHint);
  assert.equal(st.knowledgeScore, 0);
  assert.equal(st.env.npcPose, 'npc-nod-encourage');

  st = retryNpcDialogue(st);
  st = applyNpcGradeResult(st, gradeEssayFallback('?'));
  assert.equal(st.npcHintCount, 2);
  assert.equal(st.env.npcPose, 'npc-nod-encourage');

  // Vague answer -> friendly nodding pose, zero wrong points
  st = retryNpcDialogue(st);
  st = applyNpcGradeResult(st, vague);
  assert.equal(st.npcAttempts, 1);
  assert.equal(st.env.npcPose, 'npc-nod-encourage');

  // Scientific misconception -> scratch-head puzzled pose
  st = retryNpcDialogue(st);
  st = applyNpcGradeResult(st, bad);
  assert.equal(st.npcAttempts, 2);
  assert.equal(st.npcPassed, false);
  assert.equal(st.env.npcPose, 'npc-scratch-head');

  st = retryNpcDialogue(st);
  assert.equal(st.env.npcPose, 'npc-shiver-rub');

  st = applyNpcGradeResult(st, full);
  assert.equal(st.npcPassed, true);
  assert.equal(st.knowledgeScore, 15);
  assert.equal(st.env.npcPose, 'npc-clap-happy');

  st = continueFromNpcToQ2(st);
  assert.equal(st.phase, 'playing');
  assert.equal(st.currentQuestionIndex, 1);
});


