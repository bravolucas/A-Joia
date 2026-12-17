import {proximoJogoPainel} from './painelTecnico.js';
import {painelProfissionalHistoria} from './transicoesProfissionaisHistoria.js';
import {diagnosticoDiretoriaF9} from './diagnosticoDiretoriaF9.js';
import {confiancaAreasF9} from './confiancaAreasF9.js';
import {tabelaCalendarioTecnico} from './tecnico.js';
import {estadoConvivenciaHistoria,avaliarExpectativaHistoria} from './convivenciaHistoria.js';
import {alertaVencimentosF8} from './alertaVencimentosF8.js';
import {aposentadoriasAnunciadasF2} from './aposentadoriaAnunciadaF2.js';
import {estadoScoutingHistoria} from './scoutingHistoria.js';
// Atalhos de consulta, não uma segunda fila de ações ou notificações.
// F10.1: com a carreira completa (c), agrupa também alertas de outras fases
// (finanças F9 e vestiário F6) em um item por assunto, sem duplicar a origem.
export function pendenciasPortalF10(t,c=null){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.aposentado)return [];
 const p=painelProfissionalHistoria(t),itens=[];
 if(p.status==='sem-clube'||p.status==='inicio'){
  itens.push({id:'projeto',titulo:'Definir próximo projeto',area:'decisoes',prioridade:1});return itens;
 }
 if(t.partidaManualHistoria||t.copasEmJogo?.pausa)itens.push({id:'retomar',titulo:'Retomar decisão em andamento',area:'decisoes',prioridade:1});
 else if(t.fase==='pretemporada')itens.push({id:'pretemporada',titulo:'Preparar a temporada',area:'decisoes',prioridade:1});
 const jogo=proximoJogoPainel(t);
 if(jogo)itens.push({id:'jogo',titulo:'Próximo compromisso: '+jogo.adversario,area:'calendario',prioridade:2});
 if(t.fase==='resultado'&&p.avaliacaoPendente)itens.push({id:'copas',titulo:'Concluir competições antes do balanço',area:'competicoes',prioridade:2});
 // F7/F10: consulta a fila canônica validada, sem revelar alvos ou
 // relatórios antecipadamente. Prazo é em partidas elegíveis, não em dias.
 const fila=c?.tecnico===t?estadoScoutingHistoria(c)?.filaF7:undefined;
 if(fila?.length){
  const quantidade=fila.length,alvos=fila.reduce((n,m)=>n+m.alvos.length,0),proximo=Math.min(...fila.map(m=>m.restam));
  itens.push({id:'scouting-missoes',titulo:`Scouting: ${quantidade} missão(ões) em andamento · ${alvos} atleta(s) · próximo relatório em ${proximo} partida(s) elegível(is)`,area:'transferencias',prioridade:5});
 }
 const g=t.gestao;
 if(t.tipoEquipe!=='selecao'&&g?.clube===t.clube&&g.ano===t.ano){
  const ofertas=(g.ofertas?.ano===g.ano?g.ofertas.itens||[]:[]).filter(o=>o.status==='pendente').length;
  if(ofertas)itens.push({id:'ofertas',titulo:ofertas+' oferta(s) pendente(s)',area:'transferencias',prioridade:3});
  const contratos=(g.elenco||[]).filter(j=>!j.aposentado&&!j.emprestimo&&Number.isInteger(j.contrato)&&j.contrato<=1).length;
  if(contratos)itens.push({id:'contratos',titulo:contratos+' contrato(s) a revisar',area:'elenco',prioridade:4});
  const cobertura=alertaVencimentosF8(g.elenco);
  if(cobertura?.critico&&cobertura.total>0)itens.push({id:'elenco-projetado',titulo:'Atenção: '+cobertura.garantidos+' profissionais com vínculo confirmado para a próxima temporada',area:'transferencias',prioridade:2});
  const s=estadoConvivenciaHistoria(t);
  if(s){
   const st=s.acordos.map(a=>avaliarExpectativaHistoria(a).status);
   const pedidos=st.filter(x=>x==='pedido_transferencia').length,insatisfeitos=st.filter(x=>x==='insatisfeito').length;
   if(pedidos||insatisfeitos)itens.push({id:'vestiario',titulo:[pedidos&&pedidos+' pedido(s) de saída',insatisfeitos&&insatisfeitos+' atleta(s) insatisfeito(s)'].filter(Boolean).join(' · '),area:'elenco',prioridade:3});
  }
  const ap=c?.tecnico===t?aposentadoriasAnunciadasF2(c):null;
  if(ap?.encerra.length)itens.push({id:'aposentadorias',titulo:ap.encerra.length+' atleta(s) encerram a carreira ao fim da temporada',area:'elenco',prioridade:4});
  const d=c?.tecnico===t?diagnosticoDiretoriaF9(c):null;
  if(d){
   const textos={'folha-acima-teto':'folha acima do teto','caixa-zero':'caixa zerado','caixa-negativo-projetado':'caixa negativo em '+d.projecao12m?.primeiroMesNegativo+' mês(es)'};
   const alertas=d.alertas.filter(a=>textos[a]);
   if(alertas.length)itens.push({id:'financas',titulo:'Finanças: '+alertas.map(a=>textos[a]).join(' · '),area:'transferencias',prioridade:3});
   // F9.4: só a segurança já sob pressão vira pendência; o diagnóstico completo fica no planejamento.
   const areas=confiancaAreasF9(d,tabelaCalendarioTecnico(t));
   if(areas?.seguranca==='pressao')itens.push({id:'diretoria',titulo:'Diretoria: cargo sob pressão'+(areas.areas[0].status==='abaixo'?' · '+areas.areas[0].motivo:''),area:'transferencias',prioridade:2});
  }
 }
 return itens.sort((a,b)=>a.prioridade-b.prioridade||a.id.localeCompare(b.id));
}
