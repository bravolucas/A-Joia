// Política de janela e rescisão do jogo; não corresponde a regulamento real.
import {regiaoDaLiga} from '../competicoes/regrasCopasRapidas.js';
import {carreiraTecnicoEncerrada} from './longevidadeTecnico.js';
export function janelaRecrutamentoHistoria(t){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!t.clube||t.demitido||t.desempregado||carreiraTecnicoEncerrada(t))return null;
 const intermediaria=janelaIntermediariaAtivaHistoria(t);
 const aberta=t.fase==='pretemporada'&&!t.andamento?.jogos&&!t.andamento?.rodadas&&!t.copasEmJogo&&!t.temporadaPausada&&!t.partidaManualHistoria&&!t.resultadoLigaPendente;
 return {aberta,ano:t.ano,clube:t.clube,gestaoPronta:!!(t.gestao?.cadastroUnificado&&t.gestao.clube===t.clube&&t.gestao.ano===t.ano),rotulo:aberta?'Pré-temporada · janela aberta':intermediaria?'Janela intermediária · operações limitadas':'Janela fechada',motivo:aberta?'Negociações antes do início da temporada.':intermediaria?'Renovações, compras e vendas elegíveis em ligas de calendário fiscal compatível. Projeção externa verificável. Empréstimos e transferências com memória pendente continuam bloqueados.':'Consulta disponível; novas operações na próxima pré-temporada.',janelaIntermediariaHabilitada:!!intermediaria};
}
// Rescisão simulada pelo pagamento integral do salário nominal remanescente.
// Sem dívida, desconto de multa ou compensação por futura contratação.
export function custoDispensaHistoria(p){
 if(!Number.isSafeInteger(p?.contrato)||p.contrato<0||!Number.isSafeInteger(p.salario)||p.salario<0)return null;
 const custo=p.contrato*12*p.salario;
 return Number.isSafeInteger(custo)?custo:null;
}

const habilitado=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&!!t.clube&&!t.demitido&&!t.desempregado&&!carreiraTecnicoEncerrada(t)&&t.fase==='calendario'&&t.temporadaPausada?.mundo?.mercadoCanonicoHistoria===true&&t.gestao?.cadastroUnificado&&t.gestao.clube===t.clube&&t.gestao.ano===t.ano;
export function diaFiscalHistoria(liga,data){
 if(!Number.isFinite(data))return null;
 const inicio=regiaoDaLiga(liga)==='europa'?-5:1;
 return Math.max(0,Math.min(336,Math.round((data-inicio)*28)));
}
export function janelaIntermediariaAtivaHistoria(t){
 const j=t?.janelaIntermediariaHistoria;
 return habilitado(t)&&j?.versao===1&&j.clube===t.clube&&j.ano===t.ano&&j.status==='aberta'&&Number.isInteger(j.diaFiscal)&&j.diaFiscal>=168&&j.diaFiscal<196?j:null;
}
// Marco que trava o mercado intermediário. Exceção: com todas as copas encerradas, a agenda
// fica parada no marco "Fim do campeonato" (data do fim da liga) até dezembro; esse marco
// futuro não envolve partida pendente e não deve fechar a janela do meio do ano.
export function marcoBloqueiaMercadoHistoria(agenda){
 const m=agenda?.pausa;if(!m)return false;
 return !(m.id==='fim'&&m.tipo==='liga'&&(agenda.campeonatos||[]).every(cp=>cp.fase==='fim'||cp.etapa==='fim'));
}
export function marcoCopaPendenteHistoria(t){return marcoBloqueiaMercadoHistoria(t?.copasEmJogo);}
export function pausaJanelaIntermediariaHistoria(t,prox){
 if(!habilitado(t)||t.partidaManualHistoria||t.resultadoLigaPendente||t.temporadaPausada.playoffSerieBPendente||!Number.isFinite(prox?.data))return null;
 const anterior=t.janelaIntermediariaHistoria;
 if(anterior?.clube===t.clube&&anterior?.ano===t.ano)return null;
 if(marcoCopaPendenteHistoria(t)||t.copasEmJogo?.campeonatos?.some(c=>c.fase!=='fim'&&c.etapa!=='fim'&&(c.resultado||c.pernaIda)))return null;
 const inicio=regiaoDaLiga(t.liga)==='europa'?1:7;
 if(prox.data<inicio||prox.data>=inicio+1)return null;
 const ultima=Math.max(inicio,...(t.calendarioRecentes||[]).filter(j=>j.ano===t.ano&&Number.isFinite(j.data)).map(j=>j.data),...(t.temporadaPausada.datas||[]).slice(0,t.temporadaPausada.indice).filter(Number.isFinite));
 if(ultima>prox.data||ultima>=inicio+1)return null;
 return {versao:1,clube:t.clube,ano:t.ano,status:'aberta',data:ultima,diaFiscal:diaFiscalHistoria(t.liga,ultima)};
}
export function fecharJanelaIntermediariaHistoria(t){
 const j=janelaIntermediariaAtivaHistoria(t);return j?{...t,janelaIntermediariaHistoria:{...j,status:'encerrada'}}:t;
}
