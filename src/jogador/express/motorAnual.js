// Núcleo experimental do Express. Sem imports do História, sem calendário
// persistido, sem elencos mundiais e sem efeitos colaterais no save.
import {placarMotorTecnico,atualizarFormaTecnico} from '../../simulacao/motorPartidaTecnico.js';
const limite=(x,a,b)=>Math.max(a,Math.min(b,x));
export function rngExpress(semente){
 let h=2166136261;
 for(const ch of String(semente))h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;
 return ()=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h/4294967296;};
}
function poisson(lambda,rng){
 const lim=Math.exp(-lambda);let p=1,n=0;
 do{n++;p*=rng();}while(p>lim);
 return n-1;
}
function validarClubes(clubes){
 if(!Array.isArray(clubes)||clubes.length<2||new Set(clubes.map(c=>c.nome)).size!==clubes.length||
 clubes.some(c=>!c.nome||!Number.isFinite(c.forca)||c.forca<10||c.forca>99))throw new Error('Catálogo de clubes inválido.');
}
function placar(a,b,rng,mando=0){
 if(a.motorTecnico===2&&b.motorTecnico===2){const p=placarMotorTecnico(a,b,mando,rng);return [p.pro,p.contra];}
 const delta=a.forca-b.forca;
 const gp=poisson(limite(1.3*Math.exp(delta*.025+mando),.25,4.5),rng);
 const gc=poisson(limite(1.3*Math.exp(-delta*.025-mando),.25,4.5),rng);
 return [gp,gc];
}
function linha(c){return {nome:c.nome,forca:c.forca,...(c.motorTecnico===2?{motorTecnico:2,ataque:c.ataque,defesa:c.defesa,estilo:c.estilo,ajuste:c.ajuste}:{}),jogos:0,vitorias:0,empates:0,derrotas:0,golsPro:0,golsContra:0,cleanSheets:0,pontos:0};}
function registrar(t,gp,gc){t.jogos++;t.golsPro+=gp;t.golsContra+=gc;t.cleanSheets+=Number(gc===0);if(gp>gc){t.vitorias++;t.pontos+=3;}else if(gp===gc){t.empates++;t.pontos++;}else t.derrotas++;}
/** Pontos corridos em memória: nenhum evento de partida é salvo ou exibido.
 * Turnos e desempates são parâmetros do futuro catálogo de regulamentos.
 * O padrão é ida e volta, pontos, vitórias, saldo e gols pró.
 */
export function simularLigaExpress({clubes,semente,turnos=2,criterios=['pontos','vitorias','saldo','golsPro'],usuario=null}){
 validarClubes(clubes);const partidas=[];
 if(!Number.isInteger(turnos)||turnos<1||turnos>4)throw new Error('Turnos inválidos.');
 if(criterios.some(c=>!['pontos','vitorias','saldo','golsPro'].includes(c)))throw new Error('Desempate inválido.');
 const rng=rngExpress(semente), ordenados=[...clubes].sort((a,b)=>a.nome.localeCompare(b.nome)), tabela=ordenados.map(linha);
 const tecnico=ordenados.every(c=>c.motorTecnico===2),formas=ordenados.map(()=>0);
 for(let t=0;t<turnos;t++)for(let i=0;i<ordenados.length;i++)for(let j=i+1;j<ordenados.length;j++){
   const casa=(t+i+j)%2===0?i:j,fora=casa===i?j:i;
   const a=tecnico?{...ordenados[casa],forma:formas[casa]}:ordenados[casa],b=tecnico?{...ordenados[fora],forma:formas[fora]}:ordenados[fora];
   const [gp,gc]=placar(a,b,rng,.13);
   if(tecnico){formas[casa]=atualizarFormaTecnico(formas[casa],gp,gc);formas[fora]=atualizarFormaTecnico(formas[fora],gc,gp);}
   registrar(tabela[casa],gp,gc);registrar(tabela[fora],gc,gp);
   if(usuario&&ordenados[fora].nome===usuario)partidas.push({adversario:ordenados[casa].nome,fora:true,golsPro:gc,golsContra:gp});
 }
 const classificacao=tabela.map(t=>({...t,saldo:t.golsPro-t.golsContra,desempate:rng()}))
 .sort((a,b)=>{for(const k of criterios){if(a[k]!==b[k])return b[k]-a[k];}return a.desempate-b.desempate;})
 .map(({desempate,...t},i)=>({...t,posicao:i+1}));
 return {campeao:classificacao[0].nome,classificacao,...(usuario?{partidas}:{})};
}
/** Mata-mata em campo neutro. Entrada já classificada (2^n equipes).
 * Não substitui grupos, pré-fases ou ida/volta oficiais: adaptadores futuros
 * montam essas etapas. O campeão é sempre o vencedor da última partida.
 */
export function simularMataMataExpress({clubes,semente,usuario}){
 validarClubes(clubes);
 if((clubes.length&(clubes.length-1))!==0)throw new Error('Chave não é potência de dois.');
 const rng=rngExpress(semente),campanha=[];
 let vivos=[...clubes].sort((a,b)=>a.nome.localeCompare(b.nome));
 for(let i=vivos.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[vivos[i],vivos[j]]=[vivos[j],vivos[i]];}
 let vice=null;
 while(vivos.length>1){
   const proximos=[];
   for(let i=0;i<vivos.length;i+=2){
     const a=vivos[i],b=vivos[i+1],[gp,gc]=placar(a,b,rng);
     const penaltis=gp===gc;
     const aVence=penaltis?rng()<limite(.5+(a.forca-b.forca)*.004,.30,.70):gp>gc;
     const vencedor=aVence?a:b,perdedor=aVence?b:a;
     if(vivos.length===2)vice=perdedor.nome;
     if(a.nome===usuario||b.nome===usuario)campanha.push({fase:vivos.length,adversario:a.nome===usuario?b.nome:a.nome,golsPro:a.nome===usuario?gp:gc,golsContra:a.nome===usuario?gc:gp,penaltis,venceu:vencedor.nome===usuario});
     proximos.push(vencedor);
   }
   vivos=proximos;
 }
 return {campeao:vivos[0].nome,vice,campanha};
}
