
import { useState } from 'react';
import { useGame } from '../lib/store';

type Comb = { id:string; name:string; init:number; hp:number; conditions:string[] };

function uid(){ return Math.random().toString(36).slice(2,8); }

export default function Initiative(){
  const game = useGame();
  const [list, setList] = useState<Comb[]>([
    { id: uid(), name: 'PC', init: 16, hp: 12, conditions: [] },
    { id: uid(), name: 'Rivet Runner A', init: 12, hp: 11, conditions: [] },
    { id: uid(), name: 'Rivet Runner B', init: 9, hp: 11, conditions: [] },
  ]);
  const [current, setCurrent] = useState(0);
  const [name, setName] = useState('');
  const [init, setInit] = useState(10);
  const [hp, setHp] = useState(10);

  const sort = ()=> {
    const s = [...list].sort((a,b)=> b.init - a.init);
    setList(s); setCurrent(0);
  };
  const next = ()=> setCurrent(i => (i+1) % list.length);
  const add = ()=> {
    if (!name.trim()) return;
    const adjustedHp = name.trim().toLowerCase().includes('pc') ? hp : Math.round(hp * game.mods.hpMultiplier);
    setList(l=> [...l, { id: uid(), name: name.trim(), init, hp: adjustedHp, conditions: [] }]);
    setName(''); setInit(10); setHp(10);
  };
  const modHp = (id:string, delta:number)=> setList(l=> l.map(c=> c.id===id? {...c, hp: Math.max(0, c.hp + delta)}: c));
  const addCond = (id:string)=> {
    const c = prompt('Add condition (e.g., Prone, Grappled, Poisoned):'); if(!c) return;
    setList(l=> l.map(x=> x.id===id? {...x, conditions: [...x.conditions, c]}: x));
  };
  const rem = (id:string)=> setList(l=> l.filter(x=> x.id!==id));

  return (
    <div>
      <div style={{display:'flex', gap:6, marginBottom:8}}>
        <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} style={input}/>
        <input type="number" placeholder="Init" value={init} onChange={e=>setInit(parseInt(e.target.value||'0',10))} style={small}/>
        <input type="number" placeholder="HP" value={hp} onChange={e=>setHp(parseInt(e.target.value||'0',10))} style={small}/>
        <button onClick={add} style={btnSm}>Add</button>
        <button onClick={sort} style={btnSm}>Sort</button>
        <button onClick={next} style={btnSm}>Next Turn</button>
      </div>

      <div style={{fontSize:12, marginBottom:6, opacity:.9}}>Status: 🌀 Prone • 🪢 Grappled • ☠️ Poisoned • 🔥 On Fire • 🛡️ Shielded</div>
      <div style={{height:160, overflow:'auto', border:'1px solid #52525B', borderRadius:12, padding:8, fontSize:12}}>
        {list.map((c, i)=> (
          <div key={c.id} style={{display:'grid', gridTemplateColumns:'1fr 48px 120px 1fr', gap:6, alignItems:'center', padding:'4px 0', background: i===current? 'rgba(234,179,8,0.1)':'transparent', borderRadius:8}}>
            <div><b>{c.name}</b> <span style={{opacity:.8}}>(Init {c.init})</span></div>
            <div>HP: <b>{c.hp}</b></div>
            <div style={{display:'flex', gap:6}}><button onClick={()=>addCond(c.id)} style={btnTiny} title='Add condition'>➕</button><button onClick={()=>setList(l=> l.map(x=> x.id===c.id? {...x, conditions: [...x.conditions, '🌀 Prone']}: x))} style={btnTiny}>🌀</button><button onClick={()=>setList(l=> l.map(x=> x.id===c.id? {...x, conditions: [...x.conditions, '🪢 Grappled']}: x))} style={btnTiny}>🪢</button><button onClick={()=>setList(l=> l.map(x=> x.id===c.id? {...x, conditions: [...x.conditions, '☠️ Poisoned']}: x))} style={btnTiny}>☠️</button><button onClick={()=>setList(l=> l.map(x=> x.id===c.id? {...x, conditions: [...x.conditions, '🔥 On Fire']}: x))} style={btnTiny}>🔥</button><button onClick={()=>setList(l=> l.map(x=> x.id===c.id? {...x, conditions: [...x.conditions, '🛡️ Shielded']}: x))} style={btnTiny}>🛡️</button>
              <button onClick={()=>modHp(c.id,+1)} style={btnTiny}>+1</button>
              <button onClick={()=>modHp(c.id,-1)} style={btnTiny}>-1</button>
              <button onClick={()=>addCond(c.id)} style={btnTiny}>Add Cond</button>
            </div>
            <div style={{opacity:.9}}>{c.conditions.join(', ')}</div>
            <div style={{gridColumn:'1 / -1', textAlign:'right'}}>
              <button onClick={()=>rem(c.id)} style={btnTiny}>Remove</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const input: React.CSSProperties = { flex:1, background:'#111114', color:'#FAFAFA', border:'1px solid #52525B', borderRadius:10, padding:'6px 8px' };
const small: React.CSSProperties = { width:64, background:'#111114', color:'#FAFAFA', border:'1px solid #52525B', borderRadius:10, padding:'6px 8px' };
const btnSm: React.CSSProperties = { background:'#EAB308', color:'#111827', border:'1px solid #EAB308', padding:'6px 10px', borderRadius:10, fontWeight:700 };
const btnTiny: React.CSSProperties = { background:'transparent', color:'#FAFAFA', border:'1px solid #52525B', padding:'4px 8px', borderRadius:10 };
