// Backward-compatible host packet and client snapshot guards.
export function acceptsAction(state,round,packet){
 if(!state||!packet||packet.round!==round||!Number.isInteger(packet.version)||packet.version<0)return false;
 // Readiness is independent for each player. Same-round simultaneous ready packets
 // can be accepted after another player advances the version, but never in play.
 if(packet.type==='ready')return state.phase==='arrange'&&packet.version<=state.version;
 return packet.type==='act'&&state.phase==='play'&&packet.version===state.version;
}
export function snapshotStatus(previous,next,retired){
 if(!next||typeof next.round!=='string'||!Number.isInteger(next.version)||next.version<0)return 'stale';
 if(!previous)return 'new';
 if(next.round===previous.round)return next.version<previous.version?'stale':next.version===previous.version?'duplicate':'new';
 if(retired.has(next.round))return 'stale';
 if(Number.isFinite(next.hostNow)&&Number.isFinite(previous.hostNow)&&next.hostNow<previous.hostNow)return 'stale';
 return 'new';
}

// Older saved rooms omit this setting. Default their next round to the house rule,
// but preserve an explicit choice of standard rules. Never mutate the active state.
export const nextRoundNoFinishTwos=room=>room.noFinishTwos!==false;
