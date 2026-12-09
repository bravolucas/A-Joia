import React from 'react';
import {painelProfissionalHistoria} from './transicoesProfissionaisHistoria.js';
const rotulos={encerrado:'Carreira encerrada','sem-clube':'Sem clube',inicio:'Início de carreira',avaliacao:'Em avaliação',empregado:'Empregado'};
const eventos={demissao:'Demissão','pedido-demissao':'Saída voluntária',sabatico:'Ano sem clube',contratacao:'Contratação'};
export default function SituacaoProfissionalHistoria({t}){
 const p=painelProfissionalHistoria(t);if(!p)return null;
 return <section className="ctm-panel" aria-label="Situação profissional"><h3>Situação profissional</h3><p><strong>{rotulos[p.status]}</strong>{p.clube?' · '+p.clube:''}</p>{p.ultimoClube&&<p>Último clube: {p.ultimoClube} · {p.anosSemClube} ano(s) sem trabalho</p>}{p.pressao!==null&&<p>Pressão do cargo: {p.pressao}/100</p>}{p.avaliacaoPendente&&<p className="ctm-note">Avaliação definitiva após o encerramento das competições pendentes.</p>}{p.status==='sem-clube'&&<p className="ctm-note">As conquistas permanecem no histórico. Após dois anos sem clube, a influência da forma recente e dos títulos de elite diminui progressivamente no prestígio de mercado.</p>}{p.eventos.length>0&&<details><summary>Histórico de transições profissionais</summary><ul>{p.eventos.map((e,i)=><li key={i}>{e.ano} · {eventos[e.tipo]}{e.clube?' · '+e.clube:''} · {e.motivo}</li>)}</ul></details>}</section>;
}
