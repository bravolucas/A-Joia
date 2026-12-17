// Credenciais fictícias de A JOIA. Não representam licenças federativas
// reais, não concedem bônus esportivos e nunca impedem candidatura.
export const CREDENCIAIS_F11=Object.freeze([
 Object.freeze({id:'credencial-f11-base',categoria:'formacao',nome:'Credencial A Joia · Inicial',descricao:'Certificação simulada: 1 ano de formação e 1 ano com campanha concluída. Sem bônus de OVR.',anosFormacao:1,anosExperiencia:1,meses:2,minimo:10,unicaNaCarreira:true}),
 Object.freeze({id:'credencial-f11-avancada',categoria:'formacao',nome:'Credencial A Joia · Avançada',descricao:'Certificação simulada: credencial Inicial, 2 anos de formação e 3 anos com campanhas concluídas. Sem bônus de OVR.',anosFormacao:2,anosExperiencia:3,meses:3,minimo:20,unicaNaCarreira:true}),
 Object.freeze({id:'credencial-f11-elite',categoria:'formacao',nome:'Credencial A Joia · Elite',descricao:'Certificação simulada: credencial Avançada, 3 anos de formação e 6 anos com campanhas concluídas. Sem bônus de OVR.',anosFormacao:3,anosExperiencia:6,meses:4,minimo:30,unicaNaCarreira:true})
]);
const historiaF11=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2;
const anoValidoF11=(ano,t)=>Number.isSafeInteger(ano)&&Number.isSafeInteger(t.ano)&&ano<=t.ano;
export function credenciaisProfissionaisF11(t){
 if(!historiaF11(t))return null;
 const compras=Array.isArray(t.carteiraTecnico?.compras)?t.carteiraTecnico.compras:[];
 const formacao=new Set();
 for(const a of compras)if(a?.id==='licenca'&&anoValidoF11(a.ano,t))formacao.add(a.ano);
 for(const a of t.anoSabatico||[])if(a?.escolha==='curso'&&anoValidoF11(a.ano,t))formacao.add(a.ano);
 const experiencia=new Set();
 for(const a of t.temporadas||[]){
  if(!a||!Number.isSafeInteger(a.ano)||a.ano>=t.ano||typeof a.clube!=='string'||!a.clube.trim()||a.interrompida||a.pediuDemissao||a.avaliacaoDiretoria?.pendente||a.avaliacaoSelecaoPendente)continue;
  if(Number.isSafeInteger(a.jogos)&&a.jogos>0)experiencia.add(a.ano);
 }
 const obtidas=new Map();let ultimo=-Infinity;
 for(const a of compras){
  const nivel=CREDENCIAIS_F11[obtidas.size];
  if(nivel&&a?.id===nivel.id&&anoValidoF11(a.ano,t)&&a.ano>ultimo){obtidas.set(a.id,a.ano);ultimo=a.ano;}
 }
 const niveis=CREDENCIAIS_F11.map((n,i)=>({...n,obtida:obtidas.has(n.id),anoObtencao:obtidas.get(n.id)??null,impedimento:obtidas.has(n.id)?'Credencial já obtida':i!==obtidas.size?'Obtenha a credencial anterior':ultimo===t.ano?'Uma credencial por temporada':formacao.size<n.anosFormacao?'Formação insuficiente':experiencia.size<n.anosExperiencia?'Experiência insuficiente':null}));
 return {anosFormacao:formacao.size,anosExperiencia:experiencia.size,niveis,atual:niveis.filter(n=>n.obtida).at(-1)?.id??null};
}
export function impedimentoCredencialF11(t,id){
 if(!CREDENCIAIS_F11.some(n=>n.id===id))return null;
 if(historiaF11(t)&&(!Number.isSafeInteger(t.ano)||t.ano<1))return 'Ano da carreira inválido';
 const r=credenciaisProfissionaisF11(t);return r?r.niveis.find(n=>n.id===id).impedimento:'Disponível apenas no Modo História V2';
}
