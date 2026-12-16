// H7 — disponibilidade experimental de liga. Datas no relógio da edição.
// Parâmetros de balanceamento fictício; não são prognósticos médicos.
const n=x=>Number.isFinite(x);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const arr=x=>Array.isArray(x)?x:[];
const tipos=[{nome:'Desconforto muscular',dias:7},{nome:'Lesão muscular leve',dias:14},{nome:'Entorse',dias:21}];
const dia=d=>Math.floor(d*30+1e-7);
const id=(card,r)=>JSON.stringify([card.ano,card.clube,card.ligaPropria.liga,r.rodada]);
function livro(card){
 const s=card?.saudeH7,h=card?.livroH6;
 if(s?.versao!==1||h?.versao!==1||h.conflito||typeof s.atletaId!=='string'||!s.atletaId||s.atletaId!==h.atletaId||s.ano!==card.ano||h.ano!==card.ano||s.clube!==card.clube||h.clube!==card.clube||!Array.isArray(s.eventos)||!Array.isArray(s.processadas)||s.processadas.some(x=>typeof x!=='string'||!x)||new Set(s.processadas).size!==s.processadas.length)return null;
 if(s.eventos.some((e,i)=>!e||typeof e.id!=='string'||!e.id||typeof e.nome!=='string'||!Number.isSafeInteger(e.inicio)||!Number.isSafeInteger(e.liberacao)||e.liberacao<e.inicio||i>0&&e.inicio<s.eventos[i-1].inicio||!Array.isArray(e.retornos)||e.retornos.length>2||e.retornos.some((r,j)=>!r||typeof r.id!=='string'||!r.id||!Number.isSafeInteger(r.dia)||r.dia<e.liberacao||j>0&&r.dia<e.retornos[j-1].dia||!Number.isSafeInteger(r.minutos)||r.minutos<1||r.minutos>(j===0?45:65))||new Set(e.retornos.map(r=>r.id)).size!==e.retornos.length))return null;
 return s;
}
function transicaoValida(s,depois){
 const d=livro(depois);
 return !!d&&d.atletaId===s.atletaId&&d.ano===s.ano&&d.clube===s.clube&&JSON.stringify(d)===JSON.stringify(s);
}
export function iniciarSaudeH7(c,card){
 if(c?.historia2?.versao!==1||c.historia2.ativo!==true||c.historia2.motorLiga!==1||c.historia2.motorSaude!==1||c.tecnico||c.aposentado||card?.escalacaoH?.atletaId!==c.museuId||card.livroH6?.atletaId!==c.museuId||card.ano!==c.ano||Object.hasOwn(card,'saudeH7'))return card;
 const herdado=herdarSaudeH7(c,card);
 if(card.lesao&&!herdado)return card;
 return {...card,saudeH7:{versao:1,atletaId:c.museuId,ano:card.ano,clube:card.clube,idade:c.idade,cronica:c.flags?.cronica===true,eventos:herdado?[herdado]:[],processadas:[],...(card.lesao?{somenteRetorno:true}:{})}};
}
export function disponibilidadeH7(card,data){
 const s=livro(card);if(!s||!n(data))return null;
 const hoje=dia(data),atual=[...s.eventos].reverse().find(e=>e.inicio<=hoje);
 if(!atual||hoje<atual.inicio)return {situacao:'apto',limite:90,diasRestantes:0,evento:null};
 if(hoje<atual.liberacao)return {situacao:'afastado',limite:0,diasRestantes:atual.liberacao-hoje,evento:atual.nome};
 const retornos=arr(atual.retornos).filter(r=>r.dia<=hoje);
 if(retornos.length<2)return {situacao:'retorno',limite:retornos.length===0?45:65,diasRestantes:0,evento:atual.nome};
 return {situacao:'apto',limite:90,diasRestantes:0,evento:null};
}
export function riscoLesaoH7(card,ctx,minutos){
 const s=livro(card);
 if(!s||s.somenteRetorno||!Number.isInteger(minutos)||minutos<30||minutos>90||ctx?.saude?.situacao!=='apto')return 0;
 const carga=n(ctx.fisico?.carga)?clamp(ctx.fisico.carga,0,1):0;
 const treino=ctx.treino&&!ctx.treino.lacunas&&n(ctx.treino.exposicaoRisco)?clamp(ctx.treino.exposicaoRisco,0,5):0;
 // Lacunas não significam descanso: usar apenas fatores observáveis e risco-base.
 return clamp((.006+carga*.013+treino*.0015+(s.cronica?.004:0)+Math.max(0,(s.idade||16)-30)*.0006)*minutos/90,0,.04);
}
function sorteio(chave){
 let x=2166136261;for(const c of chave)x=Math.imul(x^c.charCodeAt(0),16777619);
 return (x>>>0)/4294967296;
}
export function concluirSaudeH7(antes,depois,r,ctx,{rng}={}){
 const s=livro(antes),l=antes?.ligaPropria;
 if(!s||!transicaoValida(s,depois)||!n(r?.data)||l?.rodadas?.[l.indice]?.rodada!==r.rodada||l.rodadas[l.indice].data!==r.data||depois?.ligaPropria?.indice!==l.indice+1)return depois;
 const chave=id(antes,r);if(s.processadas.includes(chave))return depois;
 const p=arr(depois.livroH6?.partidas).find(p=>p.id===JSON.stringify([antes.ano,'liga','liga|'+l.liga+'|'+r.rodada]));
 if(!p?.ficha||p.data!==r.data)return depois;
 const estado=disponibilidadeH7(antes,r.data),min=p.ficha.minutos;
 if(!estado||!Number.isInteger(min)||min<0||min>estado.limite)return depois;
 let eventos=s.eventos;
 if(estado.situacao==='retorno'&&min>0){
  const ultimo=eventos.at(-1);eventos=[...eventos.slice(0,-1),{...ultimo,retornos:[...arr(ultimo.retornos),{id:chave,dia:dia(r.data),minutos:min}]}];
 }else if(estado.situacao==='apto'&&min>0){
  const risco=riscoLesaoH7(antes,{...ctx,saude:estado},min);
  const u=typeof rng==='function'?rng():sorteio(s.atletaId+'|'+chave+'|lesao');
  if(risco>0&&u<risco){
   const v=typeof rng==='function'?rng():sorteio(s.atletaId+'|'+chave+'|tipo');
   const tipo=tipos[Math.min(2,Math.max(0,Math.floor(v*tipos.length)))];
   eventos=[...eventos,{id:chave,nome:tipo.nome,inicio:dia(r.data),liberacao:dia(r.data)+tipo.dias,retornos:[]}];
  }
 }
 return {...depois,saudeH7:{...s,eventos,processadas:[...s.processadas,chave]}};
}
export function indisponibilidadeMensalH7(card,registros){
 if(!livro(card)||!Array.isArray(registros)||!registros.length||registros.some(p=>!p.ficha))return null;
 return registros.filter(p=>p.ficha.motivoAusencia==='lesao-h7').length/registros.length;
}

// A edição europeia usa meses negativos, a brasileira positivos. Converter
// ao eixo absoluto ano*360 + mês*30; não pressupor uma pré-temporada fixa.
export function herdarSaudeH7(c,card){
 const anterior=arr(c?.temporadas).filter(t=>t?.ano===card.ano-1).at(-1),s=anterior?.saudeH7;
 if(s?.versao!==1||s.atletaId!==c.museuId||s.ano!==anterior.ano||!Array.isArray(s.eventos))return null;
 const e=s.eventos.at(-1);
 if(!e||!n(e.inicio)||!n(e.liberacao)||e.liberacao<e.inicio||typeof e.nome!=='string'||arr(e.retornos).length>=2||arr(e.retornos).some(x=>!n(x?.dia)))return null;
 // Não reconstruir recuperação anterior com datas desconhecidas.
 const inicio=card.calendarioCopas?.dataAtual;
 const liga=card.ligaPropria?.rodadas?.[0]?.data;
 const primeira=[inicio,liga].filter(n).reduce((m,x)=>Math.min(m,x),Infinity);
 if(!n(primeira))return null;
 const deslocamento=(card.ano-anterior.ano)*360;
 const inicioNovo=e.inicio-deslocamento,liberacao=e.liberacao-deslocamento;
 if(inicioNovo>dia(primeira))return null;
 // A liberação por tempo pode ter ocorrido nas férias, mas as duas
 // participações graduais precisam ser comprovadas em campo.
 return {id:e.id,nome:e.nome,inicio:inicioNovo,liberacao,retornos:arr(e.retornos).map(x=>({...x,dia:x.dia-deslocamento})),herdadoDe:anterior.ano};
}
// Copas datadas: afastamento e retorno, sem novo sorteio de lesões.
// Retorno por copa só conta quando uma ficha válida confirma participação.
export function concluirRetornoCopaH7(antes,depois,data,origem){
 const s=livro(antes),h=depois?.livroH6;
 if(!s||!transicaoValida(s,depois)||!n(data)||typeof origem!=='string'||s.processadas.includes(origem))return depois;
 const p=arr(h?.partidas).find(x=>x.id===origem);
 if(!p?.ficha||p.competicao==='liga'||p.data!==data||arr(antes.livroH6.partidas).some(x=>x.id===origem))return depois;
 const d=disponibilidadeH7(antes,data),min=p.ficha.minutos;
 if(!d||!Number.isInteger(min)||min<0||min>d.limite&&d.situacao!=='apto')return depois;
 let eventos=s.eventos;
 if(d.situacao==='retorno'&&min>0){
  const e=eventos.at(-1);eventos=[...eventos.slice(0,-1),{...e,retornos:[...arr(e.retornos),{id:origem,dia:dia(data),minutos:min}]}];
 }
 return {...depois,saudeH7:{...s,eventos,processadas:[...s.processadas,origem]}};
}
