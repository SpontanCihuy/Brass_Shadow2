
export type RollResult = { total: number; detail: string; rolls: number[] };

function rollDie(sides: number): number { return Math.floor(Math.random()*sides)+1; }

export function roll(formula: string): RollResult {
  // Parse NdM+K style, e.g., 2d6+3 or d20-1
  const m = formula.trim().match(/^\s*(\d*)d(\d+)\s*([\+\-]\s*\d+)?\s*$/i);
  if (!m) return { total: 0, detail: `Invalid formula: ${formula}`, rolls: [] };
  const n = Math.max(1, parseInt(m[1] || '1', 10));
  const sides = parseInt(m[2], 10);
  const mod = m[3] ? parseInt(m[3].replace(/\s+/g,''),10) : 0;
  const rolls: number[] = [];
  for (let i=0;i<n;i++) rolls.push(rollDie(sides));
  const sum = rolls.reduce((a,b)=>a+b,0);
  const total = sum + mod;
  const sign = mod>=0?`+${mod}`:`${mod}`;
  return { total, detail: `${n}d${sides}${mod?sign:''} = [${rolls.join(', ')}] ${mod?sign:''} → ${total}`, rolls };
}

export function rollAdvDis(sides: number, mode: 'adv'|'dis'|'normal'='normal'): RollResult {
  if (mode==='normal') return roll(`1d${sides}`);
  const r1 = rollDie(sides), r2 = rollDie(sides);
  const pick = mode==='adv' ? Math.max(r1,r2) : Math.min(r1,r2);
  return { total: pick, detail: `${mode.toUpperCase()}: [${r1}, ${r2}] → ${pick}`, rolls: [r1, r2] };
}
