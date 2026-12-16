// Compact navigation metadata; detailed explanations load one official paper at a time.
import catalog from "./solution-catalog.json";
export const SOLUTIONS=catalog.map(([paper,number,lesson,title])=>({paper,number,lesson,title}));
export function solutionFor(paper,number){return SOLUTIONS.find(s=>s.paper===paper&&s.number===number);}
