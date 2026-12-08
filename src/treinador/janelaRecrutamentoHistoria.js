// Política de janela e rescisão do jogo; não corresponde a regulamento real.
import {carreiraTecnicoEncerrada} from './longevidadeTecnico.js';
export function janelaRecrutamentoHistoria(t){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!t.clube||t.demitido||t.desempregado||carreiraTecnicoEncerrada(t))return null;
 const aberta=t.fase==='pretemporada'&&!t.andamento?.jogos&&!t.andamento?.rodadas&&!t.copasEmJogo&&!t.temporadaPausada&&!t.partidaManualHistoria&&!t.resultadoLigaPendente;
 return {aberta,ano:t.ano,clube:t.clube,gestaoPronta:!!(t.gestao?.cadastroUnificado&&t.gestao.clube===t.clube&&t.gestao.ano===t.ano),rotulo:aberta?'Pré-temporada · janela aberta':'Janela fechada',motivo:aberta?'Negociações antes do início da temporada.':'Consulta disponível; novas operações na próxima pré-temporada.',janelaIntermediariaHabilitada:false};
}
// Rescisão simulada pelo pagamento integral do salário nominal remanescente.
// Sem dívida, desconto de multa ou compensação por futura contratação.
export function custoDispensaHistoria(p){
 if(!Number.isSafeInteger(p?.contrato)||p.contrato<0||!Number.isSafeInteger(p.salario)||p.salario<0)return null;
 const custo=p.contrato*12*p.salario;
 return Number.isSafeInteger(custo)?custo:null;
}
