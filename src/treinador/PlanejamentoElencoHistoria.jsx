import React,{useEffect,useMemo,useRef,useState} from 'react';
import {shortlistContratacoesF8} from './planejamentoContratacoesF8.js';
import {diagnosticoDiretoriaF9} from './diagnosticoDiretoriaF9.js';
import {confiancaAreasF9} from './confiancaAreasF9.js';
import {tabelaCalendarioTecnico} from './tecnico.js';
import {elencoPainelTecnico} from './painelTecnico.js';
import {planejarElencoHistoria,elegivelPlanejamentoHistoria,elencoUnicoPlanejamentoHistoria} from './planejamentoElencoHistoria.js';
import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
import {escalarVagasAptas} from '../simulacao/escalacaoApta.js';
import {FORMACOES_POSICIONAIS_TECNICO} from './escalacaoPosicionalTecnico.js';
import {propostaRenovacaoTecnico} from './mercadoTecnico.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import {nomeCurto} from './ElencoSignature.jsx';
import {NOMES_POSICOES} from './mercadoPesquisa.js';
import {Bandeira,FaixaClube,dinheiro,noCelular} from './uiMercado.jsx';
import CampoCamisas from './CampoCamisas.jsx';
import './PlanejamentoElencoHistoria.css';
const QUADRO=['GOL','LD','ZAG','LE','VOL','MC','MEI','PD','PE','ATA'],SEGURANCA={estavel:'Estável',observacao:'Em observação',pressao:'Sob pressão'},AREAS={esportiva:'Esportiva',financeira:'Financeira',desenvolvimento:'Formação'},DESFALQUE={lesao:'Machucado',suspensao:'Suspenso',indisponibilidade:'Indisponível'};
const numero=j=>j.ovr>0?j.ovr:j.qualidade>0?j.qualidade:null,prazo=j=>Number.isInteger(j.contrato)&&j.contrato>=0?j.contrato:null;
const plural=(n,um,varios)=>`${n} ${n===1?um:varios}`;
/** Mesmas contas do planejamento: no ano h ficam os contratos maiores que h e os sem prazo conhecido. */
const fica=(j,h)=>h===0||!j.emprestimo&&(prazo(j)===null||prazo(j)>h);
const falta=(n,h)=>h===0?Math.max(n.faltantes,n.xiAbertas):h===1?Math.max(n.proximaFalta,n.proximaXI):Math.max(n.seguinteFalta,n.seguinteXI);

/** O que a posição perde no ano escolhido, contando todas as saídas dela. */
function efeito(n,h,ficam){
 if((h===1?n.proximaXI:n.seguinteXI)>0)return {texto:'Abre uma vaga no time',alerta:true};
 if(falta(n,h)>0)return {texto:ficam.length===0?'Ninguém sobra na posição':ficam.length===1?`Só sobra ${nomeCurto(ficam[0].nome)} na posição`:`Falta${falta(n,h)===1?'':'m'} ${falta(n,h)} na posição`,alerta:true};
 return {texto:ficam.length?`Ainda ${ficam.length===1?'fica':'ficam'} ${ficam.length} na posição`:'Outras posições cobrem',alerta:false};
}
const situacao=(j,ano)=>j.emprestimo?`Emprestado, volta ao ${j.emprestimo.dono||'clube dono'}`:prazo(j)===null?'Prazo de contrato desconhecido':prazo(j)<=1?'Contrato acaba este ano':`Contrato até ${ano+prazo(j)-1}`;
const sucessao=(n,j)=>{const s=n?.paresSucessao.find(p=>p.veterano.id===j.chave);return !s?null:s.estado==='sem-sucessor'?'Ainda sem sucessor':s.estado==='pronto'?`Sucessor pronto: ${s.sucessor.nome}`:`${s.sucessor.nome} é o sucessor${s.diferenca?`, a ${s.diferenca} de OVR`:''}`;};
function Atleta({g,j,n,ano,impacto,desfalque,onRenovar,onProcurar,onFechar}){
 const contrato=g?.elenco?.find(x=>String(x.mundoId??x.id)===j.chave),renovado=!!contrato&&g.movimentos.some(m=>m.tipo==='renovacao'&&m.jogador===contrato.id&&m.ano===g.ano),pode=!!contrato&&!j.emprestimo&&!renovado&&prazo(j)!==null&&prazo(j)<=2,p=pode?propostaRenovacaoTecnico(contrato,3,{}):null,nome=(NOMES_POSICOES[n?.posicao]||j.posicao||'jogador').toLowerCase();
 return <article className="mk-carta" aria-label={j.nome}><FaixaClube clube={g?.clube}><span className="mk-ovr">{numero(j)??'—'}</span><div><p>{NOMES_POSICOES[n?.posicao]||j.posicao}</p><h3><LinkEntidade tipo="jogador" id={j.chave} nome={j.nome}/></h3><p><Bandeira nac={j.nac}/>{j.idade??'—'} anos</p></div><button type="button" className="mk-fechar mk-so-celular" aria-label="Fechar jogador" onClick={onFechar}>×</button></FaixaClube>
  <div className="mk-corpo"><p className="mk-titular">{situacao(j,ano)}{renovado?' · já renovou nesta temporada':''}</p>
   {desfalque&&<p className="mk-falta">{DESFALQUE[desfalque]}</p>}{impacto&&<p className={impacto.alerta?'mk-falta':'mk-titular'}>{impacto.alerta?`Sem ele, ${impacto.texto[0].toLowerCase()+impacto.texto.slice(1)}.`:impacto.texto+'.'}</p>}{sucessao(n,j)&&<p className="mk-titular">{sucessao(n,j)}.</p>}
   {p&&<dl className="mk-destaques"><div><dt>Salário hoje</dt><dd className="mk-branco">{dinheiro(contrato.salario)}</dd></div><div><dt>Pede por mês</dt><dd>{dinheiro(p.salario)}</dd></div><div><dt>Luvas</dt><dd className="mk-branco">{dinheiro(p.luvas)}</dd></div></dl>}
   {(pode||n)&&<div className="mk-acoes">{pode&&<button type="button" className="mk-principal" aria-label={`Renovar com ${j.nome}`} onClick={()=>onRenovar(j.chave)}>Renovar</button>}{n&&<button type="button" onClick={()=>onProcurar(n.posicao)}>Procurar {nome}</button>}</div>}</div></article>;
}
function Posicao({n,h,ano,foto,atletas,desfalques,onAtleta,onProcurar,onFechar}){
 const buraco=falta(n,h),ficam=atletas.filter(j=>fica(j,h)).length,apoio=Math.max(0,foto.contagem[n.posicao]-ficam),nome=NOMES_POSICOES[n.posicao]||n.posicao;
 return <section className="pla-posicao" aria-label={nome}><header><div><h2>{nome}</h2><p data-falta={buraco>0||undefined}>{buraco>0?`${h===0?'Hoje':'Em '+(ano+h)} ${buraco===1?'falta':'faltam'} ${plural(buraco,'jogador','jogadores')}`:h===0?'Completa hoje':`Completa em ${ano+h}`}</p></div><button type="button" className="mk-fechar mk-so-celular" aria-label="Fechar posição" onClick={onFechar}>×</button></header>
  {atletas.length>0&&<ul>{atletas.map(j=><Linha key={j.chave} j={j} texto={!fica(j,h)?(j.emprestimo?situacao(j,ano):`Sai no fim de ${ano+Math.max(1,prazo(j))-1}`):desfalques.has(j.chave)?DESFALQUE[desfalques.get(j.chave)]:situacao(j,ano)} alerta={!fica(j,h)||desfalques.has(j.chave)} onAbrir={onAtleta}/>)}</ul>}
  {!atletas.length&&<p className="pla-rodape">Ninguém do elenco joga aqui como posição principal.</p>}
  {apoio>0&&<p className="pla-rodape">{plural(apoio,'jogador de outra posição também cobre','jogadores de outras posições também cobrem')} esta vaga.</p>}
  {h===0&&n.xiDesfalques>0&&<p className="pla-rodape">Os desfalques abrem {plural(n.xiDesfalques,'vaga','vagas')} no time titular.</p>}
  <button type="button" className="mk-principal" onClick={()=>onProcurar(n.posicao)}>Procurar {nome.toLowerCase()}</button></section>;
}
function Linha({j,texto,alerta,atual,onAbrir}){
 return <li><button type="button" className="pla-linha" aria-pressed={!!atual} onClick={()=>onAbrir(j.chave)}><b>{numero(j)??'—'}</b><span><strong>{j.nome}</strong><small data-falta={alerta||undefined}>{texto}</small></span><em>{normalizarPosicao(j.posicao)||j.posicao}</em></button></li>;
}
function Diretoria({c}){
 const d=useMemo(()=>diagnosticoDiretoriaF9(c),[c]),a=useMemo(()=>confiancaAreasF9(d,tabelaCalendarioTecnico(c.tecnico)),[d,c.tecnico]),p=d?.projecao12m,euro=n=>Number.isFinite(n)?dinheiro(n):'—';
 if(!d)return <p>Dados não disponíveis.</p>;
 return <><dl>{[['Confiança da diretoria',`${d.confianca.diretoria??'—'}/100`],['Torcida',`${d.confianca.torcida??'—'}/100`],a&&['Seu cargo',SEGURANCA[a.seguranca]??'—'],['Caixa',euro(d.financas.saldo)],['Folga por mês',euro(d.financas.margem)],['Dívida',euro(d.financas.divida)],p&&['Caixa em 12 meses',euro(p.saldoFinal)]].filter(Boolean).map(([n,v])=><div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}</dl>
  {d.alertas.includes('folha-acima-teto')&&<p className="mk-falta">A folha está acima do limite de salários.</p>}
  {p?.primeiroMesNegativo&&<p className="mk-falta">O caixa fica negativo no mês {p.primeiroMesNegativo}.</p>}
  {a&&<ul>{a.areas.map(x=><li key={x.area}><b>{AREAS[x.area]??x.area}</b> {x.motivo}</li>)}</ul>}
  <p>{p?`Conta de 12 meses: ${euro(p.mensal.fluxo)} por mês, sem prêmios nem transferências.`:'A conta de 12 meses aparece depois do primeiro balanço.'}</p></>;
}
function Sugestoes({c}){
 const s=useMemo(()=>shortlistContratacoesF8(c),[c]);
 if(!s)return <p>Orçamento ou folha não confirmados.</p>;
 return <>{s.escolhidos.length?<ul className="mk-emprestimos">{s.escolhidos.map(j=><li key={j.id}><b>{j.necessidade}</b><span><LinkEntidade tipo="jogador" id={j.id} nome={j.nome}/><small>{j.faixaObservada?`OVR ${j.faixaObservada.join('–')}`:'Ainda sem relatório'}</small></span><span>{dinheiro(j.valorEstimado)}<small>{dinheiro(j.salarioEstimado)} por mês</small></span></li>)}</ul>:<p>Nenhum jogador conhecido cobre suas carências dentro do orçamento.</p>}<p>Contratando todos, sobram {dinheiro(s.caixaProjetado)} no caixa e {dinheiro(s.margemSalarialProjetada)} por mês para salários. São estimativas, não propostas.</p></>;
}
/** O time em campo hoje e nos dois próximos anos, sem novas contratações nem renovações. */
export default function PlanejamentoElencoHistoria({c,data,aviso,onRenovar,onProcurar}){
 const elenco=useMemo(()=>elencoUnicoPlanejamentoHistoria(elencoPainelTecnico(c)).map(j=>({...j,chave:String(j.mundoId??j.id)})).sort((a,b)=>(numero(b)??0)-(numero(a)??0)),[c]);
 const plano=useMemo(()=>elegivelPlanejamentoHistoria(c.tecnico)?planejarElencoHistoria(c.tecnico,elenco,{data}):null,[c,data,elenco]);
 const [h,H]=useState(()=>plano?.necessidades.some(n=>falta(n,0)>0)?0:1),[escolha,E]=useState(null),[extra,X]=useState(null),lado=useRef(null),aberta=!!escolha;
 useEffect(()=>{if(aberta&&noCelular())lado.current?.focus({preventScroll:true});},[escolha,aberta]);
 const vagas=plano?FORMACOES_POSICIONAIS_TECNICO[plano.formacao]:null,onze=useMemo(()=>vagas?escalarVagasAptas(elenco.filter(j=>fica(j,h)).map(j=>({...j,ovr:numero(j)??0,chave:j.chave,nota:numero(j)})),vagas):[],[elenco,h,vagas]);
 if(!plano)return null;
 const g=c.tecnico.gestao,fotos=[plano.atual,plano.prox,plano.seguinte],foto=fotos[h],porPos=new Map(plano.necessidades.map(n=>[n.posicao,n])),desfalques=new Map(plano.desfalques.map(j=>[j.id,j.motivo])),daPosicao=p=>elenco.filter(j=>normalizarPosicao(j.posicao)===p),posicaoDe=j=>porPos.get(normalizarPosicao(j.posicao));
 const buracos=plano.necessidades.reduce((t,x)=>t+falta(x,h),0),impacto=j=>{const n=posicaoDe(j);return n&&!fica(j,h)?efeito(n,h,daPosicao(n.posicao).filter(x=>fica(x,h))):null;};
 const emCampo=new Set(onze.filter(Boolean).map(j=>j.chave)),peso=j=>{const n=posicaoDe(j);return !n?3:(h===1?n.proximaXI:n.seguinteXI)>0?0:falta(n,h)>0?1:2;};
 const lista=h===0?elenco.filter(j=>!emCampo.has(j.chave)):elenco.filter(j=>!fica(j,h)).sort((a,b)=>peso(a)-peso(b));
 // Sem escolha, o painel já abre no problema mais urgente do ano.
 const vazia=vagas.find((p,i)=>!onze[i]),atual=escolha||(h>0&&lista[0]?lista[0].chave:vazia||plano.necessidades.find(n=>falta(n,h)>0)?'vaga:'+(vazia||plano.necessidades.find(n=>falta(n,h)>0).posicao):onze.find(Boolean)?.chave),pos=atual?.startsWith('vaga:')?porPos.get(atual.slice(5)):null,atleta=pos?null:elenco.find(j=>j.chave===atual);
 const fechar=()=>{E(null);},abrirPosicao=p=>E('vaga:'+p);
 return <section className="pla" aria-label="Planejamento de elenco">
  {aviso}
  <div className="pla-mesa">
   <div><div className="pla-topo"><div className="pla-anos" role="group" aria-label="Ano">{fotos.map((_,i)=><button type="button" key={i} aria-pressed={h===i} onClick={()=>{H(i);E(null);}}>{i===0?'Hoje':plano.ano+i}</button>)}</div>
     <p>{h===0?<><b>{plural(foto.total,'jogador','jogadores')}</b> no {plano.formacao}</>:<><b>{plural(foto.total,'fica','ficam')}</b> e {plural(elenco.length-foto.total,'pode sair','podem sair')}</>}<em data-falta={buracos>0||undefined}>{buracos>0?(buracos===1?'Falta 1 jogador':`Faltam ${buracos} jogadores`):'Elenco completo'}</em></p></div>
    <CampoCamisas clube={c.tecnico.clube} formacao={plano.formacao} onze={onze.map(j=>j&&{...j,alerta:h===0&&desfalques.has(j.chave)?DESFALQUE[desfalques.get(j.chave)]:null})} rotulo={`Time no campo · ${h===0?'hoje':plano.ano+h}`} atual={atual} onAtleta={E} onVaga={abrirPosicao}/>
    <ul className="pla-posicoes" aria-label="Elenco por posição">{QUADRO.map(p=>{const x=porPos.get(p),b=falta(x,h),n=daPosicao(p).filter(j=>fica(j,h)).length;return <li key={p}><button type="button" data-falta={b>0||undefined} aria-pressed={atual==='vaga:'+p} aria-label={`${NOMES_POSICOES[p]||p}: ${plural(n,'jogador','jogadores')}${b>0?`, ${b===1?'falta':'faltam'} ${b}`:''}`} onClick={()=>abrirPosicao(p)}><b>{p}</b><span>{n}</span><small>{b>0?`${b===1?'falta':'faltam'} ${b}`:'completo'}</small></button></li>;})}</ul>
    {plano.contratosDesconhecidos.length>0&&<p className="pla-rodape">{plural(plano.contratosDesconhecidos.length,'contrato sem prazo conhecido conta','contratos sem prazo conhecido contam')} como permanência.</p>}
    {plano.semPosicao.length>0&&<p className="pla-rodape">Sem posição reconhecida: {plano.semPosicao.map(j=>j.nome).join(', ')}.</p>}</div>
   <div className="pla-decisao">
    {aberta&&<div className="mk-fundo" aria-hidden="true" onClick={fechar}/>}
    <div className="mk-lado" data-aberta={aberta||undefined} tabIndex={-1} ref={lado} onKeyDown={e=>{if(e.key==='Escape')fechar();}}>{pos?<Posicao n={pos} h={h} ano={plano.ano} foto={foto} atletas={daPosicao(pos.posicao)} desfalques={desfalques} onAtleta={E} onProcurar={onProcurar} onFechar={fechar}/>:atleta&&<Atleta g={g} j={atleta} n={posicaoDe(atleta)} ano={plano.ano} impacto={impacto(atleta)} desfalque={desfalques.get(atleta.chave)} onRenovar={onRenovar} onProcurar={onProcurar} onFechar={fechar}/>}</div>
    {lista.length>0&&<section className="pla-saidas" aria-label={h===0?'Banco':'Quem pode sair'}><h2>{h===0?'No banco':'Quem pode sair'}</h2>{h>0&&<p>{lista.some(j=>j.emprestimo)?'Contratos e empréstimos que acabam':'Contratos que acabam'} até {plano.ano+h-1}.</p>}<ul>{lista.map(j=>{const e=h===0?null:j.emprestimo?{texto:situacao(j,plano.ano)}:impacto(j),d=h===0&&desfalques.get(j.chave);return <Linha key={j.chave} j={j} atual={atual===j.chave} texto={e?.texto||DESFALQUE[d]||situacao(j,plano.ano)} alerta={e?.alerta||!!d} onAbrir={E}/>;})}</ul></section>}
   </div>
  </div>
  <div className="pla-extras"><div>{[['sugestoes','Reforços que cabem no orçamento'],['diretoria','Diretoria e finanças']].map(([id,nome])=><button type="button" key={id} aria-expanded={extra===id} onClick={()=>X(v=>v===id?null:id)}>{nome}</button>)}</div>
   {extra&&<section aria-label={extra==='sugestoes'?'Reforços que cabem no orçamento':'Diretoria e finanças'}>{extra==='sugestoes'?<Sugestoes c={c}/>:<Diretoria c={c}/>}</section>}</div>
 </section>;
}
