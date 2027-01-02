import React,{useMemo,useRef,useState} from 'react';
import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
import {elencoPainelTecnico} from './painelTecnico.js';
import {perfilOlheiroVigenteF7,rotuloRegiaoOlheiroF7} from './perfilOlheiroF7.js';
import CenarioDiamond from '../comum/diamond/CenarioDiamond.jsx';
import {delegacaoTreinoHistoria,auxiliarDelegacaoHistoria,delegacaoEscalacaoHistoria,delegacaoScoutingHistoria,delegacaoTrocasHistoria,podeOperarComissaoHistoria} from './delegacaoHistoria.js';
import {CARGOS_NOMINAIS_HISTORIA} from './comissaoNominalHistoria.js';
import {mercadoProfissionaisF7} from './mercadoProfissionaisF7.js';
import {consultarComissaoPessoalF7} from './comissaoPessoalF7.js';
import {mandatoDiretorF7} from './mandatoDiretorF7.js';
import {relatoriosComissaoF7} from './relatoriosComissaoF7.js';
import {consultarComissaoNominalHistoria,planejarComissaoConfiancaF7} from './mercadoTecnico.js';
import {comissaoAtivaGestao} from './comissaoTecnico.js';
import {NOMES_POSICOES} from './mercadoPesquisa.js';
import EditorBolasParadas from './EditorBolasParadas.jsx';
import {useAcaoClube} from './acaoClube.js';
import {Decisor} from './uiClube.jsx';
import {dinheiro} from './uiMercado.jsx';

const ICONES={auxiliar:'M5 4h14v17H5z M9 4V2h6v2 M9 10h6 M9 14h6',preparador:'M3 9v6 M6 6v12 M18 6v12 M21 9v6 M6 12h12',olheiro:'M10 4a6 6 0 1 0 0 12a6 6 0 0 0 0-12 M15 15l6 6','analista-desempenho':'M4 3v18h17 M8 17v-5 M13 17V7 M18 17V10','diretor-base':'M12 21V10 M12 12C7 12 5 9 5 5c5 0 7 3 7 7 M12 15c5 0 7-3 7-7c-5 0-7 3-7 7','diretor-esportivo':'M3 8h18v12H3z M8 8V4h8v4 M3 13h18','especialista-bolas-paradas':'M5 21V3 M5 4h11l-3 4l3 4H5 M17 18a2 2 0 1 0 0 4a2 2 0 0 0 0-4'};
const AJUDA={auxiliar:'+1 de força na liga e nas copas.',preparador:'+1 na virada do ano para quem tem menos de 30.',olheiro:'+2 nos jovens que completam o elenco.','analista-desempenho':'Resume seus últimos jogos.','diretor-base':'Aponta onde a base pode ajudar.','diretor-esportivo':'Planeja contratos e sugere reforços.','especialista-bolas-paradas':'Indica os melhores cobradores.'};
const cargo=id=>CARGOS_NOMINAIS_HISTORIA.find(c=>c.id===id)?.nome||id,nomePos=p=>NOMES_POSICOES[p]||p;
const plural=(n,um,varios)=>`${n} ${n===1?um:varios}`;
function Icone({id}){return <span className="cl-icone" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={ICONES[id]}/></svg></span>;}
function Numeros({itens}){return <dl className="cl-numeros">{itens.map(([n,v])=><div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}</dl>;}
function Prioridades({lista}){return lista.length?<ul className="cl-linhas">{lista.map(p=><li key={p.posicao}><span>{nomePos(p.posicao)}</span><b>{p.faltantes>0?`${p.faltantes===1?'Falta':'Faltam'} ${p.faltantes} hoje`:p.proximaFalta>0?`${p.proximaFalta===1?'Falta':'Faltam'} ${p.proximaFalta} no próximo ano`:'Sem reserva sobrando'}</b></li>)}</ul>:<p className="mk-rodape">Nenhuma posição precisa de atenção.</p>;}
function Tarefa({titulo,texto,children}){return <section className="cl-tarefa" aria-label={titulo}><h4>{titulo}</h4>{children}<p>{texto}</p></section>;}

/** Equipe do treinador: cada cargo, quem ocupa, o que decide por você e o que ele tem a dizer. */
export default function ComissaoNominalHistoria({c,onNegociar}){
 const t=c.tecnico,[parte,P]=useState('equipe'),[aberto,AB]=useState(null),[cargoInicial,CI]=useState(''),acao=useAcaoClube(onNegociar),lado=useRef(null);
 const g=t.gestao,ativos=g?.clube===t.clube&&g.ano===t.ano?comissaoAtivaGestao(g):[],contatos=useMemo(()=>consultarComissaoPessoalF7(c),[c]),livres=contatos.filter(p=>p.disponivel).length;
 const ocupado=acao.ocupado||!onNegociar,pode=podeOperarComissaoHistoria(t),ctx={clube:t.clube,ano:t.ano},porCargo=new Map(ativos.map(p=>[p.id,p]));
 const atual=aberto||ativos[0]?.id||CARGOS_NOMINAIS_HISTORIA[0].id,folha=ativos.reduce((s,p)=>s+(p.salario||0),0);
 const decide={preparador:delegacaoTreinoHistoria(t)&&'Decide o treino',auxiliar:[delegacaoEscalacaoHistoria(t)&&'rodízio',delegacaoTrocasHistoria(t)&&'trocas'].filter(Boolean).join(' e '),olheiro:delegacaoScoutingHistoria(t)&&'Procura reforços','diretor-esportivo':mandatoDiretorF7(t)&&'Procura reforços'};
 if(decide.auxiliar)decide.auxiliar='Cuida de '+decide.auxiliar;
 const mudar=p=>{P(p);acao.limpar();},contratar=id=>{CI(id);mudar('contratar');};
 return <section className="cl-comissao" aria-label="Comissão técnica nominal">
  <header className="cl-foto cl-com-imagem"><CenarioDiamond id="r36-comissao-tecnica" classe="cl-imagem"/><div><h2>{ativos.length?`${ativos.length} de ${CARGOS_NOMINAIS_HISTORIA.length} cargos ocupados`:'Monte a sua equipe'}</h2><p>{ativos.length?`${dinheiro(folha)} por mês em salários. Os contratos valem até o fim da temporada.`:'Cada profissional melhora uma área e pode decidir por você.'}</p></div></header>
  <nav className="mk-segmentos" aria-label="Comissão">{[['equipe','Equipe'],['contratar','Contratar'],['confianca','De confiança',livres],['bolas','Bolas paradas']].map(([id,nome,n])=><button type="button" key={id} aria-pressed={parte===id} onClick={()=>{CI('');mudar(id);}}>{nome}{n>0&&<b>{n}</b>}</button>)}</nav>
  {acao.mensagem&&<p role="status" className="mk-aviso">{acao.mensagem}</p>}
  {parte==='equipe'&&<div className="cl-mesa"><ul className="cl-cargos">{CARGOS_NOMINAIS_HISTORIA.map(x=>{const p=porCargo.get(x.id);return <li key={x.id}><button type="button" data-vago={!p||undefined} aria-pressed={atual===x.id} onClick={()=>{AB(x.id);}}><Icone id={x.id}/><span><small>{x.nome}</small><strong>{p?p.nome||'Profissional da comissão':'Cargo vago'}</strong><em>{p&&decide[x.id]||AJUDA[x.id]}</em></span></button></li>;})}</ul>
   {aberto&&<div className="mk-fundo" aria-hidden="true" onClick={()=>AB(null)}/>}
   <article className="mk-lado cl-cargo" aria-label={cargo(atual)} data-aberta={!!aberto||undefined} ref={lado} onKeyDown={e=>{if(e.key==='Escape')AB(null);}}><Cargo key={atual} c={c} id={atual} pessoa={porCargo.get(atual)} contatos={contatos} acao={acao} ocupado={ocupado} pode={pode} ctx={ctx} onContratar={()=>contratar(atual)} onFechar={()=>AB(null)}/></article></div>}
  {parte==='contratar'&&<Mercado key={cargoInicial} c={c} cargoInicial={cargoInicial} acao={acao} ocupado={ocupado}/>}
  {parte==='confianca'&&<Confianca c={c} contatos={contatos} acao={acao} ocupado={ocupado} pode={pode} ctx={ctx}/>}
  {parte==='bolas'&&<EditorBolasParadas key={t.clube+'|'+t.ano} c={c} onNegociar={onNegociar} bloqueado={ocupado||!pode||!!t.resultadoLigaPendente}/>}
 </section>;
}

function Cargo({c,id,pessoa,contatos,acao,ocupado,pode,ctx,onContratar,onFechar}){
 const t=c.tecnico,trava=ocupado||!pode,travaJogo=trava||!!t.resultadoLigaPendente,auxiliar=auxiliarDelegacaoHistoria(t),nome=pessoa?.nome||'Comissão';
 const delegar=(tipo,modo,extra)=>acao.agir(tipo,modo,{...ctx,...extra}),confianca=pessoa?.profissionalId!=null&&contatos.some(p=>p.id===String(pessoa.profissionalId));
 return <><header className="cl-cargo-topo"><Icone id={id}/><div><p>{cargo(id)}</p><h3>{pessoa?nome:'Cargo vago'}</h3>{pessoa&&<p>{dinheiro(pessoa.salario)} por mês</p>}</div><button type="button" className="mk-fechar mk-so-celular" aria-label="Fechar cargo" onClick={onFechar}>×</button></header>
  <div className="mk-corpo"><p className="mk-titular">{AJUDA[id]}</p>
  {!pessoa?<><p className="mk-falta">{{auxiliar:'Sem auxiliar, você cuida sozinho do rodízio e das trocas.',preparador:'Sem preparador, você escolhe o treino antes de cada jogo.',olheiro:'Sem olheiro, só você procura reforços.'}[id]||'Contrate alguém para receber este relatório.'}</p><div className="mk-acoes"><button type="button" className="mk-principal" onClick={onContratar}>Procurar profissional</button></div></>
  :<>{id==='preparador'&&<Tarefa titulo="Treino" texto="Ele escolhe a intensidade olhando o cansaço e os dias até o jogo."><Decisor rotulo="Quem decide o treino" pessoa={nome} delegado={!!delegacaoTreinoHistoria(t)} travado={trava} onDelegar={()=>delegar('delegacao-treino-historia','preparador')} onRetomar={()=>delegar('delegacao-treino-historia','manual')}/></Tarefa>}
   {id==='auxiliar'&&auxiliar&&<><Tarefa titulo="Rodízio do time" texto="Em disputas próximas por posição, ele escala quem está mais descansado. A formação continua sendo sua."><Decisor rotulo="Quem decide o rodízio" pessoa={nome} delegado={!!delegacaoEscalacaoHistoria(t)} travado={travaJogo} onDelegar={()=>delegar('delegacao-escalacao-historia','auxiliar')} onRetomar={()=>delegar('delegacao-escalacao-historia','manual')}/></Tarefa>
    <Tarefa titulo="Trocas durante o jogo" texto="Nas partidas que você acompanha, ele troca os mais cansados aos 46, 61, 76 e 106 minutos."><Decisor rotulo="Quem decide as trocas" pessoa={nome} delegado={!!delegacaoTrocasHistoria(t)} travado={travaJogo} onDelegar={()=>delegar('delegacao-trocas-historia','auxiliar')} onRetomar={()=>delegar('delegacao-trocas-historia','manual')}/></Tarefa></>}
   {id==='olheiro'&&<Olheiro c={c} nome={nome} trava={trava} travaJogo={travaJogo} delegar={delegar}/>}
   {id==='diretor-esportivo'&&pessoa.profissionalId!=null&&<Mandato t={t} trava={trava} delegar={delegar}/>}
   <Relatorio c={c} id={id}/>
   {pessoa.profissionalId!=null&&pessoa.atletaId!=null&&<div className="mk-acoes"><button type="button" className="cl-inteiro" disabled={trava} onClick={()=>delegar('comissao-pessoal-f7',String(pessoa.profissionalId),{manter:!confianca})}>{confianca?'Retirar da lista de confiança':'Adicionar à lista de confiança'}</button></div>}</>}
  </div></>;
}
function Olheiro({c,nome,trava,travaJogo,delegar}){
 const d=delegacaoScoutingHistoria(c.tecnico),perfil=perfilOlheiroVigenteF7(c),[limite,L]=useState(d?.limite??3);
 return <Tarefa titulo="Busca de reforços" texto="Ele sugere quem observar conforme a necessidade e o preço. Você confirma em Olheiros; ele não contrata nem gasta o caixa.">{perfil&&<Numeros itens={[['Conhecimento',`${perfil.conhecimento}/20`],['Região',rotuloRegiaoOlheiroF7(perfil.regiao)]]}/>}
  <Decisor rotulo="Quem procura reforços" pessoa={nome} delegado={!!d} travado={d?trava:travaJogo} onDelegar={()=>delegar('delegacao-scouting-historia','olheiro',{limite})} onRetomar={()=>delegar('delegacao-scouting-historia','manual',{limite})}/>
  <label>Observações que ele pode usar no ano<select value={limite} disabled={travaJogo} onChange={e=>L(Number(e.target.value))}>{[1,2,3,4,5,6].map(n=><option key={n} value={n}>{n}</option>)}</select></label>
  {d&&d.limite!==limite&&<button type="button" className="cl-botao" disabled={travaJogo} onClick={()=>delegar('delegacao-scouting-historia','olheiro',{limite})}>Mudar limite para {limite}</button>}</Tarefa>;
}
function Mandato({t,trava,delegar}){
 const m=mandatoDiretorF7(t),[investimento,I]=useState(String(m?.investimentoMax??'')),[salarios,S]=useState(String(m?.salarioTotalMax??'')),[alvos,A]=useState(m?.limite??3);
 const validos=investimento!==''&&salarios!==''&&[Number(investimento),Number(salarios)].every(n=>Number.isSafeInteger(n)&&n>=0),enviar=modo=>delegar('mandato-diretor-f7',modo,{investimentoMax:Number(investimento),salarioTotalMax:Number(salarios),limite:alvos}),r=m?.relatorio;
 return <Tarefa titulo="Procurar reforços por você" texto="A cada quatro jogos ele traz uma lista dentro dos seus limites. Nenhuma proposta é feita sem você.">
  <div className="cl-campos"><label>Gasto total (€ mil)<input type="number" min="0" step="1" aria-label="Investimento total máximo" value={investimento} onChange={e=>I(e.target.value)}/></label><label>Salários por mês (€ mil)<input type="number" min="0" step="1" aria-label="Salários adicionais máximos" value={salarios} onChange={e=>S(e.target.value)}/></label><label>Nomes na lista<select aria-label="Máximo de alvos" value={alvos} onChange={e=>A(Number(e.target.value))}>{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label></div>
  <div className="mk-acoes"><button type="button" className="mk-principal" disabled={trava||!validos} onClick={()=>enviar('diretor')}>{m?'Atualizar limites':'Passar para o diretor'}</button>{m&&<button type="button" className="cl-inteiro" disabled={trava} onClick={()=>enviar('manual')}>Voltar a cuidar disso</button>}</div>
  {m&&<p>Próxima lista em {plural(4-m.partidas,'jogo','jogos')}.</p>}
  {r&&<><h5>Última lista</h5>{!r.plano?<p>Faltaram dados do caixa para avaliar.</p>:r.plano.escolhidos.length?<ul className="cl-linhas">{r.plano.escolhidos.map(j=><li key={j.id}><span>{j.nome}<small>{nomePos(j.posicao)}</small></span><b>{dinheiro(j.valorEstimado)}<small>{dinheiro(j.salarioEstimado)}/mês</small></b></li>)}</ul>:<p>Ninguém coube nos limites.</p>}</>}</Tarefa>;
}
function Relatorio({c,id}){
 const r=useMemo(()=>['analista-desempenho','diretor-base','diretor-esportivo','especialista-bolas-paradas'].includes(id)?relatoriosComissaoF7(c):null,[c,id]);
 if(!r)return null;
 if(id==='analista-desempenho'&&r.desempenho){const d=r.desempenho;return <section className="cl-tarefa" aria-label="Últimos jogos"><h4>Últimos jogos</h4>{d.amostra?<><Numeros itens={[['Vitórias',d.vitorias],['Empates',d.empates],['Derrotas',d.derrotas],['Gols feitos',d.golsPro],['Gols sofridos',d.golsContra],['Sem sofrer gol',d.semSofrer]]}/><ul className="cl-linhas">{d.jogos.map(j=><li key={j.id}><span>{j.adversario}</span><b><i className="cl-resultado" data-r={j.resultado}>{j.resultado}</i>{j.pro} × {j.contra}</b></li>)}</ul></>:<p>O relatório começa depois do primeiro jogo.</p>}</section>;}
 if(id==='diretor-base'&&r.formacao)return <section className="cl-tarefa" aria-label="Relatório da base"><h4>Onde a base pode ajudar</h4>{r.formacao.dados&&<Numeros itens={[['Estrutura',`${r.formacao.dados.estrutura??'—'}/100`],['Jovens',r.formacao.dados.candidatos??'—']]}/>}<Prioridades lista={r.formacao.prioridades}/></section>;
 if(id==='diretor-esportivo'&&r.mercado){const m=r.mercado,p=r.recrutamento?.plano;return <><section className="cl-tarefa" aria-label="Planejamento do elenco"><h4>Planejamento do elenco</h4><Numeros itens={[['Jogadores hoje',m.total],['Ficam no próximo ano',m.proximaTemporada],['Contratos no fim',m.fimContrato.length],['Voltam de empréstimo',m.saidasEmprestimo.length]]}/><Prioridades lista={m.prioridades}/></section>
  <section className="cl-tarefa" aria-label="Reforços sugeridos"><h4>Reforços sugeridos</h4>{!p?<p>Faltam dados do caixa para sugerir nomes.</p>:<>{p.escolhidos.length?<ul className="cl-linhas">{p.escolhidos.map(j=><li key={j.id}><span>{j.nome}<small>{nomePos(j.posicao)} · {j.clube||'Livre'}</small></span><b>{dinheiro(j.valorEstimado)}<small>{j.faixaObservada?'OVR '+j.faixaObservada.join('–'):'Sem avaliação'}</small></b></li>)}</ul>:<p>Ninguém cabe no orçamento agora.</p>}<p>Se vierem todos, sobram {dinheiro(p.caixaProjetado)} no caixa e {dinheiro(p.margemSalarialProjetada)} por mês para salários, sem contar as luvas.</p></>}</section></>;}
 if(id==='especialista-bolas-paradas'&&r.bolasParadas)return <section className="cl-tarefa" aria-label="Melhores cobradores"><h4>Melhores cobradores</h4>{[['penaltis','Pênaltis'],['faltas','Faltas'],['escanteios','Escanteios']].map(([k,n])=><div key={k}><h5>{n}</h5>{r.bolasParadas[k].length?<ul className="cl-linhas">{r.bolasParadas[k].map(p=><li key={p.id}><span>{p.nome}</span><b>{Math.round(p.nota)}</b></li>)}</ul>:<p>Sem dados suficientes.</p>}</div>)}</section>;
 return null;
}

const STATUS={equipe:'Na sua equipe',conflito:'Vínculo inconsistente'};
function Mercado({c,cargoInicial,acao,ocupado}){
 const [busca,B]=useState(''),[filtroCargo,FC]=useState(cargoInicial),[situacao,S]=useState('livre'),[salarioMax,SM]=useState(''),[soAgora,SC]=useState(false),[ordem,OR]=useState('reputacao'),[id,ID]=useState(null);
 const lista=useMemo(()=>mercadoProfissionaisF7(c,{busca,cargo:filtroCargo,status:situacao,salarioMax:salarioMax===''?null:Number(salarioMax),somenteContrataveis:soAgora,ordem}),[c,busca,filtroCargo,situacao,salarioMax,soAgora,ordem]);
 const p=lista.find(x=>x.id===id)||lista[0],aberta=!!p&&p.id===id,q=p?.status==='livre'?consultarComissaoNominalHistoria(c,p.id):null;
 return <div className="cl-mesa"><div className="cl-coluna"><div className="cl-filtros">
   <label className="cl-busca">Nome ou clube<input type="search" value={busca} onChange={e=>B(e.target.value)} placeholder="Buscar profissional"/></label>
   <label>Cargo<select value={filtroCargo} onChange={e=>FC(e.target.value)}><option value="">Todos</option>{CARGOS_NOMINAIS_HISTORIA.map(x=><option key={x.id} value={x.id}>{x.nome}</option>)}</select></label>
   <label>Situação<select value={situacao} onChange={e=>S(e.target.value)}><option value="livre">Livres</option><option value="todos">Todos</option><option value="equipe">Minha equipe</option><option value="vinculado">Outros clubes</option><option value="conflito">Vínculo inconsistente</option></select></label>
   <label>Salário até (€ mil)<input type="number" min="0" step="1" value={salarioMax} onChange={e=>SM(e.target.value)}/></label>
   <label>Ordenar por<select value={ordem} onChange={e=>OR(e.target.value)}><option value="reputacao">Maior reputação</option><option value="salario">Menor salário</option><option value="nome">Nome</option></select></label>
   <label className="cl-marca"><input type="checkbox" checked={soAgora} onChange={e=>SC(e.target.checked)}/>Só quem posso contratar agora</label></div>
  <p className="mk-rodape" aria-live="polite">{plural(lista.length,'profissional encontrado','profissionais encontrados')}</p>
  {lista.length?<ul className="cl-lista">{lista.map(x=><li key={x.id}><button type="button" aria-pressed={x===p} onClick={()=>{ID(x.id);acao.limpar();}}><Icone id={x.cargo}/><span><strong>{x.nome}</strong><small>{cargo(x.cargo)}{x.idade!=null&&` · ${x.idade} anos`}{x.status!=='livre'&&` · ${STATUS[x.status]||x.clube}`}</small></span><b>{x.reputacao??'—'}<small>reputação</small></b><b>{dinheiro(x.salario)}<small>por mês</small></b></button></li>)}</ul>:<div className="mk-vazio"><p>{busca||filtroCargo||salarioMax!==''||soAgora||situacao!=='livre'?'Ninguém combina com esses filtros.':'Ninguém livre agora. Ex-jogadores entram no mercado a cada virada de ano.'}</p>{(busca||filtroCargo||salarioMax!==''||soAgora||situacao!=='livre')&&<button type="button" className="cl-botao" onClick={()=>{B('');FC('');S('livre');SM('');SC(false);}}>Limpar filtros</button>}</div>}</div>
  {aberta&&<div className="mk-fundo" aria-hidden="true" onClick={()=>ID(null)}/>}
  {p&&<article className="mk-lado cl-cargo" aria-label={p.nome} data-aberta={aberta||undefined} onKeyDown={e=>{if(e.key==='Escape')ID(null);}}><header className="cl-cargo-topo"><Icone id={p.cargo}/><div><p>{cargo(p.cargo)}</p><h3>{p.nome}</h3><p>{[p.idade!=null&&p.idade+' anos',p.status==='livre'?'Livre':STATUS[p.status]||p.clube].filter(Boolean).join(' · ')}</p></div><button type="button" className="mk-fechar mk-so-celular" aria-label="Fechar profissional" onClick={()=>ID(null)}>×</button></header>
   <div className="mk-corpo"><p className="mk-titular">{AJUDA[p.cargo]}</p><Numeros itens={[['Reputação',p.reputacao??'—'],['Salário por mês',dinheiro(p.salario)],...(p.perfilOlheiro?[['Conhecimento',p.perfilOlheiro.conhecimento+'/20'],['Região',rotuloRegiaoOlheiroF7(p.perfilOlheiro.regiao)]]:[])]}/>
    {q&&<>{Number.isFinite(q.custo)&&<p className="mk-titular">Contrato até o fim da temporada, pago agora: <b>{dinheiro(q.custo)}</b>.</p>}{q.status==='negociavel'?<div className="mk-acoes"><button type="button" className="mk-principal" disabled={ocupado} onClick={()=>acao.agir('comissao-nominal-historia',q.id,{cotacao:q})}>Contratar</button></div>:<p className="mk-falta">{q.status==='janela'?'Contratações só na pré-temporada.':q.motivo}</p>}</>}{p.status==='vinculado'&&<p className="mk-titular">Tem contrato com outro clube neste ano.</p>}</div></article>}</div>;
}
function Confianca({c,contatos,acao,ocupado,pode,ctx}){
 const plano=useMemo(()=>contatos.some(p=>p.disponivel)?planejarComissaoConfiancaF7(c):null,[c,contatos]);
 return <div className="cl-coluna"><p className="mk-titular">Quem terminar o ano com você e estiver nesta lista espera a sua proposta na janela seguinte, mesmo se você trocar de clube.</p>
  {plano&&<article className="cl-painel cl-trazer" aria-label="Trazer comissão de confiança"><div><h3>{plano.itens.length?'Traga a sua equipe de uma vez':'Ninguém pode vir agora'}</h3>{plano.itens.length>0&&<p>{plano.itens.map(q=>q.nome).join(', ')}. O clube paga {dinheiro(plano.custo)} agora pela temporada.</p>}{plano.fora.map(p=><p key={p.id}>{p.nome}: {p.motivo}</p>)}</div>{plano.itens.length>0&&<button type="button" className="cl-botao mk-principal" disabled={ocupado} onClick={()=>acao.agir('trazer-comissao-pessoal-f7','lista',{...ctx,custo:plano.custo,ids:plano.itens.map(q=>q.id)})}>{plano.itens.length>1?`Trazer os ${plano.itens.length} profissionais`:'Trazer '+plano.itens[0].nome}</button>}</article>}
  {contatos.length?<ul className="cl-lista cl-contatos">{contatos.map(p=><li key={p.id}><Icone id={p.cargo}/><span><strong>{p.nome}</strong><small>{cargo(p.cargo)} · trabalhou com você no {p.clubeOrigem} em {p.anoRegistro}</small></span><em data-tom={p.disponivel?'bom':undefined}>{p.status==='equipe'?'Na equipe atual':p.status==='vinculado'?'No '+p.clube:p.status==='livre'?'Livre':'Fora do mercado'}</em>{p.disponivel&&<Convite c={c} p={p} ocupado={ocupado} acao={acao}/>}<button type="button" className="cl-botao" aria-label={`Retirar ${p.nome} da lista`} disabled={ocupado||!pode} onClick={()=>acao.agir('comissao-pessoal-f7',p.id,{...ctx,manter:false})}>Retirar</button></li>)}</ul>:<div className="mk-vazio"><p>Sua lista está vazia. Abra alguém da equipe e toque em “Adicionar à lista de confiança”.</p></div>}</div>;
}
function Convite({c,p,ocupado,acao}){
 const q=useMemo(()=>consultarComissaoNominalHistoria(c,p.id),[c,p.id]);
 return q.status==='negociavel'?<button type="button" className="cl-botao" disabled={ocupado} onClick={()=>acao.agir('convidar-comissao-pessoal-f7',q.id,{cotacao:{...q,convitePessoalF7:true}})}>Convidar por {dinheiro(q.custo)}</button>:null;
}
