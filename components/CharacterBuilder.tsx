
import { useState } from 'react';
import { useGame } from '../lib/store';

const HELP: Record<string,string> = {
  STR: 'Strength: melee attacks, Athletics, carry weight.',
  DEX: 'Dexterity: initiative, AC (light/medium), Stealth, Acrobatics.',
  CON: 'Constitution: hit points, concentration checks.',
  INT: 'Intelligence: Investigation, knowledge checks, some class features.',
  WIS: 'Wisdom: Perception, Insight, survival instincts.',
  CHA: 'Charisma: social skills—Persuasion, Intimidation, Deception.'
};

function Pop({text}:{text:string}){
  return (
    <span style={{marginLeft:6, cursor:'help', display:'inline-block', width:18, height:18, borderRadius:9, textAlign:'center', lineHeight:'18px', background:'#EAB308', color:'#111827'}}
      title={text}>?</span>
  );
}

export default function CharacterBuilder(){
  const game = useGame();
  const [name, setName] = useState('');
  const [ancestry, setAncestry] = useState('Human');
  const [clazz, setClazz] = useState('Fighter');
  const [stats, setStats] = useState({ STR:15, DEX:14, CON:13, INT:12, WIS:10, CHA:8 });

  const set = (key: keyof typeof stats, val:number)=> setStats(s=> ({...s, [key]: val}));

  const save = ()=> {
    const character = { name, ancestry, class: clazz, stats };
    game.setCharacter(character);
    alert('Character saved! You can start the adventure.');
  };

  return (
    <div style={{maxWidth:900, margin:'20px auto', color:'#FAFAFA'}}>
      <h1 style={{fontSize:24, fontWeight:700, marginBottom:8}}>Character Builder</h1>
      <p style={{color:'#E5E7EB'}}>Build from scratch. Hover the <b>?</b> to learn what each stat affects.</p>

      <section style={{marginTop:16, padding:12, border:'1px solid #52525B', borderRadius:12}}>
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12}}>
          <div>
            <label>Name</label>
            <input value={name} onChange={e=>setName(e.target.value)} style={input}/>
          </div>
          <div>
            <label>Ancestry</label>
            <select value={ancestry} onChange={e=>setAncestry(e.target.value)} style={input}>
              <option>Human</option><option>Elf</option><option>Dwarf</option><option>Dragonborn</option>
            </select>
          </div>
          <div>
            <label>Class</label>
            <select value={clazz} onChange={e=>setClazz(e.target.value)} style={input}>
              <option>Fighter</option><option>Rogue</option><option>Cleric</option><option>Wizard</option>
            </select>
          </div>
        </div>
      </section>

      <section style={{marginTop:16, padding:12, border:'1px solid #52525B', borderRadius:12}}>
        <h2 style={{fontSize:18, fontWeight:600, marginBottom:8}}>Ability Scores</h2>
        <div style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:12}}>
          {(['STR','DEX','CON','INT','WIS','CHA'] as const).map(k=>{
            const score = (stats as any)[k];
            const mod = Math.floor((score-10)/2);
            return (
              <div key={k} style={{border:'1px solid #52525B', borderRadius:12, padding:12}}>
                <div style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
                  <div style={{fontWeight:600}}>{k}</div>
                  <Pop text={HELP[k]}/>
                </div>
                <input type="range" min={6} max={18} value={score} onChange={e=>set(k, parseInt(e.target.value,10))} style={{width:'100%', marginTop:8}}/>
                <div style={{display:'flex', justifyContent:'space-between', marginTop:6}}>
                  <div>Score: <b>{score}</b></div>
                  <div>Mod: <b>{mod>=0?`+${mod}`:mod}</b></div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div style={{display:'flex', justifyContent:'flex-end', gap:8, marginTop:16}}>
        <a href="/" style={outlinedBtn}>Cancel</a>
        <button onClick={save} style={primaryBtn}>Save Character</button>
      </div>
    </div>
  );
}

const input: React.CSSProperties = { width:'100%', background:'#111114', color:'#FAFAFA', border:'1px solid #52525B', borderRadius:10, padding:'10px 12px', marginTop:6 };
const primaryBtn: React.CSSProperties = { background:'#EAB308', color:'#111827', border:'1px solid #EAB308', padding:'10px 14px', borderRadius:12, fontWeight:700 };
const outlinedBtn: React.CSSProperties = { background:'transparent', color:'#FAFAFA', border:'1px solid #52525B', padding:'10px 14px', borderRadius:12, textDecoration:'none' };
