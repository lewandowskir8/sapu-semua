import {deadlineAfter} from '../shared/timers.mjs?v=2027010209';
import {act,validate,onlyTwos} from './engine.mjs?v=6';

// Each committed engine version identifies exactly one decision window.
export function ensureTurnClock(s,seconds,now=Date.now()){
 if(s.phase!=='play'){s.deadline=0;return 0}
 if(s.clockVersion!==s.version){s.clockVersion=s.version;s.deadline=deadlineAfter(seconds,now)}
 return s.deadline;
}
export function expireTurn(s,version,now=Date.now()){
 if(s.phase!=='play'||s.version!==version||s.clockVersion!==version||!s.deadline||now<s.deadline||s.players.find(p=>p.id===s.turn)?.bot)return false;
 const hand=s.hands[s.turn];
 const singles=[...hand].sort((a,b)=>a-b);
 const lead=singles.find(c=>!s.noFinishTwos||!onlyTwos(hand.filter(x=>x!==c)));
 const cards=s.table.length?[]:s.opening?[0]:[lead??singles[0]];
 if(validate(s,s.turn,cards))return false;
 return act(s,s.turn,cards)==='';
}
