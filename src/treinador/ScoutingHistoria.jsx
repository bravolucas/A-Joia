import React,{useEffect,useMemo,useState} from 'react';
import {EVENTO_NEGOCIAR_F10,consumirNegociacaoF10} from './negociacaoFichaF10.js';
import {MINIMOS_ELENCO} from '../simulacao/profundidadeElenco.js';
import {elencoPainelTecnico} from './painelTecnico.js';
import {planejarElencoHistoria} from './planejamentoElencoHistoria.js';
import {estadoScoutingHistoria,pesquisarScoutingHistoria,compararScoutingHistoria,planoOlheiroHistoria,planejarMissaoScoutingF7,CREDITOS_SCOUTING_HISTORIA,LIMITE_OBSERVACAO_HISTORIA} from './scoutingHistoria.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import './ScoutingHistoria.css';
import {avaliarContratoScoutingHistoria} from './contratoScoutingHistoria.js';
import {consultarCompraScoutingHistoria,consultarEmprestimoScoutingHistoria,painelEmprestimosHistoria,opcoesCompraHistoria,consultarOpcaoCompraHistoria} from './mercadoTecnico.js';
import {dividirSalarioEmprestimo} from './emprestimoHistoria.js';
import {formatarEuro} from '../simulacao/economia.js';
import {LIGAS,NACIONALIDADES} from '../dados/data.js';
const faixa=j=>j.relatorio?j.relatorio.faixa.join('–'):j.relatorioAnterior?'Desatualizado':'Não avaliado';
const nomesAtributosF7={tecnico:'Técnicos',fisico:'Físicos',mental:'Mentais',finalizacao:'Finalização',passe:'Passe',drible:'Drible',desarme:'Desarme',cruzamento:'Cruzamento',reflexos:'Reflexos',velocidade:'Velocidade',resistencia:'Resistência',forca:'Força',agilidade:'Agilidade',decisao:'Decisão',posicionamento:'Posicionamento',concentracao:'Concentração',visao:'Visão',compostura:'Compostura'};
function BandasF7({relatorio}){
 const bandas=relatorio?.atributosObservadosF7;if(!bandas)return null;
 return <details><summary>Atributos observados · escala 1–20</summary>{Object.entries(bandas).map(([grupo,campos])=><div key={grupo}><b>{nomesAtributosF7[grupo]||grupo}</b><ul>{Object.entries(campos).map(([k,v])=><li key={k}>{nomesAtributosF7[k]||k}: {v.join('–')}</li>)}</ul></div>)}<small>Faixas simuladas, não valores exatos.</small></details>;
}
function MissoesF7({c,s,onAcao,olheiro}){
 const [pos,P]=useState(''),[idade,I]=useState(23),[liga,L]=useState(''),[limite,N]=useState(3),[delegada,D]=useState(false),[aberta,A]=useState(false);
 const filtros=useMemo(()=>({posicao:pos,idadeMax:idade,liga,limite,delegada:delegada&&!!olheiro}),[pos,idade,liga,limite,delegada,olheiro]);
 const plano=useMemo(()=>aberta?planejarMissaoScoutingF7(c,filtros):null,[aberta,c,filtros]);
 return <details className="sch-avancados" open={aberta} onToggle={e=>A(e.currentTarget.open)}><summary>Missões de scouting · {s.missoesF7?.length||0} concluídas</summary><p>Defina um objetivo e confira os candidatos antes de autorizar relatórios iniciais. Não envolve proposta de contratação.</p>
 <div className="sch-filtros"><label>Posição<select value={pos} onChange={e=>P(e.target.value)}><option value="">Todas</option>{Object.keys(MINIMOS_ELENCO).map(p=><option key={p}>{p}</option>)}</select></label><label>Idade máxima<select value={idade} onChange={e=>I(Number(e.target.value))}>{[18,21,23,25,28,32,40].map(n=><option key={n} value={n}>{n}</option>)}</select></label><label>Liga<select value={liga} onChange={e=>L(e.target.value)}><option value="">Todas</option>{Object.entries(LIGAS).map(([id,l])=><option key={id} value={id}>{l.nome}</option>)}</select></label><label>Máximo de relatórios<select value={limite} onChange={e=>N(Number(e.target.value))}>{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label>{olheiro&&<label className="sch-check"><input type="checkbox" checked={delegada} onChange={e=>D(e.target.checked)}/>Usar mandato do olheiro</label>}</div>
 {plano?<><p>{plano.alvos.length} relatório(s) proposto(s) · {plano.restantes} créditos disponíveis</p>{plano.alvos.map(j=><p key={j.id}>{j.nome} · {j.posicao} · {j.clube||'Livre'} · {j.idade} anos · {j.valor==null?'Valor desconhecido':formatarEuro(j.valor)}</p>)}<button type="button" disabled={!plano.alvos.length} onClick={()=>onAcao({tipo:'missao-f7',clube:s.clube,ano:s.ano,filtros:plano.criterios,chaveMissao:plano.chave})}>Autorizar missão e emitir relatórios</button></>:aberta?<p>Missão indisponível nesta etapa.</p>:null}
 {(s.missoesF7||[]).map(m=><article key={m.chave}><b>{m.criterios.posicao||'Todas as posições'} · até {m.criterios.idadeMax} anos · {LIGAS[m.criterios.liga]?.nome||'Todas as ligas'}</b><p>{m.ids.length} relatório(s) · {m.custo} crédito(s) · {m.criterios.delegada?'Olheiro':'Treinador'}</p><ul>{m.ids.map(id=><li key={id}><LinkEntidade tipo="jogador" id={id} nome={c.mundo?.jogadores?.find(p=>String(p.mundoId??p.id)===id)?.nome||'Atleta '+id}/></li>)}</ul></article>)}</details>;
}
function ScoutingClube({c,onAcao,onNegociar}){
 const s=estadoScoutingHistoria(c),[busca,B]=useState(''),[posicao,P]=useState(''),[idade,I]=useState(''),[somente,S]=useState(false),[limite,L]=useState(30),[ids,C]=useState([]);
 const [idadeMin,IM]=useState(''),[salarioMax,SM]=useState(''),[potMin,PM]=useState(''),[potMax,PX]=useState(''),[secundarias,SE]=useState(false),[emprestaveis,EM]=useState(false),[orcamento,OR]=useState(false),[direcao,DIR]=useState('');
 const [liga,LG]=useState(''),[nac,N]=useState(''),[contrato,CT]=useState(''),[valor,V]=useState(''),[ovr,OV]=useState(''),[ordem,Q]=useState('prioridade');
 const [alvo,AL]=useState(null),[oferta,OF]=useState(''),[ocupado,O]=useState(false),[mensagem,M]=useState('');
 const [salario,SL]=useState(''),[anos,AN]=useState(3),[luvas,LV]=useState('0');
 const [tipoNegocio,TN]=useState('compra'),[livres,LF]=useState(false),[cotacaoInicial,CI]=useState(null),[percentual,PC]=useState(100),[opcaoCompra,OC]=useState(false),[opcaoAtiva,OA]=useState(null);
 const emprestimos=useMemo(()=>painelEmprestimosHistoria(c)||[],[c]);
 const opcoes=useMemo(()=>opcoesCompraHistoria(c),[c]);
 const qOpcao=opcaoAtiva?consultarOpcaoCompraHistoria(c,opcaoAtiva.id):null;
 const exercer=async()=>{if(ocupado||qOpcao?.status!=='negociavel')return;O(true);M('');try{const aviso=await onNegociar('opcao-compra-historia',opcaoAtiva.id,{cotacao:opcaoAtiva});M(aviso?.texto||'Resultado indisponível.');if(aviso&&!aviso.erro)OA(null);}catch(e){M(e.message);}finally{O(false);}};
 const cotacao=useMemo(()=>alvo===null?null:tipoNegocio==='emprestimo'?consultarEmprestimoScoutingHistoria(c,alvo):consultarCompraScoutingHistoria(c,alvo),[c,alvo,tipoNegocio]);
 const termos={valor:Number(oferta),salario:Number(salario),anos:Number(anos),luvas:Number(luvas),percentual,opcaoCompra};
 const avaliacao=cotacao&&tipoNegocio==='compra'?avaliarContratoScoutingHistoria(cotacao,termos):null;
 const custoInicial=termos.valor+termos.luvas,custoTotal=custoInicial+12*termos.anos*termos.salario;
 const plano=useMemo(()=>planejarElencoHistoria(c.tecnico,elencoPainelTecnico(c)),[c]);
 const necessidades=plano?.necessidades.filter(n=>n.prioridade!=='coberta')||[];
 const olheiro=useMemo(()=>planoOlheiroHistoria(c),[c]);
 const resultados=useMemo(()=>pesquisarScoutingHistoria(c,{busca,posicao,idadeMax:idade?Number(idade):null,apenasObservados:somente,somenteLivres:livres,liga,nacionalidade:nac,contratoMax:contrato===''?null:Number(contrato),valorMax:valor===''?null:Number(valor),ovrMin:ovr===''?null:Number(ovr),ordem,direcao,idadeMin:idadeMin===''?null:Number(idadeMin),salarioMax:salarioMax===''?null:Number(salarioMax),potencialMin:potMin===''?null:Number(potMin),potencialMax:potMax===''?null:Number(potMax),incluirSecundarias:secundarias,somenteEmprestaveis:emprestaveis,dentroOrcamento:orcamento,prioridades:plano?.necessidades.filter(n=>n.prioridade!=='coberta').map(n=>n.posicao)||[]}),[c,busca,posicao,idade,somente,plano,liga,nac,contrato,valor,ovr,ordem,livres,direcao,idadeMin,salarioMax,potMin,potMax,secundarias,emprestaveis,orcamento]);
 const observadosValidos=useMemo(()=>new Set(pesquisarScoutingHistoria(c,{apenasObservados:true}).map(j=>j.id)),[c]);
 const obsoletos=s.observados.filter(id=>!observadosValidos.has(id));
 const comparacao=useMemo(()=>compararScoutingHistoria(c,ids),[c,ids]);
 const restantes=CREDITOS_SCOUTING_HISTORIA-s.gastos;
 const acao=(tipo,id)=>onAcao({tipo,id,clube:s.clube,ano:s.ano});
 const mudar=(setter,v)=>{setter(v);L(30);};
 const limpar=()=>{B('');P('');I('');IM('');S(false);LF(false);LG('');N('');CT('');V('');OV('');SM('');PM('');PX('');SE(false);EM(false);OR(false);Q('prioridade');DIR('');L(30);};
 const ordenar=campo=>{DIR(ordem===campo?(direcao==='desc'?'asc':'desc'):['ovr','potencial'].includes(campo)?'desc':'asc');Q(campo);L(30);};
 const abrir=(j,tipo='compra')=>{TN(tipo);const q=tipo==='emprestimo'?consultarEmprestimoScoutingHistoria(c,j.id):consultarCompraScoutingHistoria(c,j.id);CI(q);OC(false);PC(q.espacoSalarial<q.salario?50:100);AL(j.id);OF(q.pedido==null?'':String(Math.min(q.pedido,q.saldo)));SL(q.salario==null?'':String(q.salario));AN(3);LV('0');M('');};
 // F10.6: pedido vindo da ficha do atleta abre a mesma cotação desta tela.
 const [rolarFicha,RF]=useState(0);
 useEffect(()=>{if(rolarFicha)document.querySelector('.sch [aria-label="Negociação de contratação"]')?.scrollIntoView({block:'start'});},[rolarFicha]);
 useEffect(()=>{
  const usar=()=>{const p=consumirNegociacaoF10(s.clube,s.ano);if(!p)return;abrir({id:p.id},p.tipo);RF(x=>x+1);};
  usar();window.addEventListener(EVENTO_NEGOCIAR_F10,usar);return ()=>window.removeEventListener(EVENTO_NEGOCIAR_F10,usar);
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[s.clube,s.ano]);
 const negociar=async()=>{if(ocupado||!cotacao||cotacao.status!=='negociavel')return;O(true);M('');try{const aviso=await onNegociar(tipoNegocio==='emprestimo'?'emprestimo-scouting':'compra-scouting',alvo,{cotacao:cotacaoInicial,...termos});M(aviso?.texto||'Resultado indisponível.');if(aviso&&!aviso.erro)AL(null);}catch(e){M(e.message||'Não foi possível confirmar a operação.');}finally{O(false);}};
 return <section className="ctm-panel sch" aria-label="Scouting e pesquisa de jogadores">
  <div className="ctm-panel-heading"><div><span className="ctm-eyebrow">RECRUTAMENTO · {s.ano}</span><h2>Pesquisar jogadores</h2><p>Pesquise atletas do cadastro mundial e avalie possíveis reforços. Relatórios não garantem contratação ou disponibilidade.</p></div></div>
  <div className="sch-resumo"><b>{restantes}/{CREDITOS_SCOUTING_HISTORIA} créditos de observação</b><span>{s.observados.length}/{LIMITE_OBSERVACAO_HISTORIA} na lista de observação</span></div>
  <p className="ctm-note">Relatório inicial: 1 crédito. Aprofundado: mais 2 créditos. Capacidade renovada a cada temporada, sem desconto no caixa. As faixas estimam o nível atual; potencial estimado somente no relatório aprofundado.</p>
  <MissoesF7 c={c} s={s} onAcao={onAcao} olheiro={olheiro}/>
  {olheiro&&<section className="sch-negociacao" aria-label="Recomendações do olheiro"><h3>Rodada de observação delegada</h3><p>{olheiro.restantes} créditos ainda autorizados. Confirme até três relatórios iniciais, sem compromisso financeiro.</p>{olheiro.sugestoes.map(j=><p key={j.id}>{j.nome} · {j.posicao} · {j.clube||'Livre'} · {formatarEuro(j.valor)} · {j.prioridade}</p>)}{!olheiro.sugestoes.length&&<p>Nenhuma sugestão dentro dos limites atuais.</p>}<button type="button" disabled={!olheiro.sugestoes.length} onClick={()=>onAcao({tipo:'rodada-olheiro',clube:s.clube,ano:s.ano,chaveRodada:olheiro.chaveRodada})}>Autorizar rodada de relatórios</button></section>}
  <details className="sch-avancados"><summary>Empréstimos do clube · {emprestimos.length}</summary>{emprestimos.length?<div className="sch-lista">{emprestimos.map(j=><article key={j.id}><div><strong>{j.nome}</strong><small>{j.posicao} · {j.direcao==='entrada'?'Recebido de':'Cedido a'} {j.clube}</small></div><div><b>{j.temporadasRestantes==null?'Retorno não informado':j.temporadasRestantes===0?'Retorno pendente':j.temporadasRestantes+' temporada(s) até retorno'}</b><small>Vínculo: {j.contrato??'—'} ano(s) · Cessionário paga {j.percentual}%{j.valorOpcao!=null?' · Opção: '+formatarEuro(j.valorOpcao):''}</small></div></article>)}</div>:<p>Nenhum empréstimo ativo.</p>}</details>
  {opcoes.length>0&&<section className="sch-negociacao" aria-label="Opções de compra"><h3>Opções de compra disponíveis nesta edição</h3>{opcoes.map(o=><p key={o.id}>{o.nome} · {o.origem} · {formatarEuro(o.valor)} <button type="button" disabled={ocupado||!onNegociar} onClick={()=>OA(consultarOpcaoCompraHistoria(c,o.id))}>Consultar exercício</button></p>)}{qOpcao&&<><p>{qOpcao.motivo}</p>{qOpcao.status==='negociavel'&&<button type="button" disabled={ocupado} onClick={exercer}>Confirmar contratação definitiva</button>}<button type="button" disabled={ocupado} onClick={()=>OA(null)}>Cancelar</button></>}</section>}
  {necessidades.length>0&&<div className="sch-necessidades"><b>Posições prioritárias</b>{necessidades.map(n=><button type="button" key={n.posicao} aria-pressed={posicao===n.posicao} onClick={()=>mudar(P,posicao===n.posicao?'':n.posicao)}>{n.posicao} · {n.prioridade==='urgente'?'Agora':n.prioridade==='alta'?'Próximo ano':'Sucessão'}</button>)}</div>}
  <div className="sch-filtros sch-pesquisa">
   <label>Atleta ou clube<input type="search" value={busca} onChange={e=>mudar(B,e.target.value)} placeholder="Pesquisar"/></label>
   <label>Posição<select value={posicao} onChange={e=>mudar(P,e.target.value)}><option value="">Todas</option>{Object.keys(MINIMOS_ELENCO).map(p=><option key={p}>{p}</option>)}</select></label>
   <label>Idade máxima<select value={idade} onChange={e=>mudar(I,e.target.value)}><option value="">Qualquer</option>{[18,21,23,25,28,30,35].map(n=><option key={n} value={n}>{n} anos</option>)}</select></label>
   <label className="sch-check"><input type="checkbox" checked={somente} onChange={e=>mudar(S,e.target.checked)}/>Só observados</label><label className="sch-check"><input type="checkbox" checked={livres} onChange={e=>mudar(LF,e.target.checked)}/>Só jogadores livres</label>
  </div>
  <details className="sch-avancados" open><summary>Filtros de mercado</summary><div className="sch-filtros">
   <label>Idade mínima<input type="number" min="15" max="45" value={idadeMin} onChange={e=>mudar(IM,e.target.value)}/></label>
   <label>Salário mensal máximo (€ mil)<input type="number" min="0" value={salarioMax} onChange={e=>mudar(SM,e.target.value)}/></label>
   <label>Potencial mínimo avaliado<input type="number" min="1" max="99" value={potMin} onChange={e=>mudar(PM,e.target.value)}/></label>
   <label>Potencial máximo avaliado<input type="number" min="1" max="99" value={potMax} onChange={e=>mudar(PX,e.target.value)}/></label>
   <label>Liga<select value={liga} onChange={e=>mudar(LG,e.target.value)}><option value="">Todas</option>{Object.entries(LIGAS).map(([id,l])=><option key={id} value={id}>{l.nome}</option>)}</select></label>
   <label>Nacionalidade<select value={nac} onChange={e=>mudar(N,e.target.value)}><option value="">Todas</option>{NACIONALIDADES.map(n=><option key={n.id} value={n.id}>{n.label}</option>)}</select></label>
   <label>Contrato até<select value={contrato} onChange={e=>mudar(CT,e.target.value)}><option value="">Qualquer</option>{[0,1,2,3,4,5].map(n=><option key={n} value={n}>{n===0?'Sem contrato':n+' ano(s)'}</option>)}</select></label>
   <label>Valor máximo (€ mil)<input type="number" min="0" value={valor} onChange={e=>mudar(V,e.target.value)}/></label>
   <label>OVR mínimo confirmado<select value={ovr} onChange={e=>mudar(OV,e.target.value)}><option value="">Qualquer</option>{[40,50,60,65,70,75,80,85,90].map(n=><option key={n}>{n}</option>)}</select></label>
   <label>Ordenar<select value={ordem} onChange={e=>mudar(Q,e.target.value)}><option value="prioridade">Necessidade do elenco</option><option value="nome">Nome</option><option value="valor">Menor valor</option><option value="idade">Idade</option><option value="ovr">OVR avaliado</option><option value="potencial">Potencial avaliado</option><option value="salario">Salário</option><option value="contrato">Contrato</option><option value="clube">Clube</option><option value="posicao">Posição</option></select></label>
   <label>Sentido<select value={direcao} onChange={e=>mudar(DIR,e.target.value)}><option value="">Padrão</option><option value="asc">Crescente</option><option value="desc">Decrescente</option></select></label>
   <label className="sch-check"><input type="checkbox" checked={secundarias} onChange={e=>mudar(SE,e.target.checked)}/>Incluir posições secundárias</label>
   <label className="sch-check"><input type="checkbox" checked={emprestaveis} onChange={e=>mudar(EM,e.target.checked)}/>Candidatos a empréstimo</label>
   <label className="sch-check"><input type="checkbox" checked={orcamento} onChange={e=>mudar(OR,e.target.checked)}/>Dentro do orçamento estimado</label>
   <button type="button" onClick={limpar}>Limpar filtros</button>
   <button type="button" onClick={()=>{limpar();I('21');Q('potencial');DIR('desc');}}>Jovens promessas (até 21)</button>
  </div><small>Filtros financeiros excluem dados desconhecidos. OVR e potencial usam faixas de relatório vigente. Orçamento usa valor e salário de referência, não garante acordo; empréstimos dependem de consulta. Posições secundárias são as cadastradas.</small></details>
  {mensagem&&<p role="status">{mensagem}</p>}
  {cotacao&&<section className="sch-negociacao" aria-label="Negociação de contratação"><h3>{tipoNegocio==='emprestimo'?'Empréstimo de':'Proposta por'} {resultados.find(j=>j.id===alvo)?.nome||comparacao.find(j=>j.id===alvo)?.nome||c.mundo?.jogadores?.find(j=>String(j.id)===String(alvo))?.nome||'atleta selecionado'}</h3><p>{cotacao.motivo}</p>
   {tipoNegocio==='emprestimo'&&cotacao.status==='negociavel'&&<><p>Clube proprietário: {cotacao.origem} · sem taxa · salário mensal: {formatarEuro(cotacao.salario)}</p><p>Retorno ao fim da temporada; vínculo atual: {cotacao.contrato} anos.</p><label>Parcela salarial paga pelo seu clube<select value={percentual} disabled={ocupado} onChange={e=>PC(Number(e.target.value))}><option value={50}>50%</option><option value={100}>100%</option></select></label><label className="sch-check"><input type="checkbox" checked={opcaoCompra} disabled={ocupado} onChange={e=>OC(e.target.checked)}/> Incluir opção de compra por {formatarEuro(cotacao.valorOpcao)}</label><p>Seu clube: {formatarEuro(dividirSalarioEmprestimo(cotacao.salario,percentual).cessionario)}/mês · proprietário: {formatarEuro(dividirSalarioEmprestimo(cotacao.salario,percentual).proprietario)}/mês</p><button type="button" disabled={ocupado||dividirSalarioEmprestimo(cotacao.salario,percentual).cessionario>cotacao.espacoSalarial} onClick={negociar}>Confirmar empréstimo</button></>}
   {tipoNegocio==='compra'&&cotacao.pedido!=null&&<p>Pedido: {formatarEuro(cotacao.pedido)} · salário mensal de referência: {formatarEuro(cotacao.salario)}</p>}
   {tipoNegocio==='compra'&&cotacao.status==='negociavel'&&<><p>Interesse: {cotacao.interesse==='favoravel'?'Favorável':'Moderado'} · saldo: {formatarEuro(cotacao.saldo)} · espaço salarial: {formatarEuro(cotacao.espacoSalarial)}</p><label>Proposta (€ mil)<input type="number" min="1" max={Math.min(cotacao.pedido,cotacao.saldo)} step="1" value={oferta} onChange={e=>OF(e.target.value)} disabled={ocupado}/></label><div className="sch-filtros"><label>Duração<select value={anos} onChange={e=>AN(Number(e.target.value))} disabled={ocupado}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n} ano(s)</option>)}</select></label><label>Salário mensal (€ mil)<input type="number" min="1" step="1" value={salario} onChange={e=>SL(e.target.value)} disabled={ocupado}/></label><label>Luvas (€ mil)<input type="number" min="0" step="1" value={luvas} onChange={e=>LV(e.target.value)} disabled={ocupado}/></label></div><p>Desembolso imediato: {formatarEuro(custoInicial)} · compromisso nominal total: {formatarEuro(custoTotal)}</p><small>O total inclui a transferência, as luvas e todos os salários do prazo inicial; salários futuros não são debitados imediatamente.</small>{mensagem&&avaliacao?.status==='agente'&&<button type="button" disabled={ocupado} onClick={()=>SL(String(avaliacao.contraproposta.salario))}>Ajustar salário à exigência do agente</button>}<button type="button" disabled={ocupado||!Number.isSafeInteger(termos.valor)||termos.valor<1||termos.valor>cotacao.pedido||!Number.isSafeInteger(termos.salario)||termos.salario<1||!Number.isSafeInteger(termos.luvas)||termos.luvas<0} onClick={negociar}>{ocupado?'Salvando…':'Enviar proposta e confirmar contratação'}</button></>}
   <button type="button" disabled={ocupado} onClick={()=>AL(null)}>Fechar negociação</button></section>}
  {comparacao.length>0&&<div className="sch-comparar"><h3>Comparação · {comparacao.length}/3</h3><div className="sch-cards">{comparacao.map(j=><article key={j.id}><b>{j.nome}</b><span>{j.clube||'Clube não informado'} · {j.posicao}</span><span>{j.idade??'—'} anos</span><strong>Faixa OVR: {faixa(j)}</strong><span>Valor: {j.valor==null?'—':formatarEuro(j.valor)} · contrato: {j.contrato??'—'}</span><small>{j.relatorio?j.relatorio.nivel==='aprofundado'?'Aprofundado':'Inicial':'Solicite relatório para comparar o nível'}</small><BandasF7 relatorio={j.relatorio}/><button type="button" onClick={()=>C(v=>v.filter(x=>x!==j.id))}>Retirar da comparação</button></article>)}</div></div>}
  <p aria-live="polite">{resultados.length.toLocaleString('pt-BR')} atleta(s) encontrado(s)</p>
  <div className="sch-tabela-scroll" role="region" aria-label="Resultados da pesquisa mundial" tabIndex={0}><table className="sch-tabela"><thead><tr>{[["nome","Jogador"],["clube","Clube"],["posicao","Pos."],["idade","Idade"],["nac","Nac."],["liga","Liga"],["ovr","OVR"],["potencial","Potencial"],["valor","Valor"],["salario","Salário/mês"],["contrato","Contrato"]].map(([k,n])=><th key={k} scope="col" aria-sort={ordem===k?(direcao==="desc"||(!direcao&&["ovr","potencial"].includes(k))?"descending":"ascending"):"none"}><button type="button" onClick={()=>ordenar(k)}>{n}{ordem===k?(direcao==="desc"||(!direcao&&["ovr","potencial"].includes(k))?" ↓":" ↑"):""}</button></th>)}<th scope="col">Ações</th></tr></thead><tbody>{resultados.slice(0,limite).map(j=><tr key={j.id} data-atleta={j.id}>
   <td><strong><LinkEntidade tipo="jogador" id={j.id} nome={j.nome}/></strong></td><td>{j.clube?<LinkEntidade tipo="clube" nome={j.clube}/>:'Livre'}</td><td>{j.posicao}{j.secundarias?.length>0&&<small>{j.secundarias.join(' / ')}</small>}</td><td>{j.idade??'—'}</td><td>{j.nac??'—'}</td><td>{LIGAS[j.liga]?.nome||'—'}</td><td>{faixa(j)}</td><td>{j.relatorio?.potencialFaixa?.join('–')||'—'}</td><td>{j.valor==null?'—':formatarEuro(j.valor)}</td><td>{j.salario==null?'—':formatarEuro(j.salario)}</td><td>{j.contrato??'—'}</td><td><details className="sch-acoes-menu"><summary>Ações</summary><div className="sch-acoes">
    <button type="button" aria-pressed={j.observado} disabled={!j.observado&&s.observados.length>=LIMITE_OBSERVACAO_HISTORIA} onClick={()=>acao(j.observado?'remover':'observar',j.id)}>{j.observado?'Remover':'Observar'}</button>
    {!j.relatorio?<button type="button" disabled={restantes<1||!j.disponivelParaRelatorio} onClick={()=>acao('relatorio',j.id)}>Relatório (1)</button>:j.relatorio.nivel==='inicial'?<button type="button" disabled={restantes<2} onClick={()=>acao('aprofundar',j.id)}>Aprofundar (2)</button>:null}
    <BandasF7 relatorio={j.relatorio}/>{onNegociar&&<button type="button" disabled={ocupado} onClick={()=>abrir(j)}>Consultar contratação</button>}
    {onNegociar&&j.clube&&!j.emprestado&&<button type="button" disabled={ocupado} onClick={()=>abrir(j,'emprestimo')}>Consultar empréstimo</button>}
    <button type="button" aria-pressed={ids.includes(j.id)} disabled={!ids.includes(j.id)&&ids.length>=3} onClick={()=>C(v=>v.includes(j.id)?v.filter(x=>x!==j.id):v.length<3?[...v,j.id]:v)}>Comparar</button>
   </div></details></td>
  </tr>)}</tbody></table></div>
  {!resultados.length&&<p>Nenhum atleta corresponde aos filtros atuais.</p>}
  {resultados.length>limite&&<button type="button" className="ctm-text-button" onClick={()=>L(v=>v+30)}>Mostrar mais atletas</button>}
  {obsoletos.length>0&&<details><summary>Observações fora do cadastro elegível</summary>{obsoletos.map(id=><button key={id} type="button" onClick={()=>acao('remover',id)}>Remover registro {id}</button>)}</details>}
 </section>;
}
export default function ScoutingHistoria({c,onAcao,onNegociar}){
 const s=estadoScoutingHistoria(c);
 return s&&onAcao?<ScoutingClube key={s.clube+'|'+s.ano} c={c} onAcao={onAcao} onNegociar={onNegociar}/>:null;
}
