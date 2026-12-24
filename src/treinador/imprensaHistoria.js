// Notícias locais derivadas de partidas oficiais; não inventa eventos,
// jornalistas ou declarações reais. Entrevistas são escolhas da simulação.
import {VEICULOS_H10,rotuloRelacaoH10} from '../jogador/historia2/coberturaImprensaH10.js';
const habilitado=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&!!t.clube&&!t.demitido&&!t.desempregado&&!t.aposentado;
const clamp=n=>Math.max(0,Math.min(100,n));
export function partidasImprensaHistoria(t){
 if(!habilitado(t))return [];
 const vistos=new Set(),jogos=[];
 for(const j of Array.isArray(t.calendarioRecentes)?t.calendarioRecentes:[]){
  if(!j?.partidaId||j.finalPendente||j.wo||vistos.has(String(j.partidaId))||j.ano!==t.ano||j.agregado||j.escalacao?.clube!==t.clube||![j.casa,j.fora].includes(t.clube)||j.casa===j.fora||!Number.isInteger(j.golsCasa)||!Number.isInteger(j.golsFora)||j.golsCasa<0||j.golsFora<0)continue;
  vistos.add(String(j.partidaId));
  const casa=j.casa===t.clube,pro=casa?j.golsCasa:j.golsFora,contra=casa?j.golsFora:j.golsCasa;
  jogos.push({id:j.partidaId,adversario:casa?j.fora:j.casa,pro,contra,resultado:pro>contra?'V':pro<contra?'D':'E',competicao:j.competicao||'Partida',data:j.data});
 }
 return jogos;
}
export function painelImprensaHistoria(t){
 if(!habilitado(t))return null;
 const jogos=partidasImprensaHistoria(t),recentes=jogos.slice(0,5),ult=recentes[0];
 const vitorias=recentes.filter(j=>j.resultado==='V').length,derrotas=recentes.filter(j=>j.resultado==='D').length;
 const torcida=clamp(Number.isFinite(t.torcida)?t.torcida:55),diretoria=clamp(Number.isFinite(t.diretoria)?t.diretoria:60);
 const pressao=Math.round((100-diretoria)*.58+(100-torcida)*.42);
 const s=t.imprensaHistoria,respostas=s?.clube===t.clube&&s.ano===t.ano&&Array.isArray(s.respostas)?s.respostas:[];
 const tema=recentes.length>=3&&derrotas>=3?'crise':recentes.length>=3&&vitorias>=3?'boa-fase':ult?.pro-ult?.contra>=3?'goleada':ult?.contra-ult?.pro>=3?'derrota-ampla':null;
 const bloqueio=jogos.slice(0,3).some(j=>respostas.some(r=>r&&String(r.id)===String(j.id)));
 const entrevista=ult&&tema&&!bloqueio&&respostas.length<32&&t.fase==='calendario'&&!t.partidaManualHistoria&&!t.copasEmJogo?.pausa&&!t.resultadoLigaPendente?{id:ult.id,tema,pergunta:tema==='crise'?'Como o treinador pretende reagir à sequência de derrotas?':tema==='boa-fase'?'Como manter o desempenho recente?':tema==='goleada'?'Qual o significado dessa vitória expressiva?':'Como o elenco vai responder a essa derrota?'}:null;
 const noticias=recentes.map(j=>({...j,titulo:t.clube+' '+(j.resultado==='V'?'vence':j.resultado==='D'?'perde para':'empata com')+' '+j.adversario+' por '+j.pro+' × '+j.contra}));
 return {pressao,torcida,diretoria,vitorias,derrotas,jogos:recentes.length,noticias,entrevista,respostas};
}
export const RESPOSTAS_IMPRENSA_HISTORIA=Object.freeze([
 {id:'responsabilidade',nome:'Assumir a responsabilidade',texto:'O resultado é responsabilidade do nosso trabalho. Vamos corrigir os erros.'},
 {id:'grupo',nome:'Valorizar o grupo',texto:'Confio no elenco. Nosso foco está na próxima partida.'},
 {id:'cautela',nome:'Manter os pés no chão',texto:'Não podemos tirar conclusões de poucos jogos. Seguiremos trabalhando.'}
]);
export function responderImprensaHistoria(c,opcao,ctx={}){
 const t=c?.tecnico,p=painelImprensaHistoria(t),e=p?.entrevista;
 if(!e||ctx.clube!==t.clube||ctx.ano!==t.ano||ctx.id!==e.id||!RESPOSTAS_IMPRENSA_HISTORIA.some(r=>r.id===opcao))throw Error('Entrevista indisponível ou desatualizada.');
 const crise=['crise','derrota-ampla'].includes(e.tema);
 const delta=opcao==='responsabilidade'?(crise?{torcida:2,moral:0}:{torcida:0,moral:0}):opcao==='grupo'?{torcida:crise?-1:1,moral:1}:{torcida:crise?0:1,moral:0};
 const resposta={id:e.id,tema:e.tema,opcao,delta};
 return {...c,tecnico:{...t,torcida:clamp(p.torcida+delta.torcida),moral:clamp((Number.isFinite(t.moral)?t.moral:50)+delta.moral),imprensaHistoria:{versao:1,clube:t.clube,ano:t.ano,respostas:[...p.respostas,resposta]}}};
}

// Veículos com viés (os mesmos da História do jogador) acompanham o técnico na temporada:
// a relação se move com os resultados recentes e com as respostas na coletiva.
// Derivado do calendário e das respostas gravadas; o placar não muda.
const EFEITO_RESULTADO={tecnico:{V:1.5,E:0,D:-1.5},torcedor:{V:2.5,E:-.5,D:-2.5},sensacionalista:{V:3,E:-1,D:-3.5},critico:{V:.5,E:-1,D:-2.5}};
const EFEITO_RESPOSTA={responsabilidade:{tecnico:3,torcedor:2,sensacionalista:-2,critico:5},grupo:{tecnico:2,torcedor:3,sensacionalista:0,critico:-1},cautela:{tecnico:3,torcedor:-1,sensacionalista:-3,critico:1}};
const hash=t=>{let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};
export function veiculosImprensaTecnico(t){
 if(!habilitado(t))return null;
 const rel=Object.fromEntries(VEICULOS_H10.map(v=>[v.id,50]));
 const jogos=partidasImprensaHistoria(t).slice().reverse();
 for(const j of jogos){const margem=Math.min(3,Math.abs(j.pro-j.contra));for(const v of VEICULOS_H10)rel[v.id]=clamp(rel[v.id]+EFEITO_RESULTADO[v.vies][j.resultado]*(1+margem*.25));}
 const s=t.imprensaHistoria,respostas=s?.clube===t.clube&&s.ano===t.ano&&Array.isArray(s.respostas)?s.respostas:[];
 for(const r of respostas){const ef=EFEITO_RESPOSTA[r?.opcao];if(ef)for(const v of VEICULOS_H10)rel[v.id]=clamp(rel[v.id]+(ef[v.vies]||0));}
 return VEICULOS_H10.map(v=>({id:v.id,nome:v.nome,vies:v.vies,descricao:v.descricao,relacao:Math.round(rel[v.id]),rotulo:rotuloRelacaoH10(rel[v.id])}));
}
const MANCHETES={
 V:{tecnico:'{c} controla o jogo e vence o {a}',torcedor:'Festa na arquibancada: {c} bate o {a}',sensacionalista:'{c} atropela o {a} e já sonha alto',critico:'{c} vence o {a}, mas ainda deve futebol'},
 E:{tecnico:'{c} e {a} empatam num jogo travado',torcedor:'Empate com o {a} deixa a torcida dividida',sensacionalista:'Tropeço! {c} só empata com o {a}',critico:'{c} empata com o {a} e repete os erros'},
 D:{tecnico:'{c} perde para o {a} e precisa ajustar a defesa',torcedor:'Derrota para o {a} irrita a torcida',sensacionalista:'Vexame: {c} cai diante do {a}',critico:'Derrota para o {a} expõe as falhas do {c}'},
};
export function manchetesImprensaTecnico(t,limite=5){
 if(!habilitado(t))return [];
 return partidasImprensaHistoria(t).slice(0,limite).map(j=>{
  const v=VEICULOS_H10[hash(String(j.id)+'|tecnico')%VEICULOS_H10.length];
  return {...j,veiculo:v.nome,titulo:MANCHETES[j.resultado][v.vies].replaceAll('{c}',t.clube).replaceAll('{a}',j.adversario)+` (${j.pro} × ${j.contra})`};
 });
}
