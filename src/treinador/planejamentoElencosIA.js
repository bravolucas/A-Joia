// Janela de reforços do treinador História v2. Nenhum jogador criado aqui.
import {MINIMOS_ELENCO,normalizarPosicao} from '../simulacao/profundidadeElenco.js';
import {salarioMensalEuro,fatorLiga} from '../simulacao/economia.js';
import {valorTransferenciaMundo,sorteioTransferencia} from '../simulacao/transferenciasMundo.js';
import {perfilInstitucionalClube} from './perfilInstitucional.js';
const ativos=p=>p&&!p.aposentado;
const idade=p=>Number.isFinite(p.idade)?p.idade:26;
const qualidade=p=>Number.isFinite(p.ovr)?p.ovr:50;
const salario=p=>p.salario??salarioMensalEuro(p);
export function podeLiberarPosicaoIA(p,contagem){
 const pos=normalizarPosicao(p.posicao);
 return !pos||(contagem?.[pos]??0)>MINIMOS_ELENCO[pos];
}
export function notaReforcoInstitucional(p,c,valor=0){
 const perfil=perfilInstitucionalClube(c.nome),q=qualidade(p),a=idade(p),pot=Math.max(q,p.potencial??q);
 const jovem=['formador','vendedor'].includes(perfil.id),economico=perfil.id==='economico';
 return (q-c.forca)*1.2+(jovem?(pot-q)*.7:0)-Math.abs(a-perfil.idadeAlvo)*(jovem?.9:.5)
  -(economico?3:1)*Math.log1p(valor/1000)+(p.clubeOrigem===c.nome&&perfil.id==='tradicional'?4:0);
}
// O callback mover é o mesmo do mercado central: baixa/credita caixa e grava históricos.
export function planejarReforcosTreinadorIA({jogadores,clubes,caixa,projetos,clubeControlado=null,ano,temporada,mover,maxCompras=3}){
 const clubesMapa=new Map(clubes.map(c=>[c.nome,c])),contagens=new Map(),folhas=new Map(),totais=new Map(),porPos=new Map();
 const add=(nome,pos,d)=>{if(!nome)return;let c=contagens.get(nome);if(!c){c={};contagens.set(nome,c);}if(pos)c[pos]=(c[pos]||0)+d;totais.set(nome,(totais.get(nome)||0)+d);};
 for(const p of jogadores){if(!ativos(p))continue;const pos=normalizarPosicao(p.posicao);add(p.clubeNome,pos,1);if(p.clubeNome)folhas.set(p.clubeNome,(folhas.get(p.clubeNome)||0)+salario(p));if(pos){if(!porPos.has(pos))porPos.set(pos,[]);porPos.get(pos).push(p);}}
 // Priorizar carências graves. Empates variam por ano, sem favorecer ordem alfabética.
 const ordem=clubes.filter(c=>c.nome!==clubeControlado&&projetos[c.nome]).map(c=>({c,falta:Object.entries(MINIMOS_ELENCO).reduce((s,[p,n])=>s+Math.max(0,n-(contagens.get(c.nome)?.[p]||0)),0)})).sort((a,b)=>b.falta-a.falta||sorteioTransferencia(ano,a.c.nome,'ordem')-sorteioTransferencia(ano,b.c.nome,'ordem'));
 const movidos=new Set(),negocios=[];
 for(const {c} of ordem){
  const projeto=projetos[c.nome],perfil=perfilInstitucionalClube(c.nome);let compras=0;
  const posicoes=Object.keys(MINIMOS_ELENCO).sort((a,b)=>(MINIMOS_ELENCO[b]-(contagens.get(c.nome)?.[b]||0))-(MINIMOS_ELENCO[a]-(contagens.get(c.nome)?.[a]||0)));
  for(const pos of posicoes){
   while((contagens.get(c.nome)?.[pos]||0)<MINIMOS_ELENCO[pos]&&compras<maxCompras&&(totais.get(c.nome)||0)<30){
    let melhor=null,nota=-Infinity;
    for(const p of porPos.get(pos)||[]){
     const origem=p.clubeNome,origemClube=clubesMapa.get(origem);
     if(origem===c.nome||(clubeControlado&&origem===clubeControlado)||p.emprestimo||movidos.has(p.id)||p.movimentos?.some(m=>m.temporada===temporada&&m.de!==m.para&&m.para===origem))continue;
     if(origem&&(!origemClube||!podeLiberarPosicaoIA(p,contagens.get(origem))))continue;
     if(qualidade(p)<c.forca-9||qualidade(p)>c.forca+10||idade(p)>37&&pos!=='GOL')continue;
     if(origemClube&&idade(p)<29&&fatorLiga(c.liga)<fatorLiga(origemClube.liga)*.8)continue;
     const valor=origem?valorTransferenciaMundo(p,c,ano):0,novoSalario=salarioMensalEuro({...p,liga:c.liga});
     const disponivel=Math.max(0,caixa[c.nome]||0),limite=perfil.id==='economico'?.35:.6;
     if(valor>disponivel*limite||(folhas.get(c.nome)||0)+novoSalario>projeto.teto)continue;
     const n=notaReforcoInstitucional(p,c,valor)+sorteioTransferencia(ano,p.id,c.nome,'reforco')*3;
     if(n>nota){nota=n;melhor={p,origem,valor,novoSalario,salarioOrigem:salario(p)};}
    }
    if(!melhor)break;
    const {p,origem,valor,novoSalario,salarioOrigem}=melhor;
    mover(p,c,{tipo:origem?'transferencia':'livre',valor});
    add(origem,pos,-1);add(c.nome,pos,1);
    if(origem)folhas.set(origem,Math.max(0,(folhas.get(origem)||0)-salarioOrigem));
    folhas.set(c.nome,(folhas.get(c.nome)||0)+novoSalario);
    movidos.add(p.id);compras++;negocios.push({id:p.id,de:origem,para:c.nome,posicao:pos,valor});
   }
  }
 }
 return negocios;
}
