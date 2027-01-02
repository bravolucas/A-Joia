import React,{useMemo,useState} from 'react';
import BotaoHistoria from '../historia/HistoriaFutebol.jsx';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import {CARGOS_NOMINAIS_HISTORIA} from './comissaoNominalHistoria.js';
import {comissaoAtivaGestao} from './comissaoTecnico.js';
import {delegacaoTreinoHistoria,preparadorDelegacaoHistoria} from './delegacaoHistoria.js';
import {nomeLigaPainel} from './painelTecnico.js';
import {planoTreinoVigenteHistoria} from './treinamentoHistoria.js';
import {ESTILOS_TECNICO} from './tecnico.js';
import {Escudo} from './uiTreinador.jsx';
import {FaixaClube,dinheiro} from './uiMercado.jsx';
import ImprensaHistoria from './ImprensaHistoria.jsx';
import TreinoClubeHistoria from './TreinoClubeHistoria.jsx';
import ComissaoNominalHistoria from './ComissaoNominalHistoria.jsx';
import BaseClubeHistoria from './BaseClubeHistoria.jsx';
import FinancasClubeHistoria from './FinancasClubeHistoria.jsx';
import './MercadoHistoria.css';
import './ClubeHistoria.css';

const ABAS=[['clube','Clube'],['treino','Treino'],['comissao','Comissão'],['base','Base'],['financas','Finanças']];
export const temClubeHistoria=t=>t.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&!!t.clube&&!t.demitido&&!t.desempregado;
const tomDe=v=>v>=65?'bom':v>=40?undefined:'falta';
export function Medidor({nome,valor}){return <div className="cl-medidor" data-tom={tomDe(valor)}><span>{nome}</span><b>{Number.isFinite(valor)?Math.round(valor):'—'}</b><i style={{'--v':(valor||0)+'%'}}/></div>;}

/** Clube na História: o momento, o treino, a comissão, a base e o dinheiro, cada um na sua aba. */
export default function ClubeHistoria({c,treino,onNegociar}){
 const t=c.tecnico,g=t.gestao?.clube===t.clube?t.gestao:null,[aba,A]=useState('clube');
 const ativos=g&&g.ano===t.ano?comissaoAtivaGestao(g):[],base=c.mundo?.academiasV2?.[t.clube],plano=planoTreinoVigenteHistoria(t),preparador=delegacaoTreinoHistoria(t)?preparadorDelegacaoHistoria(t):null;
 const saldo=g?.saldo??c.mundo?.caixaClubes?.[t.clube],estilo=useMemo(()=>ESTILOS_TECNICO.find(e=>e.id===t.estilo)?.nome||'—',[t.estilo]);
 const atalhos=[['treino','Treino',preparador?'Com o preparador':plano.nome,preparador?`${preparador.nome||'Preparador'} decide`:'Você decide a intensidade'],
  ['comissao','Comissão',`${ativos.length} de ${CARGOS_NOMINAIS_HISTORIA.length}`,'cargos ocupados'],
  ['base','Base',base?`${base.candidatos?.length||0} ${base.candidatos?.length===1?'jovem':'jovens'}`:'—',base?`Estrutura ${base.estrutura} de 100`:'Em preparação'],
  ['financas','Caixa',dinheiro(saldo),'para gastar']];
 return <section className="rh cl" aria-label="Informações do clube">
  <header className="mk-topo"><div><h1>{ABAS.find(x=>x[0]===aba)[1]}</h1><p>{t.clube} · {t.ano}</p></div>
   <nav aria-label="Áreas do clube">{ABAS.map(([id,nome])=><button type="button" key={id} aria-pressed={aba===id} onClick={()=>A(id)}>{nome}</button>)}</nav></header>
  {aba==='clube'&&<><FaixaClube clube={t.clube} className="cl-capa"><Escudo nome={t.clube} size={96}/><div><h2><LinkEntidade tipo="clube" nome={t.clube}/></h2><p>{nomeLigaPainel(t)}</p><dl><div><dt>Estilo de jogo</dt><dd>{estilo}</dd></div><div><dt>Seu salário</dt><dd>{dinheiro(Number.isFinite(t.salario)?t.salario:null)}/mês</dd></div></dl><BotaoHistoria c={c} nome={t.clube}>História do clube</BotaoHistoria></div>
    <div className="cl-medidores"><Medidor nome="Diretoria" valor={t.diretoria}/><Medidor nome="Torcida" valor={t.torcida}/><Medidor nome="Moral" valor={t.moral}/></div></FaixaClube>
   <div className="cl-atalhos">{atalhos.map(([id,nome,valor,texto])=><button type="button" key={id} onClick={()=>A(id)}><span>{nome}</span><strong>{valor}</strong><small>{texto}</small></button>)}</div>
   <ImprensaHistoria c={c} onAcao={onNegociar}/></>}
  {aba==='treino'&&<TreinoClubeHistoria c={c} {...treino} onNegociar={onNegociar} onComissao={()=>A('comissao')}/>}
  {aba==='comissao'&&<ComissaoNominalHistoria c={c} onNegociar={onNegociar}/>}
  {aba==='base'&&<BaseClubeHistoria c={c} onNegociar={onNegociar}/>}
  {aba==='financas'&&<FinancasClubeHistoria c={c}/>}
 </section>;
}
