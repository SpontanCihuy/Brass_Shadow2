
import Head from 'next/head';
import CharacterBuilder from '../components/CharacterBuilder';

export default function CharacterPage(){
  return (
    <>
      <Head><title>Character Builder • Brass & Shadow</title></Head>
      <div style={{minHeight:'100vh', background:'#0A0A0B'}}>
        <div style={{padding:'12px 16px', borderBottom:'1px solid #52525B', color:'#FAFAFA', background:'rgba(24,24,27,.85)'}}>
          <div style={{fontWeight:700}}>Brass & Shadow</div>
          <div style={{fontSize:12, color:'#E5E7EB'}}>Character Builder</div>
        </div>
        <CharacterBuilder/>
      </div>
    </>
  );
}
