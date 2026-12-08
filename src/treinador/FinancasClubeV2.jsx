import React from 'react';
import {formatarEuro} from '../simulacao/economia.js';
export default function FinancasClubeV2({c}){
 const t=c.tecnico,f=c.mundo?.financasClubesV2?.[t.clube],g=t.gestao?.clube===t.clube?t.gestao:null;
 if(t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!t.clube)return null;
 if(!f)return <p className="ctm-note">O primeiro balanço financeiro será apurado ao fim da temporada.</p>;
 const b=f.historico.at(-1),saldo=g?.saldo??c.mundo.caixaClubes?.[t.clube]??f.saldo;
 return <section className="ctm-panel" aria-label="Finanças do clube"><div className="ctm-panel-heading"><div><span className="ctm-eyebrow">ECONOMIA SIMULADA</span><h3>Finanças · {t.clube}</h3><p>Balanço anual {b.ano} · valores simulados em euros.</p></div></div>
 <div className="ctm-metrics">{[['Caixa',saldo],['Dívida',f.divida],['Teto salarial mensal',f.tetoSalarial],['Resultado operacional',b.resultado]].map(([n,v])=><article key={n}><span>{n}</span><strong>{formatarEuro(v)}</strong></article>)}</div>
 <div className="ctm-table-scroll"><table className="ctm-table"><caption>Receitas e despesas</caption><tbody>{[['Transmissão',b.receitaTV],['Bilheteria',b.bilheteria],['Patrocínios',b.patrocinio],['Premiações',b.premiacoes],['Salários e comissão',-b.salarios],['Operação',-b.operacao],['Juros',-b.juros],['Crédito emergencial',b.novoCredito],['Amortização',-b.amortizacao],['Vendas da janela IA',b.vendas],['Compras da janela IA',-b.compras],...(Number.isFinite(b.investimentoAcademiaIA)?[['Investimento na academia (IA)',-b.investimentoAcademiaIA]]:[]),...(Number.isFinite(b.comissaoIAProxima)?[['Comissão IA pré-paga (próxima edição)',-b.comissaoIAProxima]]:[])].map(([n,v])=><tr key={n}><td>{n}</td><td>{formatarEuro(v)}</td></tr>)}</tbody></table></div>
 <p className="ctm-note">O caixa inicial incorpora negociações manuais anteriores ao fechamento. A janela IA registra apenas movimentações automáticas posteriores. Não são contas reais do clube.</p>
 <details><summary>Histórico financeiro</summary><div className="ctm-table-scroll"><table className="ctm-table"><thead><tr><th>Ano</th><th>Resultado</th><th>Caixa final</th><th>Dívida</th></tr></thead><tbody>{[...f.historico].reverse().map(x=><tr key={x.ano}><td>{x.ano}</td><td>{formatarEuro(x.resultado)}</td><td>{formatarEuro(x.saldo)}</td><td>{formatarEuro(x.divida)}</td></tr>)}</tbody></table></div></details></section>;
}
