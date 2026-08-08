const MODE_FILES = {
  training: '../../../fall3-training-der-letzte-beweis.json',
  leicht: '../../../fall3-leicht-der-letzte-beweis.json',
  profi: '../../../fall3-profi-der-letzte-beweis.json',
};

export async function loadFall3Mode(mode) {
  const response = await fetch(new URL(MODE_FILES[mode], import.meta.url));
  if (!response.ok) throw new Error(`Fall 3 ${mode}: content could not be loaded (${response.status})`);
  const payload = await response.json();
  const source = payload?.tasks?.[mode];
  if (!Array.isArray(source) || source.length !== 15) {
    throw new Error(`Fall 3 ${mode}: expected exactly 15 tasks`);
  }

  return source.map(item => ({
    id: item.id,
    gameId: 'game3',
    mode,
    prompt: item.prompt,
    context: item.target || '',
    options: [...item.options],
    correctAnswer: item.correctAnswer,
    hintKey: null,
    hintStep1: item.hint1 || null,
    hintStep2: item.hint2 || null,
    explanation: item.explanation,
    tags: [item.answerKind, item.grammarCase].filter(Boolean),
    rule: item.rule || '',
    difficulty: mode,
    repeatable: mode === 'training',
  }));
}
