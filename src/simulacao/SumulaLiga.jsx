import LinkEntidade from '../historia/LinkEntidade.jsx';
function AtletaDoLance({id,atletas}){
 const nome=atletas.get(String(id))||(id==='voce'?'Seu jogador':String(id));
 return <LinkEntidade tipo="jogador" id={String(id)} nome={nome}/>;
}
export function GolsDaPartida({jogo,atletas}){
 if(!jogo.lancesAtletas)return null;
 return <div className="col-span-full grid grid-cols-2 gap-2 text-xs" aria-label="Autores dos gols">
  {jogo.lancesAtletas.map((ficha,lado)=><div key={lado} className={lado?'text-right':''}>
   {ficha?.gols.map(([autor,assist],i)=><div key={i}>⚽ <AtletaDoLance id={autor} atletas={atletas}/>{assist&&<small> · passe: <AtletaDoLance id={assist} atletas={atletas}/></small>}</div>)}
   {!ficha&&(lado?jogo.golsFora:jogo.golsCasa)>0&&<small>Autores não registrados</small>}
  </div>)}
 </div>;
}
export default function SumulaLiga({jogo, atletas}) {
  if (!jogo.sumula && !jogo.lancesAtletas) return null;
  const nome = id => atletas.get(String(id)) || (id==='voce'?'Seu jogador':String(id));
  return <details className="col-span-full">
    <summary className="cursor-pointer">Súmula e escalações</summary>
    {jogo.lancesAtletas && <div className="grid gap-2 sm:grid-cols-2">{jogo.lancesAtletas.map((ficha,lado)=>ficha&&<div key={lado}>
      <strong>{lado===0?jogo.casa:jogo.fora}</strong>
      <ul>{ficha.gols.map(([autor,assist],i)=><li key={i}>⚽ {nome(autor)}{assist&&<> · assistência: {nome(assist)}</>}</li>)}</ul>
      {ficha.gols.length===0&&<small>{(lado?jogo.golsFora:jogo.golsCasa)>0?'Autores não registrados':'Sem gols'}</small>}
      {ficha.goleiro&&<p>🧤 {nome(ficha.goleiro[0])} · {ficha.goleiro[1]} defesas</p>}
      {!jogo.sumula?.[lado]&&<details><summary>Atletas utilizados ({ficha.ids.length})</summary><ul>{ficha.ids.map(id=><li key={id}>{nome(id)}</li>)}</ul></details>}
    </div>)}</div>}
    <div className="grid gap-2 sm:grid-cols-2">
      {(jogo.sumula||[]).map((ficha, lado) => {
        if (!ficha) return null;
        const participantes = [];
        for (let i = 0; i < ficha.minutos.length; i += 2) {
          const [id, minutos] = ficha.minutos.slice(i, i + 2);
          participantes.push(<li key={id}>{nome(id)} · {minutos} min · {i < ficha.titulares * 2 ? 'Titular' : `Entrou aos ${90 - minutos} min`}</li>);
        }
        const ausencias = [];
        for (let i = 0; i < ficha.ausencias.length; i += 2) {
          const [id, motivo] = ficha.ausencias.slice(i, i + 2);
          ausencias.push(<li key={id}>{nome(id)} · {motivo}</li>);
        }
        return <div key={lado}>
          <strong>{lado === 0 ? jogo.casa : jogo.fora}</strong>
          {ficha.formacao && <p>{ficha.formacao}{ficha.tecnico ? ` · ${ficha.tecnico}` : ''}</p>}
          <ul>{participantes}</ul>
          {ausencias.length > 0 && <><strong>Desfalques e rotação</strong><ul>{ausencias}</ul></>}
        </div>;
      })}
    </div>
  </details>;
}
