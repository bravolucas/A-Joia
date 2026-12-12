// F9.1 — compromissos salariais plurianuais, somente leitura.
// Para cada atleta ligado ao clube, soma o salário mensal que o clube paga em
// cada uma das próximas temporadas enquanto o contrato vigora (contrato 1 =
// termina nesta temporada). Emprestado ao clube: só a parcela desta temporada.
// Emprestado pelo clube: a parcela do dono agora e o salário integral depois.
// Contrato sem duração registrada é contado à parte, nunca como zero.
import {dividirSalarioEmprestimo,contratoAposEmprestimoHistoria} from './emprestimoHistoria.js';
export const HORIZONTE_COMPROMISSOS_F9=4;
const inteiro=n=>Number.isInteger(n)&&n>=1;
export function compromissosSalariaisF9(jogadores=[],clube,{horizonte=HORIZONTE_COMPROMISSOS_F9}={}){
 if(!clube||!Array.isArray(jogadores))return null;
 const anos=Array.from({length:horizonte},(_,i)=>({temporada:i+1,folhaMensal:0,contratos:0}));
 let desconhecidos=0;
 const somar=(i,valor)=>{if(i<horizonte&&valor>0){anos[i].folhaMensal+=valor;anos[i].contratos++;}};
 for(const p of jogadores){
  if(!p||p.aposentado||!Number.isFinite(p.salario)||p.salario<0)continue;
  const emp=p.emprestimo?.historiaV1===true&&p.emprestimo.dono&&p.emprestimo.dono!==p.clubeNome?p.emprestimo:null;
  const salario=Math.round(p.salario);
  if(emp&&p.clubeNome===clube){somar(0,dividirSalarioEmprestimo(salario,emp.percentual??100).cessionario);continue;}
  if(emp&&emp.dono===clube){
   const restante=contratoAposEmprestimoHistoria(p);
   if(!inteiro(restante)){desconhecidos++;continue;}
   somar(0,dividirSalarioEmprestimo(salario,emp.percentual??100).proprietario);
   for(let i=1;i<=restante&&i<horizonte;i++)somar(i,salario);
   continue;
  }
  if(p.clubeNome!==clube||emp)continue;
  if(!inteiro(p.contrato)){desconhecidos++;continue;}
  for(let i=0;i<p.contrato&&i<horizonte;i++)somar(i,salario);
 }
 return {versao:1,clube,anos,desconhecidos};
}
