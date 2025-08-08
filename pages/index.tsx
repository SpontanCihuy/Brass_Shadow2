
import { useEffect, useState } from 'react';
import Head from 'next/head';
import { Stage, Layer, Rect, Circle, Line, Text as KText, Wedge } from 'react-konva';
import { useGame, encodeState, decodeState } from '../lib/store';
import Initiative from '../components/Initiative';
import { roll, rollAdvDis } from '../lib/dice';

const BRIGHT = {
  text: '#FAFAFA',
  sub: '#E5E7EB',
  border: '#52525B',
  panel: 'rgba(24,24,27,.9)',
  bg: '#0A0A0B'
};

export default function Home(){
  const game = useGame();
  const [chat, setChat] = useState('');
  const [log, setLog] = useState<string[]>([
    'GM: Night fog coils over Cinderwharf. The market erupts—someone stole the Aether Heart!'
  ]);
  const [measure, setMeasure] = useState<{x1:number,y1:number,x2:number,y2:number}|null>(null);
  const [mapId, setMapId] = useState<'market'|'boilerworks'|'zeppelin'|'boss'>('market');
  const [mode, setMode] = useState<'none'|'ruler'|'cone'|'los'>('none');
  const [cone, setCone] = useState<{x:number,y:number,angle:number, radius:number}|null>(null);
  const [los, setLos] = useState<{x1:number,y1:number,x2:number,y2:number}|null>(null);

  useEffect(()=>{
    const hash = window.location.hash.replace('#','');
    const loaded = decodeState(hash);
    if (loaded){
      game.setDifficulty(loaded.difficulty);
      Object.entries(loaded.flags||{}).forEach(([k,v])=> game.setFlag(k, !!v));
      game.setScene(loaded.scene.actId, loaded.scene.sceneId);
    }
  },[]);

  const sendChat = async () => {
    if(!chat.trim()) return;
    setLog(l => [...l, 'You: ' + chat.trim()]);
    const res = await fetch('/api/npc', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ line: chat.trim(), scene: game.scene, flags: game.flags })
    });
    const data = await res.json();
    setLog(l => [...l, 'GM: ' + data.text]);
    setChat('');
  };

  const makeResumeLink = () => {
    const token = encodeState({
      id: 'anon',
      difficulty: game.difficulty,
      flags: game.flags,
      character: (game as any).character,
      scene: game.scene
    } as any);
    const url = window.location.origin + '/#' + token;
    navigator.clipboard.writeText(url);
    alert('Resume link copied to clipboard!');
  };

  return (
    <>
      <Head><title>Brass & Shadow</title></Head>
      <div style={{background: BRIGHT.bg, color: BRIGHT.text, minHeight: '100vh'}}>
        <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'12px 16px', borderBottom: '1px solid '+BRIGHT.border, background:'rgba(24,24,27,.85)'}}>
          <div>
            <div style={{fontWeight:700, letterSpacing:'.5px'}}>Brass & Shadow</div>
            <div style={{fontSize:12, color: BRIGHT.sub}}>Solo 5e • Steampunk Noir • Online AI Mode</div>
          </div>
          <div style={{display:'flex', gap:8}}><a href="/character" style={{...btnOutline, textDecoration:'none', display:'inline-block', lineHeight:'34px'}}>Character</a>
            <button style={btnOutline}>SRD Lookup</button>
            <button style={btnOutline} onClick={makeResumeLink}>Copy Resume Link</button>
          </div>
        </header>

        <main style={{display:'grid', gridTemplateColumns:'280px 1fr 320px', gap:12, padding:12}}>
          <Panel title="Scene Flow">
            <div style={{fontSize:14, lineHeight:'24px'}}>
              <Row>Act I — Market Uproar</Row>
              <Row>Lead: Boilerworks</Row>
              <Row>Act II — Gears Below</Row>
              <Row>Lead: Zeppelin</Row>
              <Row>Act III — Heist on Rails</Row>
              <Row>Act IV — The Choirmaster</Row>
              <Row>Finale — Heart's Choice</Row>
            </div>
            <div style={{fontSize:12, color:BRIGHT.sub, marginTop:8}}>Notebook</div>
            <div style={{height:120, overflow:'auto', border:'1px solid '+BRIGHT.border, borderRadius:12, padding:8, fontSize:12}}>
              • Rivet Runners = tiny constructs.<br/>
              • Guild vs. Choir tension.<br/>
              • Maestra Vell + clockwork drake.
            </div>
          </Panel>

          <Panel title={mapId==='market' ? 'Market Square — Grid 5 ft' : mapId==='boilerworks' ? 'Boilerworks — Grid 5 ft' : mapId==='zeppelin' ? 'Zeppelin Deck — Grid 5 ft' : 'Boss Arena — Grid 5 ft'}>
            <div style={{display:'flex', gap:8, marginBottom:8}}>
              <select onChange={e=> setMapId(e.target.value as any)} style={{background:'#111114', color:'#FAFAFA', border:'1px solid #52525B', borderRadius:10, padding:'6px 8px'}}>
                <option value="market">Market</option>
                <option value="boilerworks">Boilerworks</option>
                <option value="zeppelin">Zeppelin Deck</option>
                <option value="boss">Boss Arena</option>
              </select>
            </div>
            <div style={{display:'flex', gap:8, marginBottom:8}}>
              <button style={btnOutline} onClick={()=> { setMode('ruler'); }}>Ruler</button>
              <button style={btnOutline} onClick={()=> { setMode('cone'); }}>Cone</button>
              <button style={btnOutline} onClick={()=> { setMode('los'); }}>LoS</button>
              <button style={btnOutline} onClick={()=> { setMode('none'); setMeasure(null); setCone(null); setLos(null); }}>Clear</button>
            </div>
            <div style={{aspectRatio:'16 / 9', border:'1px solid '+BRIGHT.border, borderRadius:12, overflow:'hidden', position:'relative'}}>
              <Stage width={960} height={540}
                onMouseDown={e=>{
                  const pos = e.target.getStage()?.getPointerPosition(); if(!pos) return;
                  if (mode==='ruler') setMeasure({x1:pos.x,y1:pos.y,x2:pos.x,y2:pos.y});
                  if (mode==='cone') setCone({x:pos.x, y:pos.y, angle:0, radius:120});
                  if (mode==='los') setLos({x1:pos.x,y1:pos.y,x2:pos.x,y2:pos.y});
                }}
                onMouseMove={e=>{
                  const pos = e.target.getStage()?.getPointerPosition(); if(!pos) return;
                  if (mode==='ruler' && measure) setMeasure(m=> m && ({...m, x2:pos.x, y2:pos.y}));
                  if (mode==='cone' && cone) setCone(c=> c && ({...c, angle: (Math.atan2(pos.y - c.y, pos.x - c.x) * 180/Math.PI)}));
                  if (mode==='los' && los) setLos(l=> l && ({...l, x2:pos.x, y2:pos.y}));
                }}
                onMouseUp={()=> {/* keep drawings until Clear */}}
              >
                <Layer>
                  {Array.from({length:54}).map((_,r)=>(
                    <Line key={'r'+r} points={[0, r*10, 960, r*10]} stroke="#3f3f46" strokeWidth={1}/>
                  ))}
                  {Array.from({length:96}).map((_,c)=>(
                    <Line key={'c'+c} points={[c*10, 0, c*10, 540]} stroke="#3f3f46" strokeWidth={1}/>
                  ))}
                  {mapId==='market' && (<Rect x={700} y={80} width={160} height={80} fill="#27272a" opacity={0.8} cornerRadius={8}/>)}
                  {mapId==='boilerworks' && (<Rect x={480} y={300} width={220} height={40} fill="#27272a" opacity={0.8} cornerRadius={8}/>)}
                  {mapId==='zeppelin' && (<Rect x={100} y={80} width={760} height={40} fill="#27272a" opacity={0.8} cornerRadius={8}/>)}
                  {mapId==='boss' && (<Rect x={300} y={120} width={360} height={240} fill="#27272a" opacity={0.5} cornerRadius={80}/>)}
                  {mapId==='market' && (<KText x={720} y={110} text="Boiler" fontSize={14} fill={BRIGHT.sub}/>)}
                  {mapId==='boilerworks' && (<KText x={520} y={312} text="Steam Pipe" fontSize={14} fill={BRIGHT.sub}/>)}
                  {mapId==='zeppelin' && (<KText x={430} y={92} text="Signal Line" fontSize={14} fill={BRIGHT.sub}/>)}
                  {mapId==='boss' && (<KText x={450} y={220} text="Catwalk" fontSize={14} fill={BRIGHT.sub}/>)}
                  <Circle x={180} y={260} radius={14} fill="#A3E635"/>
                  <KText x={172} y={252} text="PC" fontSize={10} fill="#111827"/>
                  <Rect x={420} y={200} width={20} height={20} fill="#60A5FA" cornerRadius={4}/>
                  <KText x={420} y={195} text="RR" fontSize={10} fill="#0B1220"/>
                  {measure && (<Line points={[measure.x1,measure.y1,measure.x2,measure.y2]} stroke="#FDE68A" strokeWidth={2}/>)}
                  {cone && (<Wedge x={cone.x} y={cone.y} angle={60} rotation={cone.angle} radius={cone.radius} fill="rgba(234,179,8,0.25)" stroke="#EAB308" strokeWidth={1} />)}
                  {los && (<Line points={[los.x1,los.y1,los.x2,los.y2]} stroke="#F472B6" strokeWidth={2}/>)}

                </Layer>
              </Stage>
            </div>
          </Panel>

          <Panel title="Dice & Turn">
            <div style={{display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8}}>
              {['d20','d12','d10','d8','d6','d4'].map(d=> <button key={d} style={btnOutline} onClick={()=> setLog(l=> [...l, `You roll ${d}: ${rollAdvDis(parseInt(d.slice(1)), 'normal').detail}`])}>{d}</button>)}
            </div>
            <div style={{display:'flex', gap:8, marginTop:8}}>
              <button style={btn} onClick={()=> setLog(l=> [...l, `You roll (ADV): ${rollAdvDis(20,'adv').detail}`])}>Adv</button>
              <button style={btn} onClick={()=> setLog(l=> [...l, `You roll (DIS): ${rollAdvDis(20,'dis').detail}`])}>Dis</button>
              <button style={btn} onClick={()=> { const f=prompt('Enter roll (e.g., 2d6+3):','2d6+3'); if(!f) return; const r=roll(f); setLog(l=> [...l, `You roll ${f}: ${r.detail}`]); }}>Custom</button>
            </div>
            <div style={{fontSize:12, color:BRIGHT.sub, marginTop:8}}>Roll Log</div>
            <div style={{height:120, overflow:'auto', border:'1px solid '+BRIGHT.border, borderRadius:12, padding:8, fontSize:12}}>
              • You rolled d20 → 14 (+5 = 19)<br/>• GM rolled 2d6 → 8
            </div>
            <div style={{fontSize:12, color:BRIGHT.sub, marginTop:8}}>Initiative</div>
            <Initiative/>
          </Panel>
        </main>

        <section style={{padding:'12px', borderTop:'1px solid '+BRIGHT.border, background:'rgba(24,24,27,.85)'}}>
          <div style={{display:'grid', gridTemplateColumns:'1fr 280px', gap:12}}>
            <Panel title="Roleplay — NPC Reactions">
              <div style={{height:160, overflow:'auto', border:'1px solid '+BRIGHT.border, borderRadius:12, padding:8, fontSize:14}}>
                {log.map((line,i)=>(<div key={i} style={{marginBottom:6}}>{line}</div>))}
              </div>
              <div style={{display:'flex', gap:8, marginTop:8}}>
                <input value={chat} onChange={e=>setChat(e.target.value)} onKeyDown={e=> e.key === 'Enter' && sendChat()} placeholder="Type what your character says..." style={{flex:1, background:'#111114', color:BRIGHT.text, border:'1px solid '+BRIGHT.border, borderRadius:10, padding:'10px 12px'}}/>
                <button style={btn} onClick={sendChat}>Send</button>
              </div>
            </Panel>
            <Panel title="GM Choices (branching)">
              <div style={{display:'flex', flexDirection:'column', gap:8}}>
                <button style={btnOutline} onClick={()=> setLog(l=> [...l, 'You choose: Help seal the boiler', 'GM: Outcome recorded.'])}>Help seal the boiler (DC {12 + game.mods.dcOffset})</button>
                <button style={btnOutline} onClick={()=> setLog(l=> [...l, 'You choose: Chase the clockwork thief', 'GM: Outcome recorded.'])}>Chase the clockwork thief (DC {12 + game.mods.dcOffset})</button>
                <button style={btnOutline} onClick={()=> setLog(l=> [...l, 'You choose: Intimidate the foreman', 'GM: Outcome recorded.'])}>Intimidate the foreman (DC {12 + game.mods.dcOffset})</button>
              </div>
            </Panel>
          </div>
        </section>

        <footer style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 16px', borderTop: '1px solid '+BRIGHT.border, background:'rgba(24,24,27,.85)'}}>
          <div style={{fontSize:12, color:BRIGHT.sub}}>Difficulty:</div>
          <div style={{display:'flex', gap:8}}><a href="/character" style={{...btnOutline, textDecoration:'none', display:'inline-block', lineHeight:'34px'}}>Character</a>
            {(['tutorial','balanced','spicy'] as const).map(d=>(
              <button key={d} style={game.difficulty===d?btn:btnOutline} onClick={()=> game.setDifficulty(d)}>{d[0].toUpperCase()+d.slice(1)}</button>
            ))}
          </div>
          <button style={btn}>Start Act I</button>
        </footer>
      </div>
    </>
  );
}

function Panel({title, children}:{title:string, children:any}){
  return (
    <div style={{background:'rgba(24,24,27,.9)', border:'1px solid '+BRIGHT.border, borderRadius:16, padding:12}}>
      <div style={{fontSize:14, fontWeight:600, marginBottom:8}}>{title}</div>
      {children}
    </div>
  );
}

function Row({children}:{children:any}){ return <div style={{display:'flex', justifyContent:'space-between', padding:'6px 8px', borderRadius:8, border:'1px solid '+BRIGHT.border, marginBottom:6}}>{children}</div> }

const btn: React.CSSProperties = { background:'#EAB308', color:'#111827', border:'1px solid #EAB308', padding:'8px 12px', borderRadius:12, fontWeight:600 };
const btnOutline: React.CSSProperties = { background:'transparent', color:'#FAFAFA', border:'1px solid #52525B', padding:'8px 12px', borderRadius:12 };
