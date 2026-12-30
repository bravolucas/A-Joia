// Insígnias: grandes feitos da carreira. Só conquista, lida do histórico; não muda nada no jogo.
import {carinhoTemporada} from './torcida.js';
const PAIS={serieB:'brasileirao',serieC:'brasileirao',serieD:'brasileirao'};
const paisDa=liga=>PAIS[liga]||String(liga||'').replace(/\d$/,'');
const ganhou=(anos,nome)=>anos.some(a=>(a.titulos||[]).some(t=>t.nome===nome));
const soma=(anos,k)=>anos.reduce((n,a)=>n+(a[k]||0),0);
function idolo(anos){
 const pontos=new Map();
 return anos.some(a=>{const c=pontos.get(a.clube)||{p:0,n:0};c.n++;c.p+=carinhoTemporada(a)+(c.n>4?2:0);pontos.set(a.clube,c);return c.p>=150;});
}
export const INSIGNIAS=[
 {id:'mundo',nome:'Campeão do Mundo',feito:'Ganhou a Copa do Mundo',vale:({anos})=>ganhou(anos,'Copa do Mundo')},
 {id:'bola',nome:'Melhor do Mundo',feito:'Ganhou a Bola de Ouro',vale:({anos})=>anos.some(a=>(a.premios||[]).some(p=>p.nome==='Bola de Ouro'))},
 {id:'europa',nome:'Rei da Europa',feito:'Ganhou a Champions League',vale:({anos})=>ganhou(anos,'Champions League')},
 {id:'america',nome:'Dono da América',feito:'Ganhou a Libertadores',vale:({anos})=>ganhou(anos,'Libertadores')},
 {id:'triplice',nome:'Tríplice Coroa',feito:'Liga, copa e continental no mesmo ano',vale:({anos})=>anos.some(a=>['liga','copa','continental'].every(k=>(a.titulos||[]).some(t=>t.tipo===k)))},
 {id:'idolo',nome:'Ídolo Eterno',feito:'Chegou ao topo do legado em um clube',vale:({anos})=>idolo(anos)},
 {id:'um',nome:'Um Clube Só',feito:'Carreira inteira na mesma camisa',vale:({anos,fim})=>fim&&anos.length>=10&&new Set(anos.map(a=>a.clube)).size===1},
 {id:'gols',nome:'Artilheiro Histórico',feito:'500 gols na carreira',vale:({anos,goleiro})=>!goleiro&&soma(anos,'gols')>=500},
 {id:'muralha',nome:'Muralha Histórica',feito:'300 jogos sem sofrer gol',vale:({anos,goleiro})=>goleiro&&soma(anos,'cleanSheets')>=300},
 {id:'viajante',nome:'Volta ao Mundo',feito:'Jogou em 8 países',vale:({anos})=>new Set(anos.map(a=>paisDa(a.ligaId))).size>=8},
 {id:'precoce',nome:'Joia Precoce',feito:'Campeão antes dos 19 anos',vale:({anos})=>anos.some(a=>a.idade<19&&(a.titulos||[]).length)},
 {id:'ferro',nome:'Homem de Ferro',feito:'800 jogos na carreira',vale:({anos})=>soma(anos,'jogos')>=800},
 {id:'banco',nome:'Do Campo ao Banco',feito:'Campeão como jogador e como técnico',vale:({anos,banco})=>anos.some(a=>(a.titulos||[]).length)&&banco.some(a=>(a.titulos||[]).length)}
];
/** @returns as insígnias conquistadas, na ordem fixa da lista */
export function insigniasExpress({temporadas=[],tecnico=[],posicao=null,fim=false}){
 const d={anos:temporadas,banco:tecnico,goleiro:posicao==='GOL',fim};
 return INSIGNIAS.filter(i=>i.vale(d)).map(({id,nome,feito})=>({id,nome,feito}));
}
