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
 const g=t.gestao||{},pendentes=(g.ofertas?.ano===g.ano?g.ofertas.itens||[]:[]).filter(o=>o.status==='pendente');
 // Só a pré-temporada aceita resposta (validarJanela); fora dela as ofertas não têm mais ação e caducam na virada do ano.
 const janelaAberta=!!janelaRecrutamentoHistoria(t)?.aberta,ofertas=janelaAberta?pendentes:[];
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
  titulo:'Janela de transferências aberta: compras, vendas e renovações fecham quando a temporada começar',area:'transferencias',obrigatoria:false,prioridade:3,ano:t.ano});
 else if(janela&&janelaIntermediariaAtivaHistoria(t))msgs.push({id:`janela:intermediaria:${t.ano}`,remetente:'agenda',cargo:REMETENTES_ESCRITORIO_F10.agenda,categoria:'prazo',
  titulo:'Janela intermediária aberta: operações limitadas até o calendário ser retomado',area:'transferencias',obrigatoria:false,prioridade:3,ano:t.ano});
 if(!janelaAberta&&pendentes.length&&t.tipoEquipe!=='selecao')msgs.push({id:`ofertas-expiradas:${g.ano}`,remetente:'mercado',cargo:REMETENTES_ESCRITORIO_F10.mercado,categoria:'oferta',
  titulo:pendentes.length>1?`${pendentes.length} ofertas ficaram sem resposta e não podem mais ser aceitas: a janela fechou`:'1 oferta ficou sem resposta e não pode mais ser aceita: a janela fechou',area:'transferencias',obrigatoria:false,prioridade:5,ano:t.ano});
 // Outros clubes: cada proposta pendente vira uma mensagem do clube interessado.
 for(const o of ofertas)msgs.push({id:'oferta:'+o.id,remetente:'mercado',cargo:o.clube||REMETENTES_ESCRITORIO_F10.mercado,categoria:'oferta',
  titulo:o.tipo==='emprestimo'?`${o.clube} pede ${o.nome} emprestado (paga ${o.salarioPago??100}% do salário)`:`${o.clube} oferece ${Number.isFinite(o.valor)?formatarVerbaRapida(o.valor):'—'} por ${o.nome}${o.motivo==='pedido-saida'?' (atleta pediu para sair)':''}`,
  area:'transferencias',obrigatoria:false,prioridade:3,ano:t.ano,atletaId:o.mundoId,ofertaId:o.id,contraproposta:o.tipo==='definitiva'&&!o.contraproposta});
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
// Lidas/não lidas: só a lista de ids lidos, por carreira, clube e ano, limitada.
export const LIMITE_LIDAS_ESCRITORIO_F10=200;
export function chaveLidasEscritorioF10(t={}){return `ajoia:escritorio:${t.id??t.nome??'tecnico'}:${t.clube??'-'}:${t.ano??'-'}`;}
export function lerLidasEscritorioF10(t,armazem=globalThis.localStorage){
 try{const v=JSON.parse(armazem?.getItem(chaveLidasEscritorioF10(t))||'[]');return new Set(Array.isArray(v)?v.map(String):[]);}catch{return new Set();}
}
export function marcarLidasEscritorioF10(t,ids,armazem=globalThis.localStorage){
 const lidas=lerLidasEscritorioF10(t,armazem);for(const id of ids)lidas.add(String(id));
 const lista=[...lidas].slice(-LIMITE_LIDAS_ESCRITORIO_F10);
 try{armazem?.setItem(chaveLidasEscritorioF10(t),JSON.stringify(lista));}catch{}
 return new Set(lista);
}
