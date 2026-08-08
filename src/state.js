import { GAME_CONFIG, GAME_IDS, MODES } from './config.js';

const KEY = 'artikel-akte-state-v1';
const STATE_VERSION = 2;
const emptyByGame = factory => Object.fromEntries(GAME_IDS.map(id => [id, factory(id)]));
const fresh = (preferences={}) => ({
  version: STATE_VERSION,
  language: preferences.language || 'de',
  introSeen: false,
  audio: { enabled: true, volume: 0.35, ...(preferences.audio || {}) },
  accessibility: { ...(preferences.accessibility || {}) },
  openedCases: ['game1'], selectedModes: {}, completedModes: {}, clues: {},
  solvedCases: [], codeParts: [], evidenceAnimations: {}, stampAnimations: {},
  activeSession: null, demoIndex: 0,
  results: emptyByGame(() => ({})),
  boards: emptyByGame(() => ({ placements:{}, completed:false })),
  finalMechanism: { placements:[], activated:false },
});

const safeArray = value => Array.isArray(value) ? value : [];
const normalizeResult = value => ({
  attempts: Math.max(0, Number(value?.attempts) || 0),
  lastAccuracy: Math.max(0, Math.min(100, Number(value?.lastAccuracy) || 0)),
  bestAccuracy: Math.max(0, Math.min(100, Number(value?.bestAccuracy) || 0)),
  bestStreak: Math.max(0, Number(value?.bestStreak) || 0),
});

const normalize = value => {
  const source = value && typeof value === 'object' ? value : {};
  const base = fresh({ language:source.language, audio:source.audio, accessibility:source.accessibility });
  const next = { ...base, ...source, version:STATE_VERSION, audio:{...base.audio,...(source.audio||{})}, accessibility:{...base.accessibility,...(source.accessibility||{})} };
  next.openedCases = safeArray(source.openedCases).filter(id=>GAME_IDS.includes(id));
  if (!next.openedCases.length) next.openedCases=['game1'];
  next.selectedModes = source.selectedModes && typeof source.selectedModes === 'object' ? { ...source.selectedModes } : {};
  next.solvedCases = safeArray(source.solvedCases).filter(id=>GAME_IDS.includes(id));
  next.codeParts = safeArray(source.codeParts).filter(id=>GAME_IDS.includes(id));
  next.evidenceAnimations = { ...(source.evidenceAnimations||{}) };
  next.stampAnimations = { ...(source.stampAnimations||{}) };
  next.completedModes={}; next.clues={}; next.results={}; next.boards={};
  for (const id of GAME_IDS) {
    next.completedModes[id]=safeArray(source.completedModes?.[id]).filter(mode=>MODES.includes(mode));
    next.clues[id]=safeArray(source.clues?.[id]).filter(mode=>MODES.includes(mode));
    next.results[id]={};
    for(const mode of MODES) if(source.results?.[id]?.[mode]) next.results[id][mode]=normalizeResult(source.results[id][mode]);
    const oldSolved=next.solvedCases.includes(id), board=source.boards?.[id];
    next.boards[id]={placements:{...(board?.placements||{})},completed:!!(board?.completed||oldSolved)};
  }
  next.finalMechanism={placements:safeArray(source.finalMechanism?.placements).filter(id=>GAME_IDS.includes(id)),activated:!!source.finalMechanism?.activated};
  return next;
};

let state;
try { state = normalize(JSON.parse(localStorage.getItem(KEY))); }
catch { state = fresh(); }

export const getState = () => state;
export const saveState = patch => {
  state = normalize({ ...state, ...patch });
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
  return state;
};
export const restartMission = () => {
  state=fresh({language:state.language,audio:state.audio,accessibility:state.accessibility});
  try { localStorage.setItem(KEY,JSON.stringify(state)); } catch {}
  return state;
};
export const resetState = restartMission;
export const caseMilestones = id => state.clues[id].length + (state.boards[id].completed ? 1 : 0);
export const caseProgress = id => Math.round(caseMilestones(id)/4*100);
export const investigationMilestones = () => GAME_IDS.reduce((sum,id)=>sum+state.clues[id].length+(state.boards[id].completed?1:0),0)+(state.finalMechanism.activated?1:0);
export const investigationProgress = () => Math.round(investigationMilestones()/13*100);
export const overallProgress = investigationProgress;
export const isCaseOpen = id => !GAME_CONFIG.sequentialCases || id === 'game1' || state.solvedCases.includes(`game${Number(id.at(-1))-1}`);
export const isModeOpen = (id, mode) => {
  if (!GAME_CONFIG.sequentialModes || mode === 'training') return true;
  const prior = MODES[MODES.indexOf(mode)-1];
  return state.completedModes[id].includes(prior);
};
export const recordModeResult = (id,mode,accuracy,bestStreak=0) => {
  const previous=state.results[id][mode]||normalizeResult();
  const alreadyCollected=state.clues[id].includes(mode);
  state.results[id][mode]={attempts:previous.attempts+1,lastAccuracy:accuracy,bestAccuracy:Math.max(previous.bestAccuracy,accuracy),bestStreak:Math.max(previous.bestStreak,bestStreak)};
  state.completedModes[id]=[...new Set([...state.completedModes[id],mode])];
  const threshold=GAME_CONFIG.modeCompletionRequirements[mode]?.minimumAccuracy;
  const qualifies=alreadyCollected||threshold==null||accuracy/100>=threshold;
  if(qualifies)state.clues[id]=[...new Set([...state.clues[id],mode])];
  return {state:saveState(state),qualifies,newClue:qualifies&&!alreadyCollected,requiredAccuracy:threshold==null?null:Math.round(threshold*100)};
};
export const completeMode = (id,mode) => recordModeResult(id,mode,100,0).state;
export const completeBoard = (id,placements={}) => {
  state.boards[id]={placements:{...placements},completed:true};
  state.solvedCases=[...new Set([...state.solvedCases,id])];
  state.codeParts=[...new Set([...state.codeParts,id])];
  const next=`game${Number(id.at(-1))+1}`;if(GAME_IDS.includes(next))state.openedCases=[...new Set([...state.openedCases,next])];
  return saveState(state);
};
export const activateFinal = placements => {state.finalMechanism={placements:[...placements],activated:true};return saveState(state)};
