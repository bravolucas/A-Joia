// F10.1a — Escritório: caixa de mensagens derivada de estados já registrados.
// Somente leitura. Não cria fila própria nem ações novas: cada mensagem aponta
// para a área que já executa a decisão; as ofertas reutilizam as ações do mercado.
import {pendenciasPortalF10} from './portalCarreiraF10.js';
import {historicoMandatosF7,AREAS_MANDATO_F7} from './historicoMandatosF7.js';
import {disponibilidadeDisciplinaHistoria,regraDisciplinaHistoria} from './disciplinaEntrePartidasHistoria.js';
import {delegacaoRenovacaoBaseHistoria} from './delegacaoHistoria.js';
import {formatarVerbaRapida} from './pretemporadaRapida.js';
import {janelaRecrutamentoHistoria,janelaIntermediariaAtivaHistoria} from './janelaRecrutamentoHistoria.js';
import {estadoScoutingHistoria} from './scoutingHistoria.js';
import {estadoConvivenciaHistoria,avaliarExpectativaHistoria,PAPEIS_CONVIVENCIA} from './convivenciaHistoria.js';
import {proximoCompromissoTecnico} from './tecnico.js';
import {disponibilidadeFisicaHistoria,cargaDaPartidaHistoria} from './condicaoFisicaHistoria.js';
import {indisponibilidadeMedicaHistoria} from './departamentoMedicoHistoria.js';
import {relogioOfertasF8,rotuloPrazoOfertaF8,rotuloPrazoRelativoF8,PRAZO_OFERTA_F8,ofertasRespondiveisF8,intermediariasAguardandoF8,diaFiscalAtualF8} from './janelaOfertasF8.js';

export const REMETENTES_ESCRITORIO_F10={
 diretoria:'Diretoria',medico:'Departamento médico',financeiro:'Departamento financeiro',juridico:'Departamento jurídico',auxiliar:'Auxiliar técnico',
 preparador:'Preparador físico',olheiro:'Olheiro',mercado:'Mercado de transferências',vestiario:'Vestiário',imprensa:'Assessoria de imprensa',agenda:'Secretaria do clube',
};
// Pendências do portal que exigem decisão antes de avançar (as mesmas que o fluxo atual já interrompe).
const OBRIGATORIAS=new Set(['projeto','retomar']);
const REMETENTE_PENDENCIA={projeto:'diretoria',retomar:'agenda',pretemporada:'diretoria',jogo:'agenda',copas:'agenda',ofertas:'mercado',contratos:'juridico',
 vestiario:'vestiario',aposentadorias:'vestiario',financas:'financeiro',diretoria:'diretoria',
 'elenco-projetado':'juridico'}; // 'elenco-projetado' vem do alerta de vencimentos F8 (PR #310)
const historia=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2;
const nomeAtleta=(t,id)=>(t.gestao?.elenco||[]).find(j=>String(j.mundoId??j.id)===String(id)||String(j.id)===String(id))?.nome||null;

export function mensagensEscritorioF10(c={}){
 const t=c?.tecnico;
 if(!historia(t)||t.aposentado)return [];
 const msgs=[];
 const g=t.gestao||{},pendentes=(g.ofertas&&g.ofertas.ano===g.ano?g.ofertas.itens||[]:[]).filter(o=>o.status==='pendente');
 // Só a pré-temporada aceita resposta (validarJanela); fora dela as ofertas não têm mais ação e caducam na virada do ano.
 const janelaAberta=!!janelaRecrutamentoHistoria(t)?.aberta,ofertas=ofertasRespondiveisF8(t),relogio=relogioOfertasF8(t);
 // F8: propostas da janela intermediária em aberto são respondíveis; as demais pendentes já perderam a janela.
 const aguardando=intermediariasAguardandoF8(t).filter(o=>!ofertas.includes(o));
 const semJanela=pendentes.filter(o=>!ofertas.includes(o)&&!aguardando.includes(o));
 const prazoDe=o=>relogio?rotuloPrazoOfertaF8(o,relogio.dia):o.janela==='intermediaria'?rotuloPrazoRelativoF8(o,diaFiscalAtualF8(t)):null;
 // Vestiário: cada atleta insatisfeito ou que pediu saída fala por si.
 const conv=t.tipoEquipe!=='selecao'?estadoConvivenciaHistoria(t):null;
 const vest=(conv?.acordos||[]).map(a=>({a,v:avaliarExpectativaHistoria(a)})).filter(x=>x.v.status==='pedido_transferencia'||x.v.status==='insatisfeito');
 for(const p of pendenciasPortalF10(t,c)){
  if(p.id==='ofertas'&&pendentes.length)continue; // detalhadas abaixo, uma por proposta, ou resumidas como expiradas
  if(p.id==='vestiario'&&vest.length)continue; // detalhado por atleta abaixo
  const r=REMETENTE_PENDENCIA[p.id]||'agenda';
  let titulo=p.titulo,renovaveis=null;
  if(p.id==='contratos'){ // o jurídico nomeia quem está no último ano
   const lista=(g.elenco||[]).filter(j=>!j.aposentado&&!j.emprestimo&&Number.isInteger(j.contrato)&&j.contrato<=1&&j.nome).sort((a,b)=>(b.qualidade??0)-(a.qualidade??0));
   const nomes=lista.map(j=>j.nome);
   if(nomes.length){titulo=`Contrato no último ano: ${nomes.slice(0,3).join(', ')}${nomes.length>3?` e mais ${nomes.length-3}`:''}`;renovaveis=lista.slice(0,3).map(j=>({id:String(j.mundoId??j.id),nome:j.nome}));}
  }
  msgs.push({id:'pendencia:'+p.id,remetente:r,cargo:REMETENTES_ESCRITORIO_F10[r],categoria:'pendencia',titulo,...(renovaveis?{renovaveis}:{}),area:p.area,obrigatoria:OBRIGATORIAS.has(p.id),prioridade:p.prioridade,ano:t.ano});
 }
 for(const {a,v} of vest){
  const nome=nomeAtleta(t,a.id)||'Atleta',pct=Number.isFinite(v.proporcao)?Math.round(v.proporcao*100):null,papel=PAPEIS_CONVIVENCIA[a.papel]?.nome?.toLowerCase()||a.papel;
  msgs.push({id:`vestiario:${a.id}:${v.status}`,remetente:'vestiario',cargo:nome,categoria:'vestiario',
   titulo:v.status==='pedido_transferencia'?`${nome} pede para sair: jogou ${pct??'—'}% dos minutos prometidos como ${papel}`:`${nome} está insatisfeito com a minutagem (${pct??'—'}% como ${papel})`,
   area:'elenco',obrigatoria:false,prioridade:v.status==='pedido_transferencia'?2:3,ano:t.ano,atletaId:a.id});
 }
 // Secretaria: prazos da janela de transferências (regra do jogo, não regulamento real).
 const janela=janelaRecrutamentoHistoria(t);
 if(janelaAberta)msgs.push({id:`janela:pretemporada:${t.ano}`,remetente:'agenda',cargo:REMETENTES_ESCRITORIO_F10.agenda,categoria:'prazo',
  titulo:relogio?`Janela de transferências · dia ${relogio.dia} de ${relogio.fim}: propostas chegam ao longo da janela e valem por até ${PRAZO_OFERTA_F8} dias`:'Janela de transferências aberta: compras, vendas e renovações fecham quando a temporada começar',area:'transferencias',obrigatoria:false,prioridade:3,ano:t.ano});
 else if(janela&&janelaIntermediariaAtivaHistoria(t))msgs.push({id:`janela:intermediaria:${t.ano}`,remetente:'agenda',cargo:REMETENTES_ESCRITORIO_F10.agenda,categoria:'prazo',
  titulo:ofertas.length?`Janela intermediária aberta: ${ofertas.length} proposta${ofertas.length>1?'s valem':' vale'} até o calendário ser retomado`:'Janela intermediária aberta: operações limitadas até o calendário ser retomado',area:'transferencias',obrigatoria:false,prioridade:3,ano:t.ano});
 if(!janelaAberta&&semJanela.length&&t.tipoEquipe!=='selecao')msgs.push({id:`ofertas-expiradas:${g.ano}`,remetente:'mercado',cargo:REMETENTES_ESCRITORIO_F10.mercado,categoria:'oferta',
  titulo:semJanela.length>1?`${semJanela.length} ofertas ficaram sem resposta e não podem mais ser aceitas: a janela fechou`:'1 oferta ficou sem resposta e não pode mais ser aceita: a janela fechou',area:'transferencias',obrigatoria:false,prioridade:5,ano:t.ano});
 // Outros clubes: cada proposta pendente vira uma mensagem do clube interessado.
 for(const o of ofertas)msgs.push({id:'oferta:'+o.id,remetente:'mercado',cargo:o.clube||REMETENTES_ESCRITORIO_F10.mercado,categoria:'oferta',
  titulo:(o.tipo==='emprestimo'?`${o.clube} pede ${o.nome} emprestado (paga ${o.salarioPago??100}% do salário)`:`${o.clube} oferece ${Number.isFinite(o.valor)?formatarVerbaRapida(o.valor):'—'} por ${o.nome}${o.motivo==='pedido-saida'?' (atleta pediu para sair)':''}`)+(prazoDe(o)?` · ${prazoDe(o)}`:''),
  area:'transferencias',obrigatoria:false,prioridade:3,ano:t.ano,atletaId:o.mundoId,ofertaId:o.id,contraproposta:o.tipo==='definitiva'&&!o.contraproposta});
 // F8: entre as paradas da janela intermediária, a proposta aguarda; o calendário para de novo antes do prazo.
 for(const o of aguardando)msgs.push({id:'oferta-aguardando:'+o.id,remetente:'mercado',cargo:o.clube||REMETENTES_ESCRITORIO_F10.mercado,categoria:'oferta',
  titulo:`${o.clube} aguarda resposta por ${o.nome}${prazoDe(o)?` (${prazoDe(o)})`:''}: o calendário para na janela antes do prazo`,area:'transferencias',obrigatoria:false,prioridade:4,ano:t.ano,atletaId:o.mundoId});
 // F8: propostas que venceram no prazo de 7 dias dentro da janela.
 for(const o of (g.ofertas?.ano===g.ano?g.ofertas.itens||[]:[]).filter(x=>x.status==='expirada'&&(relogio||x.janela==='intermediaria')))msgs.push({id:'oferta-expirada:'+o.id,remetente:'mercado',cargo:o.clube||REMETENTES_ESCRITORIO_F10.mercado,categoria:'oferta',
  titulo:`A proposta do ${o.clube} por ${o.nome} expirou sem resposta${o.motivo==='pedido-saida'?`: ${o.nome} ficou frustrado`:''}`,area:'transferencias',obrigatoria:false,prioridade:o.motivo==='pedido-saida'?3:5,ano:t.ano,atletaId:o.mundoId});
 // Jurídico: suspensões a cumprir nos próximos jogos da liga e atletas a um cartão da suspensão.
 if(t.tipoEquipe!=='selecao'){
  const regra=regraDisciplinaHistoria(t.liga,'liga'),saldo=disponibilidadeDisciplinaHistoria(t);
  for(const [id,s] of saldo){
   if(s.suspensao>0)msgs.push({id:'suspensao:'+id,remetente:'juridico',cargo:REMETENTES_ESCRITORIO_F10.juridico,categoria:'disciplina',
    titulo:`${nomeAtleta(t,id)||'Atleta'} cumpre suspensão de ${s.suspensao} jogo${s.suspensao>1?'s':''} na liga`,area:'elenco',obrigatoria:false,prioridade:2,ano:t.ano});
   else if(s.amarelos===regra.limiar-1)msgs.push({id:'pendurado:'+id,remetente:'juridico',cargo:REMETENTES_ESCRITORIO_F10.juridico,categoria:'disciplina',
    titulo:`${nomeAtleta(t,id)||'Atleta'} está pendurado (${s.amarelos} amarelos)`,area:'elenco',obrigatoria:false,prioridade:4,ano:t.ano});
  }
 }
 // Departamento médico: afastamentos vigentes no último dia confirmado (sem projetar datas).
 const med=t.medicoHistoria;
 if(Number.isFinite(med?.dia))for(const e of med.ativos||[]){
  if(e.clube!==t.clube||!(e.inicio<=med.dia&&e.retorno>med.dia))continue;
  const dias=e.retorno-med.dia;
  msgs.push({id:`lesao:${e.id}:${e.partidaId}`,remetente:'medico',cargo:REMETENTES_ESCRITORIO_F10.medico,categoria:'medico',
   titulo:`${nomeAtleta(t,e.id)||e.nome||'Atleta'}: lesão ${e.gravidade||''}`.trim()+` · cerca de ${dias} dia${dias>1?'s':''} fora`,area:'elenco',obrigatoria:false,prioridade:2,ano:t.ano,atletaId:e.id});
 }
 // Liberados há menos de 7 dias: mesma janela de reabilitação usada no treino e na escalação.
 if(Number.isFinite(med?.dia))for(const e of med.ativos||[]){
  if(e.clube!==t.clube||!(e.retorno<=med.dia&&med.dia<e.retorno+7))continue;
  msgs.push({id:`retorno:${e.id}:${e.partidaId}`,remetente:'medico',cargo:REMETENTES_ESCRITORIO_F10.medico,categoria:'medico',
   titulo:`${nomeAtleta(t,e.id)||e.nome||'Atleta'} foi liberado e ainda recupera o ritmo de jogo`,area:'elenco',obrigatoria:false,prioridade:4,ano:t.ano,atletaId:e.id});
 }
 // F5.3 · Preparador: quem chega cansado ao próximo jogo (fadiga dos jogos recentes, sem projetar lesão).
 const alerta=alertaCondicaoF5(t);
 if(alerta)msgs.push({id:`condicao:${t.ano}:${alerta.chave}`,remetente:'preparador',cargo:REMETENTES_ESCRITORIO_F10.preparador,categoria:'medico',
  titulo:`${alerta.atletas.length} atleta${alerta.atletas.length>1?'s chegam':' chega'} ao próximo jogo com condição abaixo de ${LIMITE_CONDICAO_F5}%: ${alerta.atletas.slice(0,3).map(a=>`${a.nome} (${a.condicao}%)`).join(', ')}${alerta.atletas.length>3?` e mais ${alerta.atletas.length-3}`:''}. Considere o rodízio`,
  area:'elenco',obrigatoria:false,prioridade:3,ano:t.ano});
 // F5.3 · Relatório semanal do preparador: só em semana congestionada (2+ jogos em 7 dias).
 const semana=sobrecargaSemanalF5(t);
 if(semana?.atletas.length)msgs.push({id:`sobrecarga:${t.ano}:${semana.chave}`,remetente:'preparador',cargo:REMETENTES_ESCRITORIO_F10.preparador,categoria:'medico',
  titulo:`Semana com ${semana.jogos} jogos: ${semana.atletas.length?`${semana.atletas.slice(0,3).map(a=>`${a.nome} (${a.minutos} min)`).join(', ')}${semana.atletas.length>3?` e mais ${semana.atletas.length-3}`:''} acumula${semana.atletas.length>1?'m':''} ${LIMITE_SOBRECARGA_F5}+ minutos`:'nenhum atleta passou do limite de minutos'}`,
  area:'elenco',obrigatoria:false,prioridade:3,ano:t.ano});
 // F5.3 · Ritmo de jogo: quem jogava com regularidade e ficou 4 jogos sem minutos, sem lesão nem suspensão.
 const ritmo=ritmoJogoF5(t);
 if(ritmo)msgs.push({id:`ritmo:${t.ano}:${ritmo.chave}`,remetente:'preparador',cargo:REMETENTES_ESCRITORIO_F10.preparador,categoria:'medico',
  titulo:`${ritmo.atletas.slice(0,3).map(a=>a.nome).join(', ')}${ritmo.atletas.length>3?` e mais ${ritmo.atletas.length-3}`:''} ${ritmo.atletas.length>1?'estão':'está'} há ${JOGOS_RITMO_F5} jogos sem atuar e ${ritmo.atletas.length>1?'perdem':'perde'} ritmo de jogo`,
  area:'elenco',obrigatoria:false,prioridade:4,ano:t.ano});
 // Comissão: mudanças de mandato e o que o profissional delegado fez.
 const totalMandatos=Array.isArray(t.historicoMandatosF7)?t.historicoMandatosF7.length:0;
 for(const [i,h] of historicoMandatosF7(t,{limite:8}).entries()){
  if(h.ano!==t.ano)continue;
  const r=h.cargo==='Preparador'?'preparador':h.cargo==='Olheiro'?'olheiro':'auxiliar';
  const acao=h.acao==='delegado'?'assumiu':h.acao==='revogado'?'devolveu a você':'teve ajustado o mandato de';
  msgs.push({id:`mandato:${totalMandatos-1-i}`,remetente:r,cargo:REMETENTES_ESCRITORIO_F10[r],categoria:'comissao',
   titulo:`${h.responsavel} ${acao} ${AREAS_MANDATO_F7[h.area]?.titulo?.toLowerCase()||h.area}${Number.isInteger(h.limite)?` (limite ${h.limite})`:''}`,area:'comissao',obrigatoria:false,prioridade:5,ano:h.ano});
 }
 // Olheiro: missões de observação concluídas nesta temporada (relatórios prontos no scouting).
 for(const m of (t.tipoEquipe!=='selecao'?estadoScoutingHistoria(c)?.missoesF7:null)||[]){
  const cr=m.criterios||{},delegada=m.responsavel&&m.responsavel!=='treinador';
  const alvo=[cr.posicao||'todas as posições',Number.isInteger(cr.idadeMax)?`até ${cr.idadeMax} anos`:null,cr.liga||null].filter(Boolean).join(', ');
  msgs.push({id:'missao:'+m.chave,remetente:'olheiro',cargo:delegada?`${m.responsavel} · ${REMETENTES_ESCRITORIO_F10.olheiro}`:REMETENTES_ESCRITORIO_F10.olheiro,categoria:'comissao',
   titulo:`${m.ids.length} relatório${m.ids.length>1?'s':''} de observação pronto${m.ids.length>1?'s':''} (${alvo})`,area:'transferencias',obrigatoria:false,prioridade:4,ano:m.ano});
 }
 const base=delegacaoRenovacaoBaseHistoria(t);
 if(base?.renovados?.length)msgs.push({id:`renovacoes-base:${t.ano}`,remetente:'auxiliar',cargo:REMETENTES_ESCRITORIO_F10.auxiliar,categoria:'comissao',
  titulo:`Renovei ${base.renovados.length} contrato${base.renovados.length>1?'s':''} da base: ${base.renovados.map(r=>r.nome).join(', ')}`,area:'elenco',obrigatoria:false,prioridade:4,ano:t.ano});
 const imp=t.imprensaHistoria;
 if(imp?.clube===t.clube&&imp.ano===t.ano)for(const r of (imp.respostas||[]).filter(r=>r.por==='auxiliar').slice(-3))
  msgs.push({id:`imprensa:${r.partidaId??r.chave??r.tema}:${r.opcao}`,remetente:'imprensa',cargo:REMETENTES_ESCRITORIO_F10.imprensa,categoria:'imprensa',
   titulo:`${r.responsavel||'Auxiliar'} respondeu à coletiva (${r.tema||'pós-jogo'}): ${r.opcao}`,area:'imprensa',obrigatoria:false,prioridade:5,ano:t.ano});
 const vistos=new Set();
 return msgs.filter(m=>!vistos.has(m.id)&&vistos.add(m.id))
  .sort((a,b)=>Number(b.obrigatoria)-Number(a.obrigatoria)||a.prioridade-b.prioridade||a.id.localeCompare(b.id));
}
const normalizar=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function filtrarEscritorioF10(msgs,{categoria=null,remetente=null,naoLidas=false,lidas=null,busca=''}={}){
 const termo=normalizar(busca).trim();
 return msgs.filter(m=>(!categoria||m.categoria===categoria)&&(!remetente||m.remetente===remetente)&&(!naoLidas||!lidas?.has(m.id))
  &&(!termo||normalizar(`${m.titulo} ${m.cargo||''}`).includes(termo)));
}
// Lidas e arquivo ficam no navegador, como os sorteios vistos: nada novo no save
// e nenhuma gravação extra do save a cada clique. Um registro por carreira (c.codigo),
// com as últimas temporadas; limites fixos para não crescer sem fim.
export const LIMITE_LIDAS_ESCRITORIO_F10=200,LIMITE_ARQUIVO_ESCRITORIO_F10=60,TEMPORADAS_ARQUIVO_ESCRITORIO_F10=4;
const temporadaF10=t=>`${t?.clube??'-'}|${t?.ano??'-'}`;
export function chaveEscritorioF10(c={}){return `ajoia:escritorio:v2:${c?.codigo??c?.tecnico?.nome??'carreira'}`;}
function lerEstado(c,armazem){
 try{const v=JSON.parse(armazem?.getItem(chaveEscritorioF10(c))||'null');
  return v&&v.versao===2&&v.temporadas&&typeof v.temporadas==='object'?v:{versao:2,temporadas:{}};}catch{return {versao:2,temporadas:{}};}
}
function gravarEstado(c,estado,armazem){
 const ordem=Object.entries(estado.temporadas).sort((a,b)=>(a[1].ano??0)-(b[1].ano??0)).slice(-TEMPORADAS_ARQUIVO_ESCRITORIO_F10);
 const final={versao:2,temporadas:Object.fromEntries(ordem)};
 try{armazem?.setItem(chaveEscritorioF10(c),JSON.stringify(final));}catch{}
 return final;
}
export function lerLidasEscritorioF10(c,armazem=globalThis.localStorage){
 return new Set((lerEstado(c,armazem).temporadas[temporadaF10(c?.tecnico)]?.lidas||[]).map(String));
}
export function marcarLidasEscritorioF10(c,ids,armazem=globalThis.localStorage){
 const t=c?.tecnico,estado=lerEstado(c,armazem),k=temporadaF10(t),atual=estado.temporadas[k]||{clube:t?.clube??null,ano:t?.ano??null,lidas:[],itens:[]};
 const lidas=[...new Set([...(atual.lidas||[]).map(String),...ids.map(String)])].slice(-LIMITE_LIDAS_ESCRITORIO_F10);
 gravarEstado(c,{...estado,temporadas:{...estado.temporadas,[k]:{...atual,lidas}}},armazem);
 return new Set(lidas);
}
/** Guarda o texto das mensagens da temporada vigente; só grava se algo mudou. */
export function arquivarEscritorioF10(c,msgs,armazem=globalThis.localStorage){
 const t=c?.tecnico;if(!t||!Array.isArray(msgs))return false;
 const estado=lerEstado(c,armazem),k=temporadaF10(t),atual=estado.temporadas[k]||{clube:t.clube??null,ano:t.ano??null,lidas:[],itens:[]};
 const mapa=new Map((atual.itens||[]).map(x=>[x.id,x]));
 for(const m of msgs)mapa.set(m.id,{id:m.id,cargo:m.cargo||m.remetente,titulo:m.titulo,categoria:m.categoria});
 const itens=[...mapa.values()].slice(-LIMITE_ARQUIVO_ESCRITORIO_F10);
 if(JSON.stringify(itens)===JSON.stringify(atual.itens||[]))return false;
 gravarEstado(c,{...estado,temporadas:{...estado.temporadas,[k]:{...atual,itens}}},armazem);
 return true;
}
/** Temporadas anteriores guardadas, da mais recente para a mais antiga (somente leitura). */
export function arquivoEscritorioF10(c,armazem=globalThis.localStorage){
 const k=temporadaF10(c?.tecnico);
 return Object.entries(lerEstado(c,armazem).temporadas).filter(([chave,v])=>chave!==k&&v.itens?.length)
  .map(([chave,v])=>({chave,clube:v.clube,ano:v.ano,itens:v.itens})).sort((a,b)=>(b.ano??0)-(a.ano??0));
}

// F5.3: condição abaixo deste limite pesa no rendimento em campo (até 10 pontos de OVR).
export const LIMITE_CONDICAO_F5=75;
/** Atletas do elenco com condição baixa na data do próximo compromisso do calendário. */
export function alertaCondicaoF5(t){
 if(t?.fase!=='calendario'||t.tipoEquipe==='selecao'||t.partidaManualHistoria)return null;
 const prox=proximoCompromissoTecnico(t);
 if(!prox||!['liga','copa','playoff'].includes(prox.tipo)||!Number.isFinite(prox.data)||prox.adversario?.folga)return null;
 const fadiga=disponibilidadeFisicaHistoria(t,{data:prox.data}),fora=indisponibilidadeMedicaHistoria(t,{data:prox.data});
 const atletas=(t.gestao?.elenco||[]).filter(j=>!j.emprestimo&&!fora.has(String(j.mundoId??j.id))).map(j=>({nome:j.nome,condicao:Math.round(100-(fadiga.get(String(j.mundoId??j.id))||0))}))
  .filter(a=>a.nome&&a.condicao<LIMITE_CONDICAO_F5).sort((a,b)=>a.condicao-b.condicao||a.nome.localeCompare(b.nome,'pt-BR'));
 return atletas.length?{chave:Math.round(prox.data*28),atletas}:null;
}

// F5.3 · Minutos acumulados nos 7 dias que terminam no último jogo registrado.
// Sobrecarga = 3 jogos completos (270 min) na mesma semana. Só leitura.
export const LIMITE_SOBRECARGA_F5=270;
export function sobrecargaSemanalF5(t){
 if(!historia(t)||t.tipoEquipe==='selecao')return null;
 const jogos=[],vistos=new Set();
 for(const j of t.calendarioRecentes||[])if(j?.partidaId&&!vistos.has(j.partidaId)&&j.ano===t.ano&&Number.isFinite(j.data)&&j.escalacao?.clube===t.clube){vistos.add(j.partidaId);jogos.push(j);}
 if(!jogos.length)return null;
 const ultima=Math.max(...jogos.map(j=>j.data)),semana=jogos.filter(j=>(ultima-j.data)*28<7-1e-9);
 if(semana.length<2)return null;
 const minutos=new Map();
 for(const j of semana)for(const [id,m] of cargaDaPartidaHistoria(j,t.clube))if(Number.isFinite(m)&&m>0)minutos.set(String(id),(minutos.get(String(id))||0)+Math.min(120,m));
 const fora=new Set((t.gestao?.elenco||[]).filter(j=>j.emprestimo).map(j=>String(j.mundoId??j.id)));
 const atletas=[...minutos].filter(([id,m])=>m>=LIMITE_SOBRECARGA_F5&&!fora.has(id)).map(([id,m])=>({id,nome:nomeAtleta(t,id),minutos:Math.round(m)})).filter(a=>a.nome).sort((a,b)=>b.minutos-a.minutos||a.nome.localeCompare(b.nome));
 return {chave:Math.round(ultima*28),jogos:semana.length,atletas};
}

// F5.3 · Ritmo de jogo (só leitura): quem atuou em ao menos 2 dos 4 jogos
// anteriores e ficou os últimos 4 jogos do clube sem minutos estando disponível
// (sem lesão nessas datas e sem suspensão a cumprir). A chave é o próprio grupo:
// a mensagem só muda quando muda quem está parado. Não altera desempenho.
export const JOGOS_RITMO_F5=4;
export function ritmoJogoF5(t){
 if(!historia(t)||t.tipoEquipe==='selecao')return null;
 const jogos=[],vistos=new Set();
 for(const j of t.calendarioRecentes||[])if(j?.partidaId&&!vistos.has(j.partidaId)&&j.ano===t.ano&&Number.isFinite(j.data)&&j.escalacao?.clube===t.clube){vistos.add(j.partidaId);jogos.push(j);}
 if(jogos.length<JOGOS_RITMO_F5*2)return null;
 jogos.sort((a,b)=>a.data-b.data);
 const ultimos=jogos.slice(-JOGOS_RITMO_F5),antes=jogos.slice(-JOGOS_RITMO_F5*2,-JOGOS_RITMO_F5);
 const atuaram=new Set(),frequencia=new Map();
 for(const j of ultimos)for(const [id,m] of cargaDaPartidaHistoria(j,t.clube))if(m>0)atuaram.add(String(id));
 if(!atuaram.size)return null; // jogos sem registro de minutos: não há como afirmar.
 for(const j of antes)for(const [id,m] of cargaDaPartidaHistoria(j,t.clube))if(m>0)frequencia.set(String(id),(frequencia.get(String(id))||0)+1);
 const lesionados=new Set();
 for(const j of ultimos)for(const id of indisponibilidadeMedicaHistoria(t,{data:j.data}).keys())lesionados.add(String(id));
 for(const id of indisponibilidadeMedicaHistoria(t,{data:ultimos.at(-1).data+1e-6}).keys())lesionados.add(String(id));
 const disciplina=disponibilidadeDisciplinaHistoria(t);
 const atletas=(t.gestao?.elenco||[]).filter(j=>{const id=String(j.mundoId??j.id);return j.nome&&!j.emprestimo&&(frequencia.get(id)||0)>=2&&!atuaram.has(id)&&!lesionados.has(id)&&!(disciplina.get(id)?.suspensao>0);})
  .map(j=>({id:String(j.mundoId??j.id),nome:j.nome})).sort((a,b)=>a.nome.localeCompare(b.nome));
 return atletas.length?{chave:atletas.map(a=>a.id).join('+'),atletas}:null;
}
