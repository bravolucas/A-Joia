import React,{useMemo,useState} from 'react';
import CenarioDiamond from '../comum/diamond/CenarioDiamond.jsx';
import {filtrarAcademiaHistoria,faixaPotencialAcademia} from './filtrosAcademiaHistoria.js';
import {consultarPromocaoBaseHistoria,consultarInvestimentoBaseHistoria} from './mercadoTecnico.js';
import {NOMES_POSICOES} from './mercadoPesquisa.js';
import PerfilFormacaoHistoria from './PerfilFormacaoHistoria.jsx';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import {useAcaoClube} from './acaoClube.js';
import {Bandeira,FaixaClube,dinheiro} from './uiMercado.jsx';

const FAIXAS=['Incerto','Em desenvolvimento','Promissor','Destaque'];
function Potencial({p}){const f=faixaPotencialAcademia(p);return <span className="cl-potencial" data-faixa={f}><i aria-hidden="true">{[0,1,2,3].map(n=><u key={n} data-cheio={n<=f||undefined}/>)}</i>{FAIXAS[f]}</span>;}
/** Base na História: os jovens da turma, a promoção ao time principal e a obra da academia. */
export default function BaseClubeHistoria({c,onNegociar}){
 const t=c.tecnico,a=c.mundo?.academiasV2?.[t.clube],{ocupado,mensagem,agir}=useAcaoClube(onNegociar),[posicao,P]=useState(''),[ordenacao,S]=useState('potencial'),[busca,B]=useState(''),[id,ID]=useState(null),[perfil,PF]=useState(false);
 const candidatos=a?.candidatos||[],promocoes=a?.promocoes||[],{posicoes,posicaoAtiva,visiveis}=filtrarAcademiaHistoria(candidatos,{posicao,ordenacao,busca}),j=visiveis.find(p=>String(p.id)===id)||visiveis[0],aberta=!!j&&String(j.id)===id;
 const obra=useMemo(()=>a?consultarInvestimentoBaseHistoria(c):null,[a,c]),q=useMemo(()=>j?consultarPromocaoBaseHistoria(c,j.id):null,[c,j]);
 if(!a)return <div className="mk-vazio"><p>A base será montada na próxima preparação do elenco.</p></div>;
 const jogos=j?.carreira?.jogos??0;
 return <section className="cl-base" aria-label="Categoria de base">
  <header className="cl-foto cl-com-imagem"><CenarioDiamond id="r23-categorias-base" classe="cl-imagem"/><div><h2>{candidatos.length} {candidatos.length===1?'jovem':'jovens'} na turma de {a.ultimoAno}</h2><p>Quem você promove ganha contrato de 3 anos no time principal.</p></div>
   <div className="cl-obra"><p>Estrutura <b>{a.estrutura}</b>/100</p><i style={{'--v':a.estrutura+'%'}}/>{a.projetoEstrutura?<small>Em obra: chega a {a.projetoEstrutura.alvo} em {a.projetoEstrutura.anoConclusao}</small>:obra?.status==='negociavel'?<button type="button" className="cl-botao" disabled={ocupado} onClick={()=>agir('investimento-base-historia','estrutura',{cotacao:obra})}>Melhorar para {obra.alvo} por {dinheiro(obra.custo)}</button>:<small>{obra?.status==='janela'?'Obras só na pré-temporada':Number.isFinite(obra?.custo)?`Melhorar para ${obra.alvo} custa ${dinheiro(obra.custo)}. Falta dinheiro em caixa.`:obra?.motivo}</small>}</div></header>
  {mensagem&&<p role="status" className="mk-aviso">{mensagem}</p>}
  <div className="cl-mesa"><div className="cl-coluna">{candidatos.length>4&&<div className="cl-filtros"><label className="cl-busca">Buscar jovem<input type="search" value={busca} placeholder="Nome do atleta" onChange={e=>B(e.target.value)}/></label><label>Posição<select value={posicaoAtiva} onChange={e=>P(e.target.value)}><option value="">Todas</option>{posicoes.map(p=><option key={p} value={p}>{NOMES_POSICOES[p]||p}</option>)}</select></label><label>Ordenar por<select value={ordenacao} onChange={e=>S(e.target.value)}><option value="potencial">Potencial</option><option value="nivel">Nível atual</option><option value="idade">Mais jovens</option></select></label></div>}
    {visiveis.length?<ul className="cl-jovens" aria-label="Jovens da base">{visiveis.map(p=><li key={p.id}><button type="button" aria-pressed={p===j} onClick={()=>{ID(String(p.id));PF(false);}}><b>{p.ovr}</b><span><strong>{p.nome}</strong><small><Bandeira nac={p.nac}/>{NOMES_POSICOES[p.posicao]||p.posicao} · {p.idade} anos</small></span><Potencial p={p}/></button></li>)}</ul>:<div className="mk-vazio"><p>{candidatos.length?'Nenhum jovem combina com esses filtros.':'Nenhum jovem nesta turma. A próxima chega na virada do ano.'}</p></div>}
    {promocoes.length>0&&<section className="cl-painel" aria-label="Promovidos"><h3>Já subiram da base</h3><ul className="cl-linhas">{[...promocoes].reverse().map(p=><li key={p.id}><span><LinkEntidade tipo="jogador" id={p.id} nome={p.nome}/><small>{NOMES_POSICOES[p.posicao]||p.posicao} · {p.ano}</small></span><b>OVR {p.ovr}</b></li>)}</ul></section>}</div>
   {aberta&&<div className="mk-fundo" aria-hidden="true" onClick={()=>ID(null)}/>}
   {j&&<article className="mk-lado mk-carta" aria-label={j.nome} data-aberta={aberta||undefined} onKeyDown={e=>{if(e.key==='Escape')ID(null);}}><FaixaClube clube={t.clube}><span className="mk-ovr">{j.ovr}</span><div><p>{NOMES_POSICOES[j.posicao]||j.posicao}</p><h3>{j.nome}</h3><p><Bandeira nac={j.nac}/>{j.idade} anos</p></div><button type="button" className="mk-fechar mk-so-celular" aria-label="Fechar jovem" onClick={()=>ID(null)}>×</button></FaixaClube>
    <div className="mk-corpo"><Potencial p={j}/>{jogos>0&&<p className="mk-titular">{jogos===1?'Já fez 1 jogo':`Já fez ${jogos} jogos`} como profissional.</p>}{Number.isFinite(q?.salario)&&<dl className="mk-destaques"><div><dt>Salário/mês</dt><dd>{dinheiro(q.salario)}</dd></div><div><dt>Contrato</dt><dd className="mk-branco">{q.contrato} anos</dd></div><div><dt>Taxa</dt><dd className="mk-branco">Nenhuma</dd></div></dl>}
     {q?.status!=='negociavel'&&<p className="mk-falta">{q?.status==='janela'?'Promoções só na pré-temporada.':q?.motivo}</p>}
     <div className="mk-acoes">{q?.status==='negociavel'&&<button type="button" className="mk-principal" disabled={ocupado||!onNegociar} onClick={()=>agir('promocao-base-historia',q.id,{cotacao:q})}>Promover ao time principal</button>}<button type="button" className="cl-inteiro" aria-expanded={perfil} onClick={()=>PF(v=>!v)}>{perfil?'Fechar atributos':'Ver atributos'}</button></div></div></article>}</div>
  {perfil&&j&&<PerfilFormacaoHistoria key={j.id} c={c} atletas={candidatos} inicial={String(j.id)}/>}
 </section>;
}
