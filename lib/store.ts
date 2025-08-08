
import { create } from 'zustand';

export type Difficulty = 'tutorial'|'balanced'|'spicy';

export type Mods = { dcOffset: number; hpMultiplier: number; timerDelta: number };

function modsFor(d: Difficulty): Mods {
  if (d === 'tutorial') return { dcOffset: -2, hpMultiplier: 0.9, timerDelta: +10 };
  if (d === 'spicy') return { dcOffset: +2, hpMultiplier: 1.2, timerDelta: -5 };
  return { dcOffset: 0, hpMultiplier: 1.0, timerDelta: 0 };
}


export interface SaveState {
  id: string;
  difficulty: Difficulty;
  flags: Record<string, boolean>;
  character?: any;
  scene: { actId: string; sceneId: string };
}

type State = SaveState & { mods: Mods;
  setFlag: (k:string, v:boolean)=>void;
  setDifficulty: (d:Difficulty)=>void;
  setCharacter: (c:any)=>void;
  setScene: (actId:string, sceneId:string)=>void;
}

export const useGame = create<State>((set)=>({
  id: '',
  difficulty: 'balanced',
  flags: {},
  scene: { actId: 'act1', sceneId: 'a1s1' },
  setFlag: (k,v)=> set((s)=>({ flags: { ...s.flags, [k]: v }})),
  setDifficulty: (d)=> set({difficulty: d, mods: modsFor(d)}),
  setCharacter: (c)=> set({character: c}),
  setScene: (actId, sceneId)=> set({ scene: { actId, sceneId } }),
}));

export function encodeState(state: SaveState){
  const json = JSON.stringify(state);
  if (typeof window === 'undefined') return Buffer.from(json).toString('base64url');
  const b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  return b64;
}
export function decodeState(token: string): SaveState|null{
  try{
    if (typeof window === 'undefined') {
      const json = Buffer.from(token, 'base64url').toString('utf8');
      return JSON.parse(json);
    }
    const pad = token.length % 4 === 0 ? token : token + '='.repeat(4 - (token.length % 4));
    const json = decodeURIComponent(escape(atob(pad.replace(/-/g,'+').replace(/_/g,'/'))));
    return JSON.parse(json);
  }catch(e){ return null; }
}
