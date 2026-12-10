// Janela de reforços do treinador História v2. Nenhum jogador criado aqui.
import {folhasSalariaisHistoria} from './emprestimoHistoria.js';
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
// Reforços preventivos: não substituem a prioridade de preencher déficits reais.
// Parâmetros de design; a idade e o contrato são sinais, não previsões de saída.
export function necessidadesPreventivasIA(elenco,c){
 const necessidades=[];
 for(const [pos,minimo] of Object.entries(MINIMOS_ELENCO)){
  const atletas=elenco.filter(p=>ativos(p)&&normalizarPosicao(p.posicao)===pos)
   .sort((a,b)=>qualidade(b)-qualidade(a)||String(a.id).localeCompare(String(b.id)));
  if(atletas.length<minimo||atletas.length>minimo+1)continue;
  const melhor=qualidade(atletas[0]),idadeLimite=pos==='GOL'?37:34;
  const risco=p=>idade(p)>=idadeLimite||(Number.isInteger(p.contrato)&&p.contrato<=1)||!!p.emprestimo;
  const nucleo=atletas.slice(0,minimo);
  const ameacas=nucleo.filter(risco).length;
  const sucessor=atletas.some(p=>!risco(p)&&idade(p)<=26&&qualidade(p)>=Math.max(c.forca-5,melhor-5));
  if(melhor<=c.forca-4)necessidades.push({posicao:pos,motivo:'qualidade',melhor,prioridade:10+c.forca-melhor});
  else if(ameacas>0&&!sucessor)necessidades.push({posicao:pos,motivo:'sucessao',melhor,prioridade:ameacas*3+(risco(atletas[0])?3:0)});
 }
 return necessidades.sort((a,b)=>b.prioridade-a.prioridade||a.posicao.localeCompare(b.posicao));
}
function atletaJaMovidoIA(p,temporada){
 return !!p.movimentos?.some(m=>m.temporada===temporada&&m.de!==m.para&&m.para===p.clubeNome);
}

// O callback mover é o mesmo do mercado central: baixa/credita caixa e grava históricos.
export function planejarReforcosTreinadorIA({jogadores,clubes,caixa,projetos,clubeControlado=null,ano,temporada,mover,maxCompras=3,historia=false}){
 const clubesMapa=new Map(clubes.map(c=>[c.nome,c])),contagens=new Map(),folhas=folhasSalariaisHistoria(jogadores,salario),totais=new Map(),porPos=new Map();
 const add=(nome,pos,d)=>{if(!nome)return;let c=contagens.get(nome);if(!c){c={};contagens.set(nome,c);}if(pos)c[pos]=(c[pos]||0)+d;totais.set(nome,(totais.get(nome)||0)+d);};
 for(const p of jogadores){if(!ativos(p))continue;const pos=normalizarPosicao(p.posicao);add(p.clubeNome,pos,1);if(pos){if(!porPos.has(pos))porPos.set(pos,[]);porPos.get(pos).push(p);}}
 // Priorizar carências graves. Empates variam por ano, sem favorecer ordem alfabética.
 const ordem=clubes.filter(c=>c.nome!==clubeControlado&&projetos[c.nome]).map(c=>({c,falta:Object.entries(MINIMOS_ELENCO).reduce((s,[p,n])=>s+Math.max(0,n-(contagens.get(c.nome)?.[p]||0)),0)})).sort((a,b)=>b.falta-a.falta||sorteioTransferencia(ano,a.c.nome,'ordem')-sorteioTransferencia(ano,b.c.nome,'ordem'));
 const movidos=new Set(),negocios=[],comprasPorClube=new Map();
 // História: antes de reforços por posição, evitar insuficiência numérica real.
 // Apenas agentes livres existentes; não consome taxa fictícia nem dispensa terceiros.
 if(historia&&maxCompras>0){
  const livres=jogadores.filter(p=>ativos(p)&&!p.clubeNome&&!p.emprestimo&&p.id!=null&&p.contrato===0&&idade(p)<=40);
  const urgentes=[...ordem].sort((a,b)=>(totais.get(a.c.nome)||0)-(totais.get(b.c.nome)||0));
  for(const {c} of urgentes){
   const projeto=projetos[c.nome];if(!Number.isFinite(projeto.teto)||!Number.isFinite(caixa[c.nome])||caixa[c.nome]<0)continue;
   while((totais.get(c.nome)||0)<11){
    const candidatos=livres.filter(p=>!p.clubeNome&&!movidos.has(String(p.id))&&!atletaJaMovidoIA(p,temporada)&&!p.indisponivel&&!p.suspenso&&!(p.lesao?.jogosRestantes>0)).map(p=>({p,novoSalario:salarioMensalEuro({...p,liga:c.liga}),pos:normalizarPosicao(p.posicao)})).filter(x=>x.pos&&Number.isFinite(x.novoSalario)&&x.novoSalario>0&&(folhas.get(c.nome)||0)+x.novoSalario<=projeto.teto).sort((a,b)=>{
     const falta=x=>Math.max(0,MINIMOS_ELENCO[x.pos]-(contagens.get(c.nome)?.[x.pos]||0));
     return falta(b)-falta(a)||qualidade(b.p)-qualidade(a.p)||a.novoSalario-b.novoSalario||String(a.p.id).localeCompare(String(b.p.id));
    });
    const melhor=candidatos[0];if(!melhor)break;
    const {p,pos,novoSalario}=melhor;
    mover(p,c,{tipo:'livre',valor:0});add(c.nome,pos,1);folhas.set(c.nome,(folhas.get(c.nome)||0)+novoSalario);
    movidos.add(String(p.id));comprasPorClube.set(c.nome,(comprasPorClube.get(c.nome)||0)+1);negocios.push({id:p.id,de:null,para:c.nome,posicao:pos,valor:0,motivo:'emergencia-numerica'});
   }
  }
 }
 for(const {c} of ordem){
  const projeto=projetos[c.nome],perfil=perfilInstitucionalClube(c.nome);let compras=comprasPorClube.get(c.nome)||0;
  const posicoes=Object.keys(MINIMOS_ELENCO).sort((a,b)=>(MINIMOS_ELENCO[b]-(contagens.get(c.nome)?.[b]||0))-(MINIMOS_ELENCO[a]-(contagens.get(c.nome)?.[a]||0)));
  for(const pos of posicoes){
   while((contagens.get(c.nome)?.[pos]||0)<MINIMOS_ELENCO[pos]&&compras<maxCompras&&(totais.get(c.nome)||0)<30){
    let melhor=null,nota=-Infinity;
    for(const p of porPos.get(pos)||[]){
     const origem=p.clubeNome,origemClube=clubesMapa.get(origem);
     if(origem===c.nome||(clubeControlado&&origem===clubeControlado)||p.emprestimo||movidos.has(String(p.id))||atletaJaMovidoIA(p,temporada))continue;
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
    movidos.add(String(p.id));compras++;negocios.push({id:p.id,de:origem,para:c.nome,posicao:pos,valor});
   }
  }
  comprasPorClube.set(c.nome,compras);
 }
 // Segunda passagem: todos os clubes já tiveram oportunidade de preencher vagas.
 // No máximo um reforço preventivo por clube e apenas com mínimos completos.
 const elencos=new Map();
 for(const p of jogadores){if(!ativos(p)||!p.clubeNome)continue;if(!elencos.has(p.clubeNome))elencos.set(p.clubeNome,[]);elencos.get(p.clubeNome).push(p);}
 for(const {c} of ordem){
  if((comprasPorClube.get(c.nome)||0)>=maxCompras||(totais.get(c.nome)||0)>=30)continue;
  if(Object.entries(MINIMOS_ELENCO).some(([p,n])=>(contagens.get(c.nome)?.[p]||0)<n))continue;
  const projeto=projetos[c.nome],perfil=perfilInstitucionalClube(c.nome);
  const disponivel=Math.max(0,caixa[c.nome]||0),limite=perfil.id==='economico'?.15:.25;
  if(!Number.isFinite(projeto.teto))continue;
  const necessidades=necessidadesPreventivasIA(elencos.get(c.nome)||[],c);
  for(const necessidade of necessidades){
   const {posicao:pos,motivo,melhor:referencia}=necessidade;
   let melhor=null,nota=-Infinity;
   for(const p of porPos.get(pos)||[]){
    const origem=p.clubeNome,origemClube=clubesMapa.get(origem),q=qualidade(p),a=idade(p);
    if(origem===c.nome||(clubeControlado&&origem===clubeControlado)||p.emprestimo||movidos.has(String(p.id))||atletaJaMovidoIA(p,temporada))continue;
    if(origem&&(!origemClube||!podeLiberarPosicaoIA(p,contagens.get(origem))))continue;
    if(!Number.isFinite(p.ovr)||q<c.forca-5||q>c.forca+10)continue;
    if(motivo==='sucessao'?(a>26||q<referencia-5):(a>(pos==='GOL'?36:32)||q<referencia+3))continue;
    if(origemClube&&a<29&&fatorLiga(c.liga)<fatorLiga(origemClube.liga)*.8)continue;
    const valor=origem?valorTransferenciaMundo(p,c,ano):0,novoSalario=salarioMensalEuro({...p,liga:c.liga});
    if(valor>disponivel*limite||(folhas.get(c.nome)||0)+novoSalario>projeto.teto)continue;
    // Não compromete a última margem de folha com contratação preventiva.
    if((folhas.get(c.nome)||0)+novoSalario>projeto.teto*.95)continue;
    const n=notaReforcoInstitucional(p,c,valor)+(motivo==='sucessao'?(26-a)*.4:0)+sorteioTransferencia(ano,p.id,c.nome,'preventivo')*2;
    if(n>nota){nota=n;melhor={p,origem,valor,novoSalario,salarioOrigem:salario(p)};}
   }
   if(!melhor)continue;
   const {p,origem,valor,novoSalario,salarioOrigem}=melhor;
   mover(p,c,{tipo:origem?'transferencia':'livre',valor});
   add(origem,pos,-1);add(c.nome,pos,1);
   if(origem){folhas.set(origem,Math.max(0,(folhas.get(origem)||0)-salarioOrigem));elencos.set(origem,(elencos.get(origem)||[]).filter(j=>j!==p));}
   folhas.set(c.nome,(folhas.get(c.nome)||0)+novoSalario);
   if(!elencos.has(c.nome))elencos.set(c.nome,[]);elencos.get(c.nome).push(p);
   movidos.add(String(p.id));negocios.push({id:p.id,de:origem,para:c.nome,posicao:pos,valor,motivo});
   break;
  }
 }
 return negocios;
}
