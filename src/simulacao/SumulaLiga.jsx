import EstatisticasPilotoHistoria from '../comum/EstatisticasPilotoHistoria.jsx';
import {coresDaPartida} from '../comum/coresPartida.js';
import {melhorEmCampo} from './lancesMundo.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
function AtletaDoLance({id,atletas}){
 const nome=atletas.get(String(id))||(id==='voce'?'Seu jogador':String(id));
 return <LinkEntidade tipo="jogador" id={String(id)} nome={nome}/>;
}
export function GolsDaPartida({jogo,atletas}){
 if(!jogo.lancesAtletas)return null;
 return <div className="col-span-full grid grid-cols-2 gap-2 text-xs" style={coresDaPartida(jogo.casa,jogo.fora)} aria-label="Autores dos gols">
  {jogo.lancesAtletas.map((ficha,lado)=><div key={lado} className={lado?'text-right':''} style={{borderTop:`3px ${lado?'double':'solid'} var(--${lado?'fora':'casa'}-legivel)`,paddingTop:5,minWidth:0}}><small style={{color:`var(--${lado?'fora':'casa'}-legivel)`}}>{lado?'VISITANTE':'MANDANTE'}</small>
   {ficha?.gols.map(([autor,assist,minuto],i)=><div key={i}>⚽ {minuto!=null&&`${minuto}' `}<AtletaDoLance id={autor} atletas={atletas}/>{assist&&<small> · passe: <AtletaDoLance id={assist} atletas={atletas}/></small>}</div>)}
   {!ficha&&(lado?jogo.golsFora:jogo.golsCasa)>0&&<small>Autores não registrados</small>}
  </div>)}
 </div>;
}
export default function SumulaLiga({jogo, atletas}) {
  if (!jogo.sumula && !jogo.lancesAtletas && !jogo.dinamicaHistoria?.posseF3?.length) return null;
  const nome = id => atletas.get(String(id)) || (id==='voce'?'Seu jogador':String(id));
  const melhor=melhorEmCampo(jogo);
  return <details className="col-span-full">
    <summary className="cursor-pointer">Súmula e escalações</summary>
    {melhor&&<p>⭐ Melhor em campo: <AtletaDoLance id={melhor.id} atletas={atletas}/> · {melhor.nota.toFixed(1)}</p>}
    {jogo.lancesAtletas && <div className="grid gap-2 sm:grid-cols-2">{jogo.lancesAtletas.map((ficha,lado)=>ficha&&<div key={lado}>
      <strong>{lado===0?jogo.casa:jogo.fora}</strong>
      <ul>{ficha.gols.map(([autor,assist,minuto],i)=><li key={i}>⚽ {minuto!=null&&`${minuto}' `}{nome(autor)}{assist&&<> · assistência: {nome(assist)}</>}</li>)}</ul>
      {ficha.gols.length===0&&<small>{(lado?jogo.golsFora:jogo.golsCasa)>0?'Autores não registrados':'Sem gols'}</small>}
      {(ficha.goleiros??(ficha.goleiro?[ficha.goleiro]:[])).map(g=><p key={g[0]}>🧤 {nome(g[0])} · {g[1]} defesas</p>)}
      {!jogo.sumula?.[lado]&&<details><summary>Atletas utilizados ({ficha.ids.length})</summary><ul>{ficha.ids.map((id,i)=><li key={id}><AtletaDoLance id={id} atletas={atletas}/>{Number.isFinite(ficha.notas?.[i])&&` · Nota ${ficha.notas[i].toFixed(1)}`}</li>)}</ul></details>}
    </div>)}</div>}
    <div className="grid gap-2 sm:grid-cols-2">
      {(jogo.sumula||[]).map((ficha, lado) => {
        if (!ficha) return null;
        const participantes = [];
        for (let i = 0; i < ficha.minutos.length; i += 2) {
          const [id, minutos] = ficha.minutos.slice(i, i + 2);
          const d=jogo.lancesAtletas?.[lado],nota=d?.notas?.[d.ids.indexOf(String(id))];
          participantes.push(<li key={id}><AtletaDoLance id={id} atletas={atletas}/> · {minutos} min · {i < ficha.titulares * 2 ? 'Titular' : `Entrou aos ${90 - minutos} min`}{Number.isFinite(nota)&&` · Nota ${nota.toFixed(1)}`}</li>);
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
    <EstatisticasPilotoHistoria jogo={jogo}/>
  </details>;
}
