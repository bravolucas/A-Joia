import React from 'react';
import {alertaVencimentosF8} from './alertaVencimentosF8.js';
export default function AlertaVencimentosF8({c,onAbrir}){
 const r=alertaVencimentosF8(c);
 if(!r||(!r.vencimentos&&!r.retornos&&r.risco==='normal'))return null;
 return <section className="ctm-panel" aria-label="Risco de redução do elenco"><h3>{r.risco==='critico'?'Risco crítico de elenco':r.risco==='atencao'?'Planeje a próxima temporada':'Vencimentos contratuais'}</h3><p>Elenco atual: {r.atual} · Contratos a vencer: {r.vencimentos} · Retornos de empréstimo: {r.retornos}</p><p className={r.risco==='critico'?'ct-warning':undefined}><strong>{r.restantes} profissionais</strong> poderão permanecer após essas saídas, sem contar novas contratações, renovações ou aposentadorias.</p>{r.incertos>0&&<p>{r.incertos} vínculos sem prazo confirmado; confira o cadastro.</p>}{r.nomes.length>0&&<details><summary>Ver contratos a vencer ({r.nomes.length})</summary><ul>{r.nomes.map(p=><li key={p.id}>{p.nome} · {p.posicao}</li>)}</ul></details>}{onAbrir&&<button type="button" className="ct-primary" onClick={onAbrir}>Revisar elenco e contratos</button>}<p>Renovações são sua decisão. Nenhum contrato será renovado automaticamente por este aviso.</p></section>;
}
