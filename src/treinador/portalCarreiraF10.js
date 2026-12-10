import {proximoJogoPainel} from './painelTecnico.js';
import {painelProfissionalHistoria} from './transicoesProfissionaisHistoria.js';
// Atalhos de consulta, não uma segunda fila de ações ou notificações.
export function pendenciasPortalF10(t){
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
 const g=t.gestao;
 if(t.tipoEquipe!=='selecao'&&g?.clube===t.clube&&g.ano===t.ano){
  const ofertas=(g.ofertas?.ano===g.ano?g.ofertas.itens||[]:[]).filter(o=>o.status==='pendente').length;
  if(ofertas)itens.push({id:'ofertas',titulo:ofertas+' oferta(s) pendente(s)',area:'transferencias',prioridade:3});
  const contratos=(g.elenco||[]).filter(j=>!j.aposentado&&!j.emprestimo&&Number.isInteger(j.contrato)&&j.contrato<=1).length;
  if(contratos)itens.push({id:'contratos',titulo:contratos+' contrato(s) a revisar',area:'elenco',prioridade:4});
 }
 return itens.sort((a,b)=>a.prioridade-b.prioridade||a.id.localeCompare(b.id));
}
