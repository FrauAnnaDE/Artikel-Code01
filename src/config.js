export const MODES = ['training', 'leicht', 'profi'];
export const GAME_IDS = ['game1', 'game2', 'game3'];

export const ARTICLE_CODE_FRAGMENTS = {
  '01': { encrypted:'05·18', decoded:'ER' },
  '02': { encrypted:'06·15', decoded:'FO' },
  '03': { encrypted:'12·07', decoded:'LG' },
};

export const GAME_CONFIG = {
  sequentialCases: false,
  sequentialModes: true,
  taskCount: { training: null, leicht: null, profi: null },
  passingScore: { training: null, leicht: null, profi: null },
  modeCompletionRequirements: {
    training: { minimumAccuracy: null },
    leicht: { minimumAccuracy: 0.75 },
    profi: { minimumAccuracy: 0.80 },
  },
  gamification: {
    spurenketteEnabled: false,
    spurenketteStep: 3,
  },
  pointsEnabled: false,
  timersEnabled: false,
};

export const MODE_CAPABILITIES = {
  // Fall 3 Leicht and Profi temporarily share the Training content pool; mode capabilities still control their distinct feedback behavior.
  training: { hints: true, maxHintSteps: 2, explanation: 'always', maxRepeat: 1, timer: false, lives: false },
  leicht: { hints: false, maxHintSteps: 0, explanation: 'after-error', maxRepeat: 0, timer: false, lives: false },
  profi: { hints: false, maxHintSteps: 0, explanation: 'after-session', maxRepeat: 0, timer: false, lives: false },
};
