import React,{useEffect,useMemo,useState} from 'react';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import {LIGAS} from '../dados/data.js';
import {Escudo} from './uiTreinador.jsx';
import GestaoElenco from './GestaoElenco.jsx';
import {agruparOfertasPorAtletaF8} from './ofertasAgrupadasF8.js';
import {pedidosSaidaHistoria} from './convivenciaHistoria.js';
import {consultarDispensaHistoria,ofertasPendentesTecnico,propostaRenovacaoTecnico,resumoGestaoTecnico,PAPEIS_RENOVACAO_TECNICO,LUVAS_RENOVACAO_TECNICO} from './mercadoTecnico.js';
import {FaixaClube,dinheiro,prazoContrato} from './uiMercado.jsx';
const STATUS={aceita:'Negócio fechado',recusada:'Recusada',retirada:'Retirada pelo clube',encerrada:'Encerrada'},PAPEL={titular:'Titular',rotacao:'Rotação',reserva:'Reserva'};
const chave=j=>String(j.mundoId??j.id);

/** Uma decisão por vez: a lista à esquerda, a decisão aberta à direita. */
function Decisao({rotulo,itens,atual,onEscolher,children}){
 return <div className="mk-decisao"><ul aria-label={rotulo}>{itens.map(x=><li key={x.id}><button type="button" aria-pressed={x.id===atual} onClick={()=>onEscolher(x.id)}>{x.escudo&&<Escudo nome={x.escudo} size={38}/>}{x.marca&&<i>{x.marca}</i>}<span>{x.nome}<small>{x.detalhe}</small></span><b>{x.numero}</b></button></li>)}</ul>{children}</div>;
}
function Ofertas({g,aberta,ocupado,agir}){
 const [escolhida,E]=useState(null),[pedido,P]=useState('');
 const ofertas=agruparOfertasPorAtletaF8(ofertasPendentesTecnico(g)).flatMap(x=>x.ofertas.map(o=>({...o,rivais:x.quantidade-1,pedidoSaida:x.pedidoSaida}))),o=ofertas.find(x=>x.id===escolhida)||ofertas[0];
 const respondidas=g.ofertas?.ano===g.ano?g.ofertas.itens.filter(x=>x.status!=='pendente'):[];
 useEffect(()=>P(''),[o?.id]);
 const n=Number(pedido),podeSubir=o?.tipo==='definitiva'&&!o.contraproposta,dif=o&&o.valorMercado>0&&o.tipo==='definitiva'?Math.round((o.valor/o.valorMercado-1)*100):null;
 return <div className="mk-ofertas" role="region" aria-label="Ofertas recebidas">
  {o?<Decisao rotulo="Ofertas em aberto" atual={o.id} onEscolher={E} itens={ofertas.map(x=>({id:x.id,escudo:x.clube,nome:x.nome,detalhe:x.clube,numero:x.tipo==='emprestimo'?'Empréstimo':dinheiro(x.valor)}))}>
   <article className="mk-carta" aria-label={`Oferta do ${o.clube} por ${o.nome}`}><FaixaClube clube={o.clube}><Escudo nome={o.clube} size={80}/><div><p>{o.clube}{LIGAS[o.liga]?' · '+LIGAS[o.liga].nome:''}</p><h3>{o.tipo==='emprestimo'?'Quer emprestado':'Quer comprar'} <LinkEntidade tipo="jogador" id={o.mundoId} nome={o.nome}/></h3></div></FaixaClube>
    <div className="mk-corpo"><dl className="mk-destaques"><div><dt>{o.tipo==='emprestimo'?'Ele paga do salário':'Oferta'}</dt><dd>{o.tipo==='emprestimo'?o.salarioPago+'%':dinheiro(o.valor)}</dd></div><div><dt>Valor de mercado</dt><dd className="mk-branco">{dinheiro(o.valorMercado)}</dd></div><div><dt>Jogador</dt><dd className="mk-branco">{o.qualidade}<small> OVR · {o.idade} anos</small></dd></div></dl>
     {dif!==null&&<p className={dif<0?'mk-falta':'mk-bom'}>{dif===0?'A oferta é igual ao valor de mercado.':`A oferta está ${Math.abs(dif)}% ${dif<0?'abaixo':'acima'} do valor de mercado.`}</p>}
     {o.pedidoSaida&&<p className="mk-titular">Ele pediu para sair.</p>}{o.rivais>0&&<p className="mk-titular">{o.rivais===1?'Há mais 1 oferta':`Há mais ${o.rivais} ofertas`} por ele.</p>}{o.contraproposta==='aceita'&&<p className="mk-bom">O clube aceitou sua contraproposta. A venda só fecha quando você aceitar.</p>}{Number.isSafeInteger(o.valorOriginal)&&<p className="mk-titular">Oferta original: {dinheiro(o.valorOriginal)}.</p>}
     <div className="mk-acoes mk-duas"><button type="button" className="mk-principal" disabled={!aberta||ocupado} aria-label={`Aceitar oferta do ${o.clube} por ${o.nome}`} onClick={()=>agir('oferta-aceitar',o.id)}>{o.tipo==='emprestimo'?'Emprestar':'Vender por '+dinheiro(o.valor)}</button><button type="button" disabled={!aberta||ocupado} onClick={()=>agir('oferta-recusar',o.id)}>Recusar</button></div>
     {podeSubir&&<fieldset className="mk-contraproposta" disabled={!aberta||ocupado}><legend>Pedir mais</legend><button type="button" aria-label={`Pedir 15% a mais ao ${o.clube}`} onClick={()=>agir('oferta-contra',o.id,1.15)}>+15%<small>{dinheiro(Math.round(o.valor*1.15))}</small></button><button type="button" aria-label={`Pedir 30% a mais ao ${o.clube}`} onClick={()=>agir('oferta-contra',o.id,1.3)}>+30%<small>{dinheiro(Math.round(o.valor*1.3))}</small></button><label>Outro valor (€ mil)<input type="number" step="1" min={o.valor+1} value={pedido} onChange={e=>P(e.target.value)}/></label><button type="button" disabled={!Number.isSafeInteger(n)||n<=o.valor} onClick={()=>agir('oferta-contra',o.id,{valor:n})}>Pedir este valor</button><p>Só dá para pedir uma vez. O clube pode desistir.</p></fieldset>}
    </div></article></Decisao>:<section className="ctm-panel mk-bloco"><h2>Nenhuma oferta em aberto</h2><p>Ponha um jogador à venda em “Meu elenco” para atrair interessados.</p></section>}
  {respondidas.length>0&&<section className="ctm-panel mk-bloco" aria-label="Respostas desta janela"><h3>Já respondidas nesta janela</h3><ul className="mk-emprestimos">{respondidas.map(x=><li key={x.id}><Escudo nome={x.clube} size={28}/><span>{x.nome}<small>{x.clube}</small></span><span>{STATUS[x.status]||x.status}<small>{x.tipo==='emprestimo'?'Empréstimo':dinheiro(x.valor)}{Number.isSafeInteger(x.valorContraproposta)?' · você pediu '+dinheiro(x.valorContraproposta):''}</small></span></li>)}</ul></section>}
 </div>;
}
function Renovacao({j,g,resumo,pode,ocupado,agir,tipo}){
 const [anos,A]=useState(3),[papel,P]=useState(null),[luvasPct,L]=useState(0),[salario,S]=useState(null),p=propostaRenovacaoTecnico(j,anos,{papel,luvasPct,salario}),semLuvas=p.luvas>g.saldo,aumento=p.salario-j.salario,semTeto=aumento>0&&aumento>resumo.espacoSalarial;
 const mudar=(f,v)=>{f(v);S(null);};
 return <article className="mk-carta" aria-label={`Renovação de ${j.nome}`}><FaixaClube clube={g.clube}><span className="mk-ovr">{j.qualidade}</span><div><p>{j.posicao||j.setor} · {j.idade} anos · {prazoContrato(j.contrato)} de contrato</p><h3><LinkEntidade tipo="jogador" id={j.mundoId??j.id} nome={j.nome}/></h3></div></FaixaClube>
  <div className="mk-corpo"><div className="mk-opcoes">
   <fieldset className="mk-anos" disabled={ocupado}><legend>Novo contrato</legend>{[1,2,3,4,5].map(n=><button type="button" key={n} aria-pressed={anos===n} onClick={()=>mudar(A,n)}>{n} {n===1?'ano':'anos'}</button>)}</fieldset>
   <fieldset className="mk-anos" disabled={ocupado}><legend>Papel no time</legend>{[null,...Object.keys(PAPEIS_RENOVACAO_TECNICO)].map(id=><button type="button" key={id||'sem'} aria-pressed={papel===id} onClick={()=>mudar(P,id)}>{PAPEL[id]||'Sem promessa'}</button>)}</fieldset>
   <fieldset className="mk-anos" disabled={ocupado}><legend>Salário menor em troca de luvas</legend>{LUVAS_RENOVACAO_TECNICO.map(n=><button type="button" key={n} aria-pressed={luvasPct===n} onClick={()=>mudar(L,n)}>{n?`−${n}%`:'Não'}</button>)}</fieldset></div>
   <div className="mk-salario" role="group" aria-label="Salário oferecido"><button type="button" aria-label="Diminuir salário" disabled={ocupado} onClick={()=>S(Math.max(1,Math.round(p.salario*.95)))}>−</button><div><small>Salário por mês</small><strong>{dinheiro(p.salario)}</strong><small>Hoje ganha {dinheiro(j.salario)}</small></div><button type="button" aria-label="Aumentar salário" disabled={ocupado} onClick={()=>S(Math.round(p.salario*1.05)+1)}>+</button></div>
   <p className={p.aceita?'mk-bom':'mk-falta'} role="status">{p.aceita?'Ele aceita esta proposta.':`Ele recusa: pede pelo menos ${dinheiro(p.minimo)} por mês.`}</p>
   <dl className="mk-precos"><div><dt>Luvas na assinatura</dt><dd>{dinheiro(p.luvas)}</dd></div><div><dt>Aumento na folha</dt><dd>{dinheiro(aumento)}</dd></div></dl>
   {(semLuvas||semTeto)&&<p className="mk-falta">{semLuvas?`Faltam ${dinheiro(p.luvas-g.saldo)} no caixa para as luvas.`:`O aumento passa ${dinheiro(aumento-resumo.espacoSalarial)} do limite de salários.`}</p>}
   <div className="mk-acoes mk-duas"><button type="button" className="mk-principal" disabled={!pode||ocupado||!p.aceita||semLuvas||semTeto} onClick={()=>agir(tipo,j.id,{anos,papel,luvasPct,salario})}>{ocupado?'Assinando…':'Renovar contrato'}</button></div>
   <p className="mk-rodape">Prometer um papel entra na cobrança de minutos dele.</p></div></article>;
}
function Contratos({g,aberta,intermediaria,ocupado,agir,inicial}){
 const [id,S]=useState(inicial||null),resumo=resumoGestaoTecnico(g),renovado=j=>g.movimentos.some(m=>m.tipo==='renovacao'&&m.jogador===j.id&&m.ano===g.ano);
 const lista=g.elenco.filter(j=>!j.emprestimo&&j.contrato<=2&&!renovado(j)).sort((a,b)=>a.contrato-b.contrato||b.qualidade-a.qualidade),j=lista.find(x=>chave(x)===id)||lista[0];
 if(!j)return <section className="ctm-panel mk-bloco"><h2>Contratos em dia</h2><p>Nenhum contrato chega ao fim nos próximos dois anos.</p></section>;
 return <div role="region" aria-label="Contratos a renovar"><Decisao rotulo="Contratos perto do fim" atual={chave(j)} onEscolher={S} itens={lista.map(x=>({id:chave(x),marca:x.posicao||x.setor,nome:x.nome,detalhe:x.contrato<=1?'Acaba este ano':'Acaba no próximo ano',numero:x.qualidade}))}><Renovacao key={chave(j)} j={j} g={g} resumo={resumo} pode={aberta||intermediaria} tipo={intermediaria?'renovacao-intermediaria':'renovacao'} ocupado={ocupado} agir={agir}/></Decisao></div>;
}
function Dispensas({c,onNegociar}){
 const [alvo,A]=useState(''),[ocupado,O]=useState(false),[mensagem,M]=useState(''),[inicial,CI]=useState(null),g=c.tecnico.gestao,q=useMemo(()=>alvo?consultarDispensaHistoria(c,alvo):null,[c,alvo]);
 const dispensar=async()=>{if(ocupado||q?.status!=='negociavel')return;O(true);M('');try{const r=await onNegociar('dispensa-historia',alvo,{cotacao:inicial});M(r?.texto||'Operação não confirmada.');if(r&&!r.erro)A('');}catch(e){M(e.message);}finally{O(false);}};
 return <section className="ctm-panel mk-bloco" aria-label="Dispensa de atletas"><h2>Rescindir contrato</h2><p>O clube paga todos os salários que faltam e o jogador sai de graça. Não dá para desfazer.</p>
  <label>Atleta<select value={alvo} disabled={ocupado} onChange={e=>{A(e.target.value);CI(e.target.value?consultarDispensaHistoria(c,e.target.value):null);M('');}}><option value="">Selecione</option>{g.elenco.filter(j=>!j.emprestimo).map(j=><option key={chave(j)} value={j.mundoId??j.id}>{j.nome} · {j.posicao||j.setor}</option>)}</select></label>
  {q&&<div className="mk-rescisao"><p>{q.motivo}</p>{Number.isFinite(q.custo)&&<dl className="mk-precos"><div><dt>Você paga agora</dt><dd>{dinheiro(q.custo)}</dd></div><div><dt>Alívio na folha por mês</dt><dd>{dinheiro(q.salario)}</dd></div></dl>}{q.status==='negociavel'&&<button type="button" className="mk-perigo" disabled={ocupado||!onNegociar} onClick={dispensar}>{ocupado?'Salvando…':'Confirmar rescisão e liberar atleta'}</button>}</div>}
  {mensagem&&<p role="status" className="mk-aviso">{mensagem}</p>}</section>;
}
export default function VendasHistoria({c,janela,onNegociar,renovar}){
 const t=c.tecnico,g=t.gestao,pedidos=pedidosSaidaHistoria(t),ofertas=ofertasPendentesTecnico(g).length,vencem=g.elenco.filter(j=>!j.emprestimo&&j.contrato<=1).length;
 const [aba,A]=useState(renovar||!ofertas?'contratos':'ofertas'),[ocupado,O]=useState(false),[aviso,M]=useState(null),aberta=janela.aberta;
 const agir=async(tipo,id,extra)=>{if(ocupado||!onNegociar)return;O(true);M(null);try{const r=await onNegociar(tipo,id,extra);if(r?.texto)M(r);}catch(e){M({erro:true,texto:e.message});}finally{O(false);}};
 return <div className="mk-vendas"><nav className="mk-segmentos" aria-label="Vender e renovar">{[['ofertas','Ofertas',ofertas],['contratos','Renovar',vencem],['elenco','Meu elenco'],['rescisao','Rescindir']].map(([id,nome,n])=><button type="button" key={id} aria-pressed={aba===id} onClick={()=>{A(id);M(null);}}>{nome}{n>0&&<b>{n}</b>}</button>)}</nav>
  {!aberta&&<p className="mk-aviso">{janela.motivo}</p>}
  {aviso&&<p className={aviso.erro?'mk-aviso mk-erro':'mk-aviso'} role={aviso.erro?'alert':'status'}>{aviso.texto}</p>}
  {pedidos.length>0&&aba==='ofertas'&&<section className="ctm-panel mk-bloco" aria-label="Pedidos de saída"><h3>Pediram para sair</h3><p>Jogaram menos do que esperavam. Podem atrair mais ofertas na próxima janela; nenhuma venda é automática.</p><ul className="mk-emprestimos">{pedidos.map(p=><li key={p.id}><b>{p.posicao}</b><span>{p.nome}<small>{p.anoOrigem}</small></span><span>{Math.round(p.proporcao*100)}% dos minutos<small>Esperava {Math.round(p.meta*100)}%</small></span></li>)}</ul></section>}
  {aba==='ofertas'&&<Ofertas g={g} aberta={aberta} ocupado={ocupado} agir={agir}/>}
  {aba==='contratos'&&<Contratos inicial={renovar?.id} g={g} aberta={aberta} intermediaria={!!janela.janelaIntermediariaHabilitada} ocupado={ocupado} agir={agir}/>}
  {aba==='elenco'&&<GestaoElenco c={c} onNegociar={onNegociar} integrada soElenco/>}
  {aba==='rescisao'&&<Dispensas c={c} onNegociar={onNegociar}/>}</div>;
}
