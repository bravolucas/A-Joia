// Regulamentos resumidos do Express, baseados em docs/auditoria-regulamentos-2026.md.
// Não certifica sorteios oficiais, desempates completos nem eliminatórias. Participantes são entradas.
import {rngExpress} from './motorAnual.js';
import {potesPaulista,calendarioPaulista,paresPaulista} from '../../competicoes/paulista.js';
import {placarMotorTecnico} from '../../simulacao/motorPartidaTecnico.js';
function limitar(x,a,b){return Math.max(a,Math.min(b,x));}

function poisson(lambda,rng){let p=1,n=0;do{n++;p*=rng();}while(p>Math.exp(-lambda));return n-1;}

function validar(equipes,n){if(!Array.isArray(equipes)||(n!=null&&equipes.length!==n)||new Set(equipes.map(x=>x.nome)).size!==equipes.length||equipes.some(x=>!x.nome||!Number.isFinite(x.forca)||x.forca<10||x.forca>99))throw Error('Participantes inválidos.');}

function embaralhar(equipes,rng){const a=[...equipes].sort((x,y)=>x.nome.localeCompare(y.nome));for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

function partida(a,b,rng,mando=0){if(a.motorTecnico===2&&b.motorTecnico===2){const p=placarMotorTecnico(a,b,mando,rng);return {a:a.nome,b:b.nome,ga:p.pro,gb:p.contra};}const d=(a.forca-b.forca)*.025;return {a:a.nome,b:b.nome,ga:poisson(limitar(1.3*Math.exp(d+mando),.25,4.5),rng),gb:poisson(limitar(1.3*Math.exp(-d-mando),.25,4.5),rng)};}

function tabelaDe(equipes,jogos,rng,criterios=['pontos','saldo','golsPro']){
 const map=new Map(equipes.map(e=>[e.nome,{...e,jogos:0,vitorias:0,empates:0,derrotas:0,pontos:0,golsPro:0,golsContra:0,cleanSheets:0,saldo:0,sorte:rng()}]));
 for(const j of jogos){for(const [nome,gp,gc] of [[j.a,j.ga,j.gb],[j.b,j.gb,j.ga]]){const t=map.get(nome);if(!t)throw Error('Partida fora do grupo.');t.jogos++;t.golsPro+=gp;t.golsContra+=gc;t.saldo+=gp-gc;t.cleanSheets+=Number(gc===0);if(gp>gc){t.pontos+=3;t.vitorias++;}else if(gp===gc){t.pontos++;t.empates++;}else t.derrotas++;}}
 return [...map.values()].sort((a,b)=>{for(const k of criterios){if(a[k]!==b[k])return b[k]-a[k];}return a.sorte-b.sorte;}).map(({sorte,...t},i)=>({...t,posicao:i+1}));
}

export function confronto(a,b,rng,{pernas=1,melhorCampanha=false}={}){
 const jogos=pernas===2?[partida(b,a,rng,.13),partida(a,b,rng,.13)]:[partida(a,b,rng)];
 const ga=pernas===2?jogos[0].gb+jogos[1].ga:jogos[0].ga,gb=pernas===2?jogos[0].ga+jogos[1].gb:jogos[0].gb;
 const pontos=(x,y)=>x>y?3:x===y?1:0;
 const pa=pernas===2?pontos(jogos[0].gb,jogos[0].ga)+pontos(jogos[1].ga,jogos[1].gb):0;
 const pb=pernas===2?pontos(jogos[0].ga,jogos[0].gb)+pontos(jogos[1].gb,jogos[1].ga):0;
 const penaltis=ga===gb&&!melhorCampanha;
 const venceA=melhorCampanha&&pa!==pb?pa>pb:ga!==gb?ga>gb:melhorCampanha||rng()<limitar(.5+(a.forca-b.forca)*.004,.3,.7);
 return {vencedor:venceA?a:b,perdedor:venceA?b:a,jogos,penaltis};
}

function mataMata(equipes,rng,pernas=()=>1){
 let vivos=equipes.slice(),vice=null;const jogos=[],fases=[];
 if(vivos.length<2||(vivos.length&(vivos.length-1))!==0)throw Error('Chave inválida.');
 while(vivos.length>1){const n=vivos.length,proximos=[],eliminados=[];for(let i=0;i<n;i+=2){const r=confronto(vivos[i],vivos[i+1],rng,{pernas:pernas(n)});proximos.push(r.vencedor);eliminados.push(r.perdedor.nome);jogos.push(...r.jogos);if(n===2)vice=r.perdedor.nome;}fases.push({tamanho:n,classificados:proximos.map(x=>x.nome),eliminados});vivos=proximos;}
 return {campeao:vivos[0].nome,vice,jogos,fases};
}

function resumoUsuario(jogos,usuario){const partidas=jogos.filter(j=>j.a===usuario||j.b===usuario);return {jogos:partidas.length,golsPro:partidas.reduce((s,j)=>s+(j.a===usuario?j.ga:j.gb),0),golsContra:partidas.reduce((s,j)=>s+(j.a===usuario?j.gb:j.ga),0),cleanSheets:partidas.filter(j=>(j.a===usuario?j.gb:j.ga)===0).length};}

/** Decisão em jogo único e campo neutro, com pênaltis no empate. */
export function finalUnicaExpress({equipes,semente,usuario,nome}){
 validar(equipes,2);
 const r=confronto(...equipes,rngExpress(semente));
 return {nome,campeao:r.vencedor.nome,vice:r.perdedor.nome,estatisticas:Object.fromEntries(equipes.map(e=>[e.nome,{nome,...resumoUsuario(r.jogos,e.nome)}])),usuario:resumoUsuario(r.jogos,usuario)};
}

export function gruposExpress({equipes,semente,usuario,tamanho=4,avancam=2,terceiros=0,turnos=1,pernasMata=1,nome='Copa',detalhar=false}){
 validar(equipes);
 if(!Number.isInteger(tamanho)||tamanho<3||equipes.length%tamanho||![1,2].includes(turnos)||avancam!==2)throw Error('Formato de grupos inválido.');
 const rng=rngExpress(semente),n=equipes.length/tamanho;
 if(!Number.isInteger(terceiros)||terceiros<0||terceiros>n)throw Error('Terceiros inválidos.');
 const ordenadas=[...equipes].sort((a,b)=>b.forca-a.forca||a.nome.localeCompare(b.nome));
 const grupos=Array.from({length:n},()=>[]);
 for(let i=0;i<tamanho;i++){const pote=embaralhar(ordenadas.slice(i*n,(i+1)*n),rng);pote.forEach((e,j)=>grupos[j].push(e));}
 const jogos=[],tabelas=grupos.map(g=>{const js=[];for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){js.push(partida(g[i],g[j],rng,turnos===2?.13:0));if(turnos===2)js.push(partida(g[j],g[i],rng,.13));}jogos.push(...js);return tabelaDe(g,js,rng);});
 const melhoresTerceiros=tabelas.map(t=>t[2]).sort((a,b)=>b.pontos-a.pontos||b.saldo-a.saldo||b.golsPro-a.golsPro||b.vitorias-a.vitorias||a.nome.localeCompare(b.nome)).slice(0,terceiros);
 const classificados=[...tabelas.flatMap(t=>t.slice(0,avancam)),...melhoresTerceiros];
 const mata=mataMata(embaralhar(classificados,rng),rng,n=>n===2?1:pernasMata);
 const faseUsuario=mata.campeao===usuario?'Campeão':mata.vice===usuario?'Vice-campeão':mata.fases.find(f=>f.eliminados.includes(usuario))?.tamanho||'Fase de grupos';
 return {nome,campeao:mata.campeao,vice:mata.vice,classificados:classificados.map(x=>x.nome),melhoresTerceiros:melhoresTerceiros.map(x=>x.nome),grupos:tabelas,fases:mata.fases,faseUsuario,usuario:resumoUsuario([...jogos,...mata.jogos],usuario),...(detalhar?{partidas:[...jogos,...mata.jogos]}:{})};
}

export function copaMundoExpress({equipes,semente,usuario,detalhar=false}){validar(equipes,48);return gruposExpress({equipes,semente,usuario,terceiros:8,nome:'Copa do Mundo',detalhar});}

export function faseLigaUefaExpress({equipes,semente,usuario,nome='Champions League'}){
 validar(equipes,36);const rng=rngExpress(semente),lista=embaralhar(equipes,rng),rodadas=nome==='Conference League'?6:8,jogos=[];
 // Grafo circular: adversários distintos, metade em casa, metade fora; não reproduz potes UEFA.
 for(let d=1;d<=rodadas/2;d++)for(let i=0;i<36;i++)jogos.push(partida(lista[i],lista[(i+d)%36],rng,.13));
 const tabela=tabelaDe(lista,jogos,rng),playoff=[],classificados=tabela.slice(0,8);
 for(let i=0;i<8;i++){const r=confronto(tabela[8+i],tabela[23-i],rng,{pernas:2});classificados.push(r.vencedor);jogos.push(...r.jogos);playoff.push({classificado:r.vencedor.nome,eliminado:r.perdedor.nome});}
 const mata=mataMata(embaralhar(classificados,rng),rng,n=>n===2?1:2);
 const faseUsuario=mata.campeao===usuario?'Campeão':mata.vice===usuario?'Vice-campeão':mata.fases.find(f=>f.eliminados.includes(usuario))?.tamanho||(playoff.some(p=>p.eliminado===usuario)?'Playoff':'Fase de liga');
 return {nome,campeao:mata.campeao,vice:mata.vice,tabela,playoff,classificados:classificados.map(x=>x.nome),fases:mata.fases,faseUsuario,usuario:resumoUsuario([...jogos,...mata.jogos],usuario)};
}

export function playoffSerieBExpress({classificacao,semente,usuario}){
 validar(classificacao,20);const rng=rngExpress(semente),diretos=classificacao.slice(0,2).map(x=>x.nome),confrontos=[[2,5],[3,4]].map(([i,j])=>confronto(classificacao[i],classificacao[j],rng,{pernas:2,melhorCampanha:true}));
 return {promovidos:[...diretos,...confrontos.map(c=>c.vencedor.nome)],diretos,confrontos:confrontos.map(c=>({classificado:c.vencedor.nome,eliminado:c.perdedor.nome,jogos:c.jogos})),usuario:resumoUsuario(confrontos.flatMap(c=>c.jogos),usuario)};
}

export function convocacaoExpress({perfil,forcaSelecao,ultima={},semente}){
 if(perfil.idade<18||perfil.idade>=40||!Number.isFinite(forcaSelecao))return false;
 const rng=rngExpress(`${semente}|convocacao`),nota=ultima.nota??6.5;
 const chance=limitar(.43+(perfil.ovr-forcaSelecao+3)*.065+(nota-6.5)*.09+(ultima.jogos>=25?.08:-.12),.005,.97);
 return rng()<chance;
}

export function temporadaSelecaoExpress({ano,perfil,selecao,equipes,ultima={},semente}){
 if(!selecao||ano%4!==2)return null;
 validar(equipes,48);
 const convocado=equipes.some(x=>x.nome===selecao.nome)&&convocacaoExpress({perfil,forcaSelecao:selecao.forca,ultima,semente});
 const resultado=copaMundoExpress({equipes,semente,usuario:convocado?selecao.nome:null});
 return {nome:resultado.nome,convocado,classificada:equipes.some(x=>x.nome===selecao.nome),campeao:resultado.campeao,vice:resultado.vice,titulo:convocado&&resultado.campeao===selecao.nome,resultado:convocado?resultado.faseUsuario:null,usuario:resultado.usuario};
}

// Copa doméstica compacta: todos os clubes do catálogo nacional entram.
// Os byes são distribuídos por força para completar a chave, não por vagas oficiais.
// O número de pernas acompanha a etapa equivalente no regulamento auditado.
export function copaNacionalExpress({equipes,semente,usuario,nome='Copa'}){
 validar(equipes);
 if(equipes.length<2)throw Error('Copa sem participantes suficientes.');
 const rng=rngExpress(semente),n=equipes.length,base=2**Math.floor(Math.log2(n));
 const ordenadas=[...equipes].sort((a,b)=>b.forca-a.forca||a.nome.localeCompare(b.nome));
 const preliminares=[],jogos=[],eliminados=[];
 const byes=ordenadas.slice(0,2*base-n);
 const previa=embaralhar(ordenadas.slice(byes.length),rng);
 for(let i=0;i<previa.length;i+=2){
  const r=confronto(previa[i],previa[i+1],rng);
  preliminares.push(r.vencedor);eliminados.push(r.perdedor.nome);jogos.push(...r.jogos);
 }
 const vivos=embaralhar([...byes,...preliminares],rng);
 const pernas=t=>nome==='Copa do Brasil'&&t>=4&&t<=32||nome==='Coppa Italia'&&t===4||nome==='Copa del Rey'&&t===4?2:1;
 const mata=mataMata(vivos,rng,pernas);
 jogos.push(...mata.jogos);
 const faseUsuario=mata.campeao===usuario?'Campeão':mata.vice===usuario?'Vice-campeão':eliminados.includes(usuario)?'Fase preliminar':mata.fases.find(f=>f.eliminados.includes(usuario))?.tamanho||null;
 const estatisticas=Object.fromEntries(equipes.map(e=>[e.nome,{nome,...resumoUsuario(jogos,e.nome)}]));
 return {nome,campeao:mata.campeao,vice:mata.vice,participantes:equipes.map(e=>e.nome),eliminadosPrevia:eliminados,fases:mata.fases,faseUsuario,usuario:estatisticas[usuario]||resumoUsuario(jogos,null),estatisticas,formato:'catalogo-reduzido'};
}


// Estadual compacto: usa o mesmo catálogo e calendário paulista do restante do jogo,
// sem persistir partidas individuais. Demais regulamentos são adaptações regionais.
export function estadualExpress({equipes,semente,usuario,nome,estado,ano}){
 validar(equipes);
 const rng=rngExpress(semente), mapa=new Map(equipes.map(e=>[e.nome,e]));
 if(!mapa.has(usuario)||equipes.length<2||equipes.some(e=>e.estado!==estado))throw Error('Participantes estaduais inválidos.');
 const paulista=estado==='SP'&&ano>=2026&&equipes.length>=16;
 const ordenadas=[...equipes].sort((a,b)=>b.forca-a.forca||a.nome.localeCompare(b.nome));
 const times=paulista?potesPaulista(ordenadas,usuario,ano,rng).flat():[mapa.get(usuario),...ordenadas.filter(e=>e.nome!==usuario).slice(0,7)];
 const jogos=[];
 if(paulista){
  // O sorteio de potes é realizado uma única vez: os quatro blocos são preservados.
  const potes=Array.from({length:4},(_,i)=>times.slice(i*4,i*4+4));
  for(const {casa,fora} of calendarioPaulista(potes,rng).flat())jogos.push(partida(mapa.get(casa),mapa.get(fora),rng,.13));
 }else{
  for(let i=0;i<times.length;i++)for(let j=i+1;j<times.length;j++)jogos.push(partida(times[i],times[j],rng));
 }
 const tabela=tabelaDe(times,jogos,rng,['pontos','vitorias','saldo','golsPro']);
 const classificados=tabela.slice(0,paulista?8:times.length>=4?4:2);
 let vivos=classificados,vice=null;
 const fases=[];
 while(vivos.length>1){
  const n=vivos.length,pares=paresPaulista(vivos.map(e=>e.nome)),proximos=[],eliminados=[];
  for(let i=0;i<pares.length;i+=2){
   const a=mapa.get(pares[i]),b=mapa.get(pares[i+1]);
   const r=confronto(a,b,rng,{pernas:n===2?2:1});
   jogos.push(...r.jogos);proximos.push(r.vencedor.nome);eliminados.push(r.perdedor.nome);
   if(n===2)vice=r.perdedor.nome;
  }
  fases.push({tamanho:n,classificados:proximos,eliminados});
  vivos=tabela.filter(e=>proximos.includes(e.nome));
 }
 const campeao=vivos[0].nome;
 const faseUsuario=campeao===usuario?'Campeão':vice===usuario?'Vice-campeão':fases.find(f=>f.eliminados.includes(usuario))?.tamanho||'Primeira fase';
 const estatisticas=Object.fromEntries(times.map(e=>[e.nome,{nome,...resumoUsuario(jogos,e.nome)}]));
 return {nome,estado,campeao,vice,faseUsuario,participantes:times.map(e=>e.nome),fases,usuario:estatisticas[usuario],estatisticas,formato:paulista?'paulista-a1':'regional-resumido'};
}
