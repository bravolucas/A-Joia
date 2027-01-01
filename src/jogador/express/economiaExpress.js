// Dinheiro do Express: valor de mercado, preço da transferência e salário mensal (tudo em € mil).
// Fica separado de simulacao/economia.js, que move os caixas dos outros modos.
// Calibrado com o Transfermarkt e as negociações de 2026: teto perto de € 250 mi (Yamal),
// maiores vendas entre € 125 e 145 mi, Haaland perto de € 2,6 mi por mês, estrelas da MLS entre
// € 0,8 e 2 mi, topo do Brasileirão perto de € 650 mil. Nada aqui muda o jogo.
import {rngExpress} from './motorAnual.js';
const limitar=(x,a,b)=>Math.max(a,Math.min(b,x));
const curva=(pontos,ovr)=>{const o=limitar(Number(ovr)||50,pontos[0][0],pontos.at(-1)[0]);for(let i=1;i<pontos.length;i++){const [a,x]=pontos[i-1],[b,y]=pontos[i];if(o<=b)return x*(y/x)**((o-a)/(b-a));}return pontos.at(-1)[1];};
const VALOR=[[40,120],[50,500],[55,1000],[60,2000],[65,4000],[70,8000],[75,16000],[80,32000],[85,62000],[90,110000],[95,175000],[99,225000]];
const SALARIO=[[40,3],[50,8],[55,14],[60,26],[65,52],[70,105],[75,200],[80,380],[85,760],[90,1400],[95,2500],[99,3400]];
const IDADE=[[21,1.1],[24,1.15],[27,1],[29,.85],[31,.62],[33,.4],[35,.22],[Infinity,.1]];
/** [peso no valor de mercado, peso no salário] em relação à Premier League. Arábia e MLS têm regra própria no salário. */
const LIGAS={
 inglaterra:[1,1],espanha:[.95,.82],alemanha:[.9,.76],italia:[.88,.74],franca:[.84,.62],portugal:[.68,.32],holanda:[.58,.28],
 brasileirao:[.52,.48],turquia:[.48,.45],arabia:[.55,.82],mls:[.42,.45],argentina:[.36,.18],colombia:[.28,.14],uruguai:[.24,.12],chile:[.26,.13],equador:[.24,.13],paraguai:[.22,.11],peru:[.21,.11],bolivia:[.16,.09],venezuela:[.15,.08],sulamericano:[.22,.12],
 inglaterra2:[.45,.32],espanha2:[.28,.2],italia2:[.28,.2],alemanha2:[.3,.24],franca2:[.24,.16],portugal2:[.16,.1],
 serieB:[.32,.2],serieC:[.2,.1],serieD:[.1,.06],
 inglaterra3:[.18,.14],espanha3:[.12,.09],italia3:[.12,.09],alemanha3:[.13,.1],franca3:[.1,.08],portugal3:[.07,.05]
};
const pesos=liga=>LIGAS[liga]||[.3,.2];
/** Números de gente: 1.930 vira 1.900; 287 vira 290. */
const redondo=x=>{if(x<10)return Math.max(1,Math.round(x));const p=10**(Math.floor(Math.log10(x))-1);return Math.round(x/p)*p;};

export function valorExpress({ovr,idade=25,liga}){
 return redondo(curva(VALOR,ovr)*pesos(liga)[0]*IDADE.find(([ate])=>idade<=ate)[1]);
}
/** Quanto o comprador paga. Ligas ricas aceitam pagar acima do valor de mercado. */
export function precoTransferencia({codigo='',ano,ovr,idade,origem,destino,clube}){
 const agio={arabia:1.3,inglaterra:1.15}[destino]||1;
 return redondo(valorExpress({ovr,idade,liga:origem})*agio*(.85+rngExpress(`${codigo}|${ano}|preco|${clube}`)()*.35));
}
/** Sem renovação, o clube ainda vende quem tem mercado; só o veterano sai de graça, com o contrato no fim. */
export const saiLivre=(permanencia,janela,idade)=>permanencia===null&&janela!=='retorno'&&idade>=31;
const PESO_TITULO={continental:.05,mundial:.06,liga:.035,copa:.02,selecao:.06};
const PESO_PREMIO={'Bola de Ouro':.2,'The Best':.12};
const pesoAno=t=>(t.titulos||[]).reduce((n,x)=>n+(PESO_TITULO[x.tipo]||.01),0)+(t.premios||[]).reduce((n,x)=>n+(PESO_PREMIO[x.nome]||.015),0);
/** Referência de mercado para o atleta naquele clube, antes de olhar o contrato atual. */
function referencia({ovr,idade,carreira,liga,forca=75}){
 const nome=1+Math.min(.8,carreira),jovem=idade<=18?.5:idade<=20?.75:1;
 let peso=pesos(liga)[1];
 // MLS: jogador comum ganha como no Brasil; craque ou carreira pesada vira contrato de estrela.
 if(liga==='mls')peso+=Math.max(limitar((ovr-76)/12,0,1),limitar((carreira-.25)/.55,0,1));
 return curva(SALARIO,ovr)*peso*nome*jovem*limitar(1+(forca-78)*.015,.8,1.25);
}
/** Proposta nova: melhora o contrato atual, dentro do que aquela liga paga. */
function proposta(d,atual){
 const r=referencia(d);
 // Arábia: dez vezes o contrato atual, entre três e seis vezes o que a Europa pagaria.
 return redondo(d.liga==='arabia'?limitar(atual*10,r*3,r*6):limitar(atual*1.2,r*.9,r*1.35));
}
function renovacao(d,atual){
 const r=referencia(d)*(d.liga==='arabia'?4.5:1);
 return redondo(limitar(atual*1.05,r*.75,r*1.35));
}
/** Refaz os contratos pela história: não precisa de campo novo no save e vale para carreiras antigas. */
export function contratoAtual({temporadas=[],forcas}){
 let salario=0,clube=null,carreira=0;
 for(const t of temporadas){
  // Emprestado continua recebendo do dono do passe.
  if(!t.emprestimo&&t.clube){
   const d={ovr:t.ovrAntes??t.ovrDepois,idade:t.idade,carreira,liga:t.ligaId,forca:forcas?.get(t.clube)};
   salario=t.clube===clube?renovacao(d,salario):proposta(d,salario);clube=t.clube;
  }
  carreira+=pesoAno(t);
 }
 return {salario,clube,carreira};
}
/** Salário mensal que cada clube põe na mesa. Emprestado mantém o contrato. */
export function salarioOferta({contrato,perfil,clube,liga,forcas,emprestimo=false}){
 if(emprestimo&&contrato.salario)return contrato.salario;
 const d={ovr:perfil.ovr,idade:perfil.idade,carreira:contrato.carreira,liga,forca:forcas?.get(clube)};
 return clube===contrato.clube?renovacao(d,contrato.salario):proposta(d,contrato.salario);
}
export const euroMercado=mil=>{const v=Number(mil)||0;return v>=1000?'€ '+(v/1000).toLocaleString('pt-BR',{maximumFractionDigits:v<10000?1:0})+' mi':'€ '+Math.round(v)+' mil';};
