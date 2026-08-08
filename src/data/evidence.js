const modes = ['training','leicht','profi'];
const types = {
  game1:['dictionary-fragment','fingerprint-card','magnifier-card'],
  game2:['new-known-cards','linked-document','identity-card'],
  game3:['zero-document','article-cards','code-disc'],
};

export const EVIDENCE = Object.fromEntries(Object.entries(types).flatMap(([caseId,visuals])=>visuals.map((visualType,index)=>{const mode=modes[index];return [`${caseId}-${mode}`,{id:`${caseId}-${mode}`,caseId,mode,number:index+1,visualType,labelKey:`evidenceLabel${index+1}`,descriptionKey:`evidenceDescription${caseId.at(-1)}${index+1}`,sound:'clue',collected:false}]})));
export const evidenceForCase = caseId => modes.map(mode=>EVIDENCE[`${caseId}-${mode}`]);
export const romanEvidence = number => ['I','II','III'][number-1];
