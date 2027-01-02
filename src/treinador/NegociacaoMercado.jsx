import React,{useMemo,useState} from 'react';
import {cenarioLocalDiamond} from '../comum/diamond/registroCenariosDiamond.js';
import {diamondPreviewAtivo} from '../comum/diamond/visualDiamond.js';
import {consultarCompraScoutingHistoria,consultarEmprestimoScoutingHistoria} from './mercadoTecnico.js';
import {avaliarContratoScoutingHistoria} from './contratoScoutingHistoria.js';
import {diagnosticoDiretoriaF9} from './diagnosticoDiretoriaF9.js';
import {projetarReservaContratacaoF9} from './reservaContratacaoF9.js';
import {dividirSalarioEmprestimo} from './emprestimoHistoria.js';
import {NOMES_POSICOES} from './mercadoPesquisa.js';
import {Escudo} from './uiTreinador.jsx';
import {Bandeira,FaixaClube,dinheiro,faixaOvr} from './uiMercado.jsx';
const cenario=cenarioLocalDiamond('r06-negociacao-contratual',null);
const inteiro=(n,min)=>Number.isSafeInteger(n)&&n>=min;
const INTERESSE={favoravel:['Quer jogar aqui','bom'],moderado:['Está em dúvida','medio'],baixo:['Pouco interessado','ruim']};

function Barra({rotulo,antes,depois,nota}){
 const p=antes>0?Math.max(0,Math.min(100,depois/antes*100)):0;
 return <div className="mk-impacto" data-negativo={depois<0||undefined}><p><span>{rotulo}</span><b>{dinheiro(depois)}</b></p><i style={{'--w':p+'%'}}/><small>{nota||`Hoje: ${dinheiro(antes)}`}</small></div>;
}
function Campo({rotulo,valor,onMudar,min,max,disabled,dica}){
 return <label className="mk-campo-valor">{rotulo}<input type="number" min={min} max={max} step="1" value={valor} disabled={disabled} onChange={e=>onMudar(e.target.value)}/>{dica&&<small>{dica}</small>}</label>;
}
/** Mesa de negociação: a proposta de um lado, o efeito no caixa do outro. */
export default function NegociacaoMercado({c,atleta,tipo,onNegociar,onVoltar,onFechado}){
 const consultar=()=>tipo==='emprestimo'?consultarEmprestimoScoutingHistoria(c,atleta.id):consultarCompraScoutingHistoria(c,atleta.id);
 const [inicial]=useState(consultar),cotacao=useMemo(consultar,[c,atleta.id,tipo]);
 const [oferta,OF]=useState(()=>inicial.pedido==null?'':String(Math.min(inicial.pedido,inicial.saldo))),[salario,SL]=useState(()=>inicial.salario==null?'':String(inicial.salario)),[anos,AN]=useState(3),[luvas,LV]=useState('0');
 const [percentual,PC]=useState(()=>inicial.espacoSalarial<inicial.salario?50:100),[opcaoCompra,OC]=useState(false),[ocupado,O]=useState(false),[mensagem,M]=useState('');
 const compra=tipo!=='emprestimo',pronta=cotacao.status==='negociavel',termos={valor:Number(oferta),salario:Number(salario),anos,luvas:Number(luvas),percentual,opcaoCompra};
 const avaliacao=compra?avaliarContratoScoutingHistoria(cotacao,termos):null,agora=termos.valor+termos.luvas,total=agora+12*anos*termos.salario;
 const diagnostico=useMemo(()=>diagnosticoDiretoriaF9(c),[c]),reserva=pronta&&compra?projetarReservaContratacaoF9(diagnostico,cotacao,termos):null;
 const parcela=!compra&&pronta?dividirSalarioEmprestimo(cotacao.salario,percentual):null;
 const mudar=f=>v=>{f(v);M('');};
 const enviar=async()=>{if(ocupado||!pronta)return;O(true);M('');try{const r=await onNegociar(compra?'compra-scouting':'emprestimo-scouting',atleta.id,{cotacao:inicial,...termos});if(r&&!r.erro)onFechado(r.texto);else M(r?.texto||'Resultado indisponível.');}catch(e){M(e.message||'Não foi possível confirmar a operação.');}finally{O(false);}};
 const valida=inteiro(termos.valor,cotacao.agenteLivre?0:1)&&(cotacao.agenteLivre?termos.valor===0:termos.valor<=cotacao.saldo)&&inteiro(termos.salario,1)&&inteiro(termos.luvas,0);
 const interesse=INTERESSE[cotacao.interesse]||INTERESSE.moderado;
 return <section className="mk-negociacao" aria-label="Negociação de contratação">
  <FaixaClube clube={atleta.clube}>{atleta.clube&&<Escudo nome={atleta.clube} size={76}/>}<div><h2>{atleta.nome}</h2><p><Bandeira nac={atleta.nac}/><span>{NOMES_POSICOES[atleta.posicao]||atleta.posicao} · {atleta.idade} anos</span><span>{atleta.clube||'Sem clube'} · OVR {faixaOvr(atleta)}</span></p></div><button type="button" className="mk-fechar mk-voltar" aria-label="Fechar negociação" disabled={ocupado} onClick={onVoltar}>‹ Voltar</button></FaixaClube>
  {!pronta?<div className="mk-bloqueada"><h3>Não dá para negociar agora</h3><p>{cotacao.motivo}</p><button type="button" onClick={onVoltar}>Voltar à pesquisa</button></div>:<div className="mk-mesa">
   <div className="mk-proposta">
    <div className="mk-pedidos">{compra?<><div><small>{cotacao.agenteLivre?'Clube':'O clube aceita a partir de'}</small><strong>{cotacao.agenteLivre?'Sem taxa':dinheiro(cotacao.piso)}</strong></div><div><small>O agente pede por mês</small><strong>{dinheiro(cotacao.salarioExigido??cotacao.salario)}</strong></div><div data-tom={interesse[1]}><small>Interesse do jogador</small><strong>{interesse[0]}</strong></div></>:<><div><small>Dono do contrato</small><strong>{cotacao.origem}</strong></div><div><small>Salário por mês</small><strong>{dinheiro(cotacao.salario)}</strong></div><div><small>Volta</small><strong>No fim da temporada</strong></div></>}</div>
    {compra&&!cotacao.agenteLivre&&cotacao.piso>cotacao.saldo&&<p className="mk-falta">Faltam {dinheiro(cotacao.piso-cotacao.saldo)} para chegar ao mínimo do clube.</p>}
    {compra&&(cotacao.salarioExigido??cotacao.salario)>cotacao.espacoSalarial&&<p className="mk-falta">O pedido do agente passa {dinheiro((cotacao.salarioExigido??cotacao.salario)-cotacao.espacoSalarial)} do seu limite mensal.</p>}
    {compra?<><h3>Sua proposta</h3><div className="mk-campos">
     {!cotacao.agenteLivre&&<Campo rotulo="Proposta de transferência (€ mil)" dica={`Pedido do clube: ${dinheiro(cotacao.pedido)}`} min="1" max={cotacao.saldo} valor={oferta} disabled={ocupado} onMudar={mudar(OF)}/>}
     <Campo rotulo="Salário mensal (€ mil)" dica={`Referência: ${dinheiro(cotacao.salario)}`} min="1" valor={salario} disabled={ocupado} onMudar={mudar(SL)}/>
     <Campo rotulo="Luvas (€ mil)" dica="Pagas na assinatura" min="0" valor={luvas} disabled={ocupado} onMudar={mudar(LV)}/></div>
     <fieldset className="mk-anos" disabled={ocupado}><legend>Duração do contrato</legend>{[1,2,3,4,5].map(n=><button type="button" key={n} aria-pressed={anos===n} onClick={()=>{AN(n);M('');}}>{n} {n===1?'ano':'anos'}</button>)}</fieldset></>:<>
     <fieldset className="mk-anos" disabled={ocupado}><legend>Quanto do salário você paga</legend>{[50,100].map(n=><button type="button" key={n} aria-pressed={percentual===n} onClick={()=>PC(n)}>{n}%</button>)}</fieldset>
     <label className="mk-caixa"><input type="checkbox" checked={opcaoCompra} disabled={ocupado} onChange={e=>OC(e.target.checked)}/>Incluir opção de compra por {dinheiro(cotacao.valorOpcao)}</label></>}
    {mensagem&&<div className="mk-resposta" role="status"><small>Resposta</small><p>{mensagem}</p>
     {avaliacao?.status==='vendedor'&&avaliacao.contraproposta&&<button type="button" disabled={ocupado||avaliacao.contraproposta.valor>cotacao.saldo} onClick={()=>OF(String(avaliacao.contraproposta.valor))}>Ajustar proposta à exigência do clube</button>}
     {avaliacao?.status==='agente'&&<button type="button" disabled={ocupado} onClick={()=>SL(String(avaliacao.contraproposta.salario))}>Ajustar salário à exigência do agente</button>}</div>}
    <button type="button" className="mk-principal mk-enviar" disabled={ocupado||(compra?!valida:parcela.cessionario>cotacao.espacoSalarial)} onClick={enviar}>{ocupado?'Enviando…':compra?'Enviar proposta':'Confirmar empréstimo'}</button>
    <p className="mk-rodape">{compra?'Se o clube e o agente aceitarem, a contratação é fechada na hora.':'Sem taxa de empréstimo.'}</p>
   </div>
   <aside className="mk-caixa-lado" aria-label="Impacto no caixa">
    {diamondPreviewAtivo()&&cenario&&<picture className="dx-negociacao-cenario"><source media="(max-width:650px)" srcSet={cenario.mobile}/><img src={cenario.desktop} alt="" loading="lazy" decoding="async"/></picture>}
    <h3>Se ele assinar</h3>
    {compra?<><Barra rotulo="Dinheiro para contratar" antes={cotacao.saldo} depois={cotacao.saldo-agora}/><Barra rotulo="Salário livre por mês" antes={cotacao.espacoSalarial} depois={cotacao.espacoSalarial-termos.salario}/>
     <dl><div><dt>Você paga agora</dt><dd>{dinheiro(agora)}</dd></div><div><dt>Custo total em {anos} {anos===1?'ano':'anos'}</dt><dd>{dinheiro(total)}</dd></div>{reserva&&<div><dt>Caixa daqui a 12 meses</dt><dd>{dinheiro(reserva.depois.saldoFinal)}</dd></div>}</dl>
     {reserva&&<p className="mk-aviso-caixa" data-alerta={reserva.depois.primeiroNegativo!==null||reserva.abaixoReserva||undefined}>{reserva.depois.primeiroNegativo!==null?'O caixa fica negativo '+(reserva.depois.primeiroNegativo===0?'já na assinatura.':`no mês ${reserva.depois.primeiroNegativo}.`):reserva.abaixoReserva?`Fica abaixo da reserva indicada de ${dinheiro(reserva.reservaIndicativa)}.`:`Mantém a reserva indicada de ${dinheiro(reserva.reservaIndicativa)}.`}</p>}
     <p className="mk-rodape">{reserva?'Estimativa pelo último balanço, sem contar vendas ou prêmios futuros.':'Sem balanço suficiente para estimar os próximos 12 meses.'}</p></>:<><Barra rotulo="Salário livre por mês" antes={cotacao.espacoSalarial} depois={cotacao.espacoSalarial-parcela.cessionario}/><dl><div><dt>Você paga por mês</dt><dd>{dinheiro(parcela.cessionario)}</dd></div><div><dt>{cotacao.origem} paga por mês</dt><dd>{dinheiro(parcela.proprietario)}</dd></div><div><dt>Contrato com o dono</dt><dd>{cotacao.contrato} {cotacao.contrato===1?'ano':'anos'}</dd></div></dl></>}
   </aside></div>}
 </section>;
}
