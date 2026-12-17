// Contabilidade ficcional em € mil, ano fiscal de 336 dias (12 x 28).
// O saldo corrente continua mensal. No encerramento, o ajuste recupera
// o custo incorrido antes de cada alteração, sem debitar o caixa duas vezes.
import {folhasSalariaisHistoria} from './emprestimoHistoria.js';
import {salarioMensalEuro} from '../simulacao/economia.js';
export const DIAS_FISCAIS_HISTORIA=336;
const folha=mundo=>folhasSalariaisHistoria(mundo.jogadores||[],p=>p.salario??salarioMensalEuro(p));
const temporada=mundo=>(mundo.temporada||0)+1;
function validar(reg,ano,edicao){
 if(reg==null)return null;
 if(reg.versao!==1||reg.ano!==ano||reg.temporada!==edicao||!Number.isInteger(reg.ultimoDia)||reg.ultimoDia<0||reg.ultimoDia>336||!Array.isArray(reg.ajustes))throw Error('Registro fiscal de mercado inválido ou fora da edição.');
 const mapa=new Map();
 for(const r of reg.ajustes){if(!Array.isArray(r)||typeof r[0]!=='string'||!r[0]||!Number.isSafeInteger(r[1])||mapa.has(r[0]))throw Error('Ajuste salarial inválido.');mapa.set(r[0],r[1]);}
 return mapa;
}
// Cada operação registra a diferença entre as obrigações anteriores e
// posteriores multiplicada pelo tempo já decorrido. Várias operações se
// acumulam e cancelam exatamente, inclusive parcelas de empréstimos.
export function registrarAjusteSalarialHistoria(antes,depois,{ano,diaFiscal}={}){
 if(!Number.isInteger(ano)||!Number.isInteger(diaFiscal)||diaFiscal<0||diaFiscal>336||!Array.isArray(antes?.jogadores)||!Array.isArray(depois?.jogadores)||temporada(antes)!==temporada(depois))throw Error('Data ou edição fiscal indisponível.');
 const reg=antes.ajustesSalariaisHistoria,edicao=temporada(antes),mapa=validar(reg,ano,edicao)||new Map();
 if(reg&&diaFiscal<reg.ultimoDia)throw Error('A data fiscal não pode retroceder.');
 if(JSON.stringify(depois.ajustesSalariaisHistoria??null)!==JSON.stringify(reg??null))throw Error('A negociação modificou o registro fiscal de origem.');
 const a=folha(antes),b=folha(depois);
 for(const clube of new Set([...a.keys(),...b.keys()])){
  const delta=((a.get(clube)||0)-(b.get(clube)||0))*diaFiscal;
  const total=(mapa.get(clube)||0)+delta;
  if(!Number.isSafeInteger(total))throw Error('Ajuste salarial fora dos limites.');
  if(total)mapa.set(clube,total);else mapa.delete(clube);
 }
 return {versao:1,ano,temporada:edicao,ultimoDia:diaFiscal,ajustes:[...mapa].sort((a,b)=>a[0].localeCompare(b[0]))};
}
// Arredondar só uma vez no fechamento por clube. Uma diferença de até € 1 mil
// entre a soma global arredondada e os clubes é distribuída pelo maior resto.
export function despesaSalarialAnualHistoria(mundo,ano){
 const folhas=folha(mundo),ajustes=validar(mundo.ajustesSalariaisHistoria,ano,temporada(mundo))||new Map();
 const linhas=[];let brutoTotal=0,inteiroTotal=0;
 for(const clube of new Set([...folhas.keys(),...ajustes.keys()])){
  const nominal=(folhas.get(clube)||0)*336,bruto=nominal+(ajustes.get(clube)||0);
  if(!Number.isSafeInteger(bruto)||bruto<0)throw Error('Despesa salarial anual inválida.');
  const inteiro=Math.floor(bruto/28);brutoTotal+=bruto;inteiroTotal+=inteiro;
  linhas.push({clube,inteiro,resto:bruto%28});
 }
 linhas.sort((a,b)=>b.resto-a.resto||a.clube.localeCompare(b.clube));
 let faltam=Math.round(brutoTotal/28)-inteiroTotal;
 const custos=new Map();
 for(const r of linhas){custos.set(r.clube,r.inteiro+(faltam>0?1:0));if(faltam>0)faltam--;}
 return custos;
}
