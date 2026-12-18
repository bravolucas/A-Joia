import React from 'react';
import RetratoDiamond from './RetratoDiamond.jsx';
import LinkEntidade from '../../historia/LinkEntidade.jsx';
import {diamondPreviewAtivo} from './visualDiamond.js';
const valor=v=>Number.isFinite(v)?v.toLocaleString('pt-BR'):'—';
export default function PainelCarreiraDiamond({c,clube,nacionalidade,numero,ovr,posicao}){
 if(!diamondPreviewAtivo()||!c)return null;
 return <section className="dx-carreira-hero" aria-label="Identidade e números da carreira">
  <div className="dx-carreira-texto"><span className="dx-kicker">A JOIA · SUA TRAJETÓRIA</span><h2>{c.nome}</h2><p>{nacionalidade} · {posicao} · {valor(c.idade)} anos{numero!=null?' · #'+numero:''}</p><strong>{clube?.nome?<LinkEntidade tipo="clube" nome={clube.nome}/>:'Sem clube'}</strong><div className="dx-rating"><span>OVR</span><b>{valor(ovr)}</b></div></div>
  <RetratoDiamond aparencia={c.aparencia} clube={clube} numero={numero} idade={c.idade} semente={c.nome}/>
  <dl className="dx-carreira-stats"><div><dt>Temporadas</dt><dd>{valor(c.temporadas?.length)}</dd></div><div><dt>Jogos</dt><dd>{valor(c.totais?.jogos)}</dd></div><div><dt>Gols</dt><dd>{valor(c.totais?.gols)}</dd></div><div><dt>Assistências</dt><dd>{valor(c.totais?.assist)}</dd></div></dl>
 </section>;
}
