import {estiloCenarioDiamond} from '../comum/diamond/estiloCenarioDiamond.js';
import React from 'react';
import {painelImprensaHistoria,RESPOSTAS_IMPRENSA_HISTORIA,veiculosImprensaTecnico,manchetesImprensaTecnico} from './imprensaHistoria.js';
import {nomeLigaPainel} from './painelTecnico.js';
import {useAcaoClube} from './acaoClube.js';
const sinal=n=>(n>=0?'+':'')+n;
export default function ImprensaHistoria({c,onAcao}){
 const t=c.tecnico,p=painelImprensaHistoria(t),{ocupado,mensagem,agir}=useAcaoClube(onAcao);
 if(!p)return null;
 const veiculos=veiculosImprensaTecnico(t)||[],manchetes=manchetesImprensaTecnico(t);
 return <section className="cl-imprensa" aria-label="Imprensa e torcida">
  <header className="cl-foto" style={estiloCenarioDiamond('r05-sala-imprensa')}><div><h2>Imprensa</h2><p>{p.entrevista?'Os jornalistas esperam a sua resposta.':p.pressao>=60?'A pressão sobre você está alta.':p.pressao>=35?'Há cobrança, mas o ambiente está sob controle.':'O ambiente está tranquilo.'}</p></div><b className="cl-pressao" data-tom={p.pressao>=60?'falta':undefined}>{p.pressao}<small>pressão</small></b></header>
  {p.entrevista&&<div className="cl-coletiva"><h3>{p.entrevista.pergunta}</h3><div>{RESPOSTAS_IMPRENSA_HISTORIA.map(r=><button type="button" key={r.id} disabled={ocupado||!onAcao} onClick={()=>agir('entrevista-historia',r.id,{clube:t.clube,ano:t.ano,id:p.entrevista.id})}><strong>{r.nome}</strong><span>“{r.texto}”</span></button>)}</div></div>}
  {mensagem&&<p role="status" className="mk-aviso">{mensagem}</p>}
  <div className="cl-duas"><section className="cl-painel" aria-label="Manchetes"><h3>O que saiu nos jornais</h3>{manchetes.length?<ul className="cl-manchetes">{manchetes.map((n,i)=><li key={n.id} data-primeira={i===0||undefined}><i data-r={n.resultado}>{n.resultado}</i><div><strong>{n.titulo}</strong><small>{n.veiculo} · {n.competicao==='liga'?nomeLigaPainel(t):n.competicao}</small></div></li>)}</ul>:<p className="mk-rodape">As manchetes aparecem depois do seu primeiro jogo no ano.</p>}</section>
   <section className="cl-painel" aria-label="Relação com os veículos"><h3>Quem fala de você</h3><ul className="cl-veiculos">{veiculos.map(x=><li key={x.id}><div><strong>{x.nome}</strong><small>{x.descricao}</small></div><span><b>{x.rotulo}</b><i style={{'--v':x.relacao+'%'}}/></span></li>)}</ul></section></div>
  {!!p.respostas.length&&<details className="cl-mais"><summary>Suas entrevistas no ano ({p.respostas.length})</summary><ul>{[...p.respostas].reverse().map(r=><li key={r.id}><span>{RESPOSTAS_IMPRENSA_HISTORIA.find(x=>x.id===r.opcao)?.nome}</span><b>Torcida {sinal(r.delta.torcida)} · Moral {sinal(r.delta.moral)}</b></li>)}</ul></details>}</section>;
}
