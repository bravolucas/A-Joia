// Seleções a partir do cadastro profissional, sem inventar convocados.
import {avaliarForcaEquipe,setorJogador} from '../simulacao/forcaEquipe.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const num=(n,d)=>Number.isFinite(n)?n:d;
const disponivel=p=>p&&p.id!=null&&!p.aposentado&&p.clubeNome&&!p.indisponivel&&!p.suspenso&&!(typeof p.lesao==='object'&&p.lesao?.jogosRestantes>0);
const nota=p=>num(p.ovr,50)+clamp(num(p.forma,0),-3,3)*.4+clamp((num(p.nota,6.5)-6.5)*1.2,-2,2)+(num(p.jogos,0)>=20?.5:0);
const cotas={GOL:3,DEF:8,MEI:7,ATA:8};
export const notaConvocacaoV2=p=>nota(p);
export const disponivelConvocacaoV2=p=>disponivel(p);
export function convocarSelecaoV2(jogadores,nac){
 const ordenados=(Array.isArray(jogadores)?jogadores:[]).filter(p=>disponivel(p)&&p.nac===nac).sort((a,b)=>nota(b)-nota(a)||String(a.id).localeCompare(String(b.id)));
 const vistos=new Set(),elegiveis=ordenados.filter(p=>{const k=String(p.id);if(vistos.has(k))return false;vistos.add(k);return true;});
 const convocados=[],ids=new Set();
 const incluir=p=>{if(!ids.has(String(p.id))&&convocados.length<26){convocados.push(p);ids.add(String(p.id));}};
 for(const [s,q] of Object.entries(cotas))for(const p of elegiveis.filter(p=>setorJogador(p)===s).slice(0,q))incluir(p);
 // não substituir goleiros ausentes por jogadores de linha para preencher quota fictícia
 const maxLinha=23;
 for(const p of elegiveis)if(setorJogador(p)!=='GOL'&&convocados.filter(x=>setorJogador(x)!=='GOL').length<maxLinha)incluir(p);
 return convocados.map(p=>({id:p.id,nome:p.nome,nac:p.nac,posicao:p.posicao,ovr:p.ovr,idade:p.idade,clubeNome:p.clubeNome,forma:p.forma}));
}
export function atualizarSelecoesDinamicasV2({jogadores,catalogo,ano,anterior={}}){
 const grupos=new Map();for(const p of Array.isArray(jogadores)?jogadores:[])if(disponivel(p)){if(!grupos.has(p.nac))grupos.set(p.nac,[]);grupos.get(p.nac).push(p);}
 const selecoes={};
 for(const n of catalogo){
  const base=num(n.elenco,60),convocados=convocarSelecaoV2(grupos.get(n.nac)||[],n.nac);
  const setores=['GOL','DEF','MEI','ATA'],vagas=[1,4,3,3];
  const cobertura=setores.reduce((s,k,i)=>s+Math.min(vagas[i],convocados.filter(p=>setorJogador(p)===k).length),0)/11;
  const aval=avaliarForcaEquipe({base,elenco:convocados,completo:false});
  // Países pouco representados no catálogo mantêm referência parcial; não são zerados.
  const peso=Math.min(.9,cobertura*.9);
  const forca=Math.round(clamp(base*(1-peso)+aval.forca*peso,10,99)*10)/10;
  selecoes[n.nac]={nac:n.nac,nome:n.nome,ano,forca,ataque:Math.round((base*(1-peso)+aval.ataque*peso)*10)/10,defesa:Math.round((base*(1-peso)+aval.defesa*peso)*10)/10,cobertura,convocados};
 }
 const ranking=Object.values(selecoes).sort((a,b)=>b.forca-a.forca||a.nac.localeCompare(b.nac)).map((s,i)=>({nac:s.nac,forca:s.forca,posicao:i+1}));
 const historico=(Array.isArray(anterior?.historico)?anterior.historico:[]).filter(a=>a&&Number.isInteger(a.ano)&&a.ano<ano);
 return {ano,selecoes,ranking,historico:[...historico.slice(-29),{ano,ranking}]};
}
export function catalogoSelecoesV2(catalogo,estado){
 return catalogo.map(n=>{const s=estado?.selecoes?.[n.nac];return s?{...n,elenco:s.forca,forca:s.forca,ataque:s.ataque,defesa:s.defesa,exigencia:Math.max(30,s.forca-17),motorTecnico:2}:n;});
}
