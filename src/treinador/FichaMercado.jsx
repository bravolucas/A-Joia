import React,{useEffect,useMemo,useRef} from 'react';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import {LIGAS} from '../dados/data.js';
import {NOMES_ATRIBUTOS_HISTORIA as NOMES,perfilAtletaHistoria} from '../simulacao/perfilAtletaHistoria.js';
import {CREDITOS_SCOUTING_HISTORIA,LIMITE_OBSERVACAO_HISTORIA} from './scoutingHistoria.js';
import {compararComTitular,NOMES_POSICOES} from './mercadoPesquisa.js';
import {Bandeira,FaixaClube,dinheiro,prazoContrato,noCelular} from './uiMercado.jsx';

export function AtributosObservados({relatorio}){
 const bandas=relatorio?.atributosObservadosF7;if(!bandas)return null;
 return <details className="mk-atributos"><summary>Todos os atributos observados</summary>{Object.entries(bandas).map(([grupo,campos])=><div key={grupo}><h4>{NOMES[grupo]||grupo}</h4><ul>{Object.entries(campos).map(([k,v])=><li key={k}>{NOMES[k]||k}<b>{v.join('–')}</b></li>)}</ul></div>)}<p>Escala de 1 a 20. São faixas estimadas, não valores exatos.</p></details>;
}
const sobrenome=n=>{const p=String(n).split(' ');return p.length>1&&n.length>12?p.slice(1).join(' ').length<=14?p.slice(1).join(' '):p.at(-1):n;};
function ContraTitular({atleta,titular}){
 const perfil=useMemo(()=>titular?.jogador?perfilAtletaHistoria(titular.jogador)?.atributosEscala20:null,[titular]);
 const linhas=compararComTitular(atleta.relatorio,perfil,atleta.posicao);
 if(!titular)return null;
 if(!linhas.length)return <p className="mk-titular">Seu titular na posição: <b>{titular.nome}</b>, OVR {titular.ovr}.{atleta.relatorio?' Aprofunde o relatório para comparar os atributos.':''}</p>;
 return <section className="mk-contra" aria-label={`Comparação com ${titular.nome}`}><p><b>{sobrenome(atleta.nome)}</b><span>{titular.nome}, seu titular ({titular.ovr})</span></p>{linhas.map(l=><div key={l.chave}><b>{l.faixa.join('–')}</b><i className="mk-dele" style={{'--w':l.faixa[1]*5+'%','--min':l.faixa[0]/l.faixa[1]*100+'%'}}/><span>{NOMES[l.chave]}</span><i className="mk-seu" style={{'--w':(l.seu||0)*5+'%'}}/><b>{l.seu??'—'}</b></div>)}</section>;
}
/** Ficha do atleta: no computador fica ao lado; no celular sobe acima do menu. */
export default function FichaMercado({atleta,titular,s,financas,aberta,comparando,onFechar,voltar,onNegociar,acao,onComparar}){
 const ref=useRef(null),restantes=CREDITOS_SCOUTING_HISTORIA-s.gastos,r=atleta.relatorio;
 // No celular o foco vai para a ficha e Esc fecha.
 useEffect(()=>{if(aberta&&noCelular())ref.current?.focus({preventScroll:true});},[atleta.id,aberta]);
 const falta=financas&&atleta.valor!=null&&atleta.valor>financas.saldo?atleta.valor-financas.saldo:0,passa=financas&&atleta.salario!=null&&atleta.salario>financas.margem?atleta.salario-financas.margem:0;
 return <aside className="mk-lado mk-ficha" role="region" aria-label="Atleta em análise" data-aberta={aberta||undefined} tabIndex={-1} ref={ref} onKeyDown={e=>{if(e.key==='Escape')onFechar();}}>
  <FaixaClube clube={atleta.clube} className="mk-faixa-atleta"><div><h3><LinkEntidade tipo="jogador" id={atleta.id} nome={atleta.nome}/></h3><p><Bandeira nac={atleta.nac}/>{NOMES_POSICOES[atleta.posicao]||atleta.posicao}{atleta.secundarias?.length>0?` (também ${atleta.secundarias.join(', ')})`:''} · {atleta.idade??'—'} anos</p><p>{atleta.clube?<><LinkEntidade tipo="clube" nome={atleta.clube}/>{LIGAS[atleta.liga]?' · '+LIGAS[atleta.liga].nome:''}</>:'Sem clube'}</p></div>
   <button type="button" className={'mk-fechar'+(voltar?' mk-voltar':'')} aria-label="Fechar ficha" onClick={onFechar}>{voltar?'‹ '+voltar:'×'}</button></FaixaClube>
  <div className="mk-corpo">
   <dl className="mk-destaques"><div><dt>OVR</dt><dd data-vazio={!r||undefined}>{r?r.faixa.join('–'):'?'}</dd></div><div><dt>Potencial</dt><dd data-vazio={!r?.potencialFaixa||undefined}>{r?.potencialFaixa?.join('–')||'?'}</dd></div><div><dt>Contrato</dt><dd className="mk-branco">{prazoContrato(atleta.contrato)}</dd></div></dl>
   {!r&&<p className="mk-sem-relatorio">{atleta.relatorioAnterior?'O relatório que você tinha ficou desatualizado.':'Seus olheiros ainda não viram este jogador.'} Peça um relatório para estimar o nível dele.</p>}
   <ContraTitular atleta={atleta} titular={titular}/>
   <dl className="mk-precos"><div><dt>Valor</dt><dd>{dinheiro(atleta.valor)}</dd></div><div><dt>Salário/mês</dt><dd>{dinheiro(atleta.salario)}</dd></div></dl>
   {(falta>0||passa>0)&&<p className="mk-falta">{falta>0?`Faltam ${dinheiro(falta)} para pagar o valor dele.`:`O salário dele passa ${dinheiro(passa)} do seu limite mensal.`}</p>}
   <AtributosObservados relatorio={r}/>
   <div className="mk-acoes">
    {onNegociar&&<button type="button" className="mk-principal" onClick={()=>onNegociar('compra')}>Fazer proposta</button>}
    {!r?<button type="button" disabled={restantes<1||!atleta.disponivelParaRelatorio} onClick={()=>acao('relatorio',atleta.id)} aria-label="Pedir relatório · 1 crédito">Relatório · 1 crédito</button>:r.nivel==='inicial'?<button type="button" disabled={restantes<2} onClick={()=>acao('aprofundar',atleta.id)} aria-label="Aprofundar relatório · 2 créditos">Aprofundar · 2 créditos</button>:null}
    <button type="button" aria-pressed={atleta.observado} disabled={!atleta.observado&&s.observados.length>=LIMITE_OBSERVACAO_HISTORIA} onClick={()=>acao(atleta.observado?'remover':'observar',atleta.id)}>{atleta.observado?'Deixar de observar':'Observar'}</button>
    <button type="button" aria-pressed={comparando.includes(atleta.id)} disabled={!comparando.includes(atleta.id)&&comparando.length>=3} onClick={()=>onComparar(atleta.id)}>{comparando.includes(atleta.id)?'Tirar da comparação':'Comparar'}</button>
    {onNegociar&&atleta.clube&&!atleta.emprestado&&<button type="button" onClick={()=>onNegociar('emprestimo')}>Pedir emprestado</button>}
   </div>
   <p className="mk-rodape">{restantes} de {CREDITOS_SCOUTING_HISTORIA} créditos de observação nesta temporada. Não saem do caixa.</p>
  </div>
 </aside>;
}
