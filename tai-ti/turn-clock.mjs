import {deadlineAfter} from '../shared/timers.mjs?v=2026122904';
import {act,validate} from './engine.mjs?v=5';

// Each committed engine version identifies exactly one decision window.
export function ensureTurnClock(s,seconds,now=Date.now()){
 if(s.phase!=='play'){s.deadline=0;return 0}
 if(s.clockVersion!==s.version){s.clockVersion=s.version;s.deadline=deadlineAfter(seconds,now)}
 return s.deadline;
}
export function expireTurn(s,version,now=Date.now()){
 if(s.phase!=='play'||s.version!==version||s.clockVersion!==version||!s.deadline||now<s.deadline||s.players.find(p=>p.id===s.turn)?.bot)return false;
 const cards=s.table.length?[]:s.opening?[0]:[Math.min(...s.hands[s.turn])];
 if(validate(s,s.turn,cards))return false;
 return act(s,s.turn,cards)==='';
}
