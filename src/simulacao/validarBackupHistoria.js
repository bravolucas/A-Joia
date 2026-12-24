import {SAVE_HISTORIA,SAVE_TREINADOR} from './chavesCarreira.js';
import {candidatoPontoHistoria,ORIGEM_PONTO_ATLETA} from './pontoRecuperacaoHistoria.js';
export const LIMITE_BACKUP_HISTORIA=512*1024*1024;
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const texto=x=>typeof x==='string'&&x.trim().length>0;
const fases=new Set(['pretemporada','calendario','resultado','parada','intervencao','aposentado']);
function exigir(ok,msg){if(!ok)throw Error(msg);}
function semReferenciasExternas(valor){
 const pilha=[valor];while(pilha.length){
  const x=pilha.pop();
  for(const k of Object.keys(x)){
   exigir(!['__proto__','constructor','prototype','arquivoSeparado','arquivoMundo'].includes(k),'Backup contém referência externa ou campo não permitido.');
   const v=x[k];if(v!==null&&typeof v==='object')pilha.push(v);
  }
 }
}
function universoValido(u,anoMax){
 exigir(obj(u)&&u.versao===1&&Array.isArray(u.anos)&&Array.isArray(u.edicoes)&&obj(u.clubes)&&obj(u.atletas),'Arquivo histórico incompleto.');
 exigir(u.anos.every(n=>Number.isInteger(n)&&n<=anoMax)&&new Set(u.anos).size===u.anos.length,'Anos do universo inválidos ou duplicados.');
}
// H1: atleta da História só entra pelo mesmo critério do ponto de recuperação
// (entre temporadas, último ano fechado e arquivado); nunca no meio de uma temporada.
function validarBackupAtleta(valor){
 const c=valor.c;
 exigir(valor.v===1&&obj(c.attrs)&&Object.keys(c.attrs).length>0&&Array.isArray(c.temporadas),'Versão ou cadastro do save incompatível com o jogo.');
 exigir(texto(c.nome)&&texto(c.codigo)&&Number.isInteger(c.ano)&&c.temporadas.length>0&&c.temporadas.length<=60,'Identidade ou temporada do atleta inválida.');
 exigir(c.temporadas.every((x,i,a)=>obj(x)&&Number.isInteger(x.ano)&&x.ano<c.ano&&(i===0||x.ano>a[i-1].ano)),'Histórico de temporadas inválido.');
 semReferenciasExternas(valor);
 universoValido(c.universo,c.ano);
 exigir(obj(c.mundo)&&Array.isArray(c.mundo.jogadores)&&c.mundo.jogadores.every(p=>obj(p)&&['string','number'].includes(typeof p.id)&&texto(p.nome)),'Cadastro mundial incompleto.');
 const ponto=candidatoPontoHistoria(SAVE_HISTORIA,valor);
 exigir(ponto?.origem===ORIGEM_PONTO_ATLETA,'Backup de atleta fora de um encerramento de temporada confirmado.');
 return {chave:SAVE_HISTORIA,nome:c.nome,ano:c.ano,origem:ORIGEM_PONTO_ATLETA,temporadas:c.temporadas.length,fase:c.aposentado?'aposentado':'entre-temporadas'};
}
export function validarBackupHistoria(valor){
 const c=valor?.c,t=c?.tecnico;
 if(obj(valor)&&obj(c)&&t==null)return validarBackupAtleta(valor);
 exigir(obj(valor)&&obj(c)&&obj(t)&&['tecnico','fim'].includes(valor.etapa),'Backup de carreira técnica não reconhecido.');
 // Mesmo envelope exigido por carregarRapido: não aceitar importação que
 // aparece no menu mas é recusada ao abrir a carreira.
 exigir(valor.v===1&&obj(c.attrs)&&Object.keys(c.attrs).length>0&&Array.isArray(c.temporadas),'Versão ou cadastro do save incompatível com o jogo.');
 exigir(t.modalidade==='historia'&&t.motorTecnicoVersao===2,'Importação disponível somente para História V2 como treinador.');
 exigir(['historia-jogador','treinador-independente'].includes(t.origem),'Origem da carreira não reconhecida.');
 exigir(texto(c.nome)&&texto(c.codigo)&&Number.isInteger(t.ano)&&Number.isInteger(t.anoInicio)&&t.ano>=t.anoInicio&&t.ano-t.anoInicio<=100&&fases.has(t.fase)&&Array.isArray(t.temporadas),'Identidade, temporada ou fase inválida.');
 exigir(t.temporadas.every(x=>obj(x)&&Number.isInteger(x.ano)&&x.ano>=t.anoInicio&&x.ano<=t.ano),'Histórico de temporadas inválido.');
 if(t.fase==='calendario')exigir(obj(t.temporadaPausada)&&t.temporadaPausada.tipo==='calendario'&&t.temporadaPausada.ano===t.ano&&t.temporadaPausada.clube===t.clube&&Array.isArray(t.temporadaPausada.calendario),'Calendário incompleto ou incompatível.');
 // A análise estrutural não promete provar cada estatística; rejeita marcadores
 // que só teriam significado no banco de origem e chaves perigosas.
 semReferenciasExternas(valor);
 for(const u of [c.universo,t.universo].filter(v=>v!=null))universoValido(u,t.ano);
 if(c.mundo!=null)exigir(obj(c.mundo)&&Array.isArray(c.mundo.jogadores)&&c.mundo.jogadores.every(p=>obj(p)&&['string','number'].includes(typeof p.id)&&texto(p.nome)),'Cadastro mundial incompleto.');
 if(t.temporadas.length&&t.fase!=='aposentado')exigir(obj(c.mundo)&&Array.isArray(c.mundo.jogadores),'Carreira em andamento sem cadastro mundial.');
 return {chave:t.origem==='treinador-independente'?SAVE_TREINADOR:SAVE_HISTORIA,nome:c.nome,ano:t.ano,origem:t.origem,temporadas:t.temporadas.length,fase:t.fase};
}
export function analisarBackupHistoria(texto){
 exigir(typeof texto==='string'&&texto.length<=LIMITE_BACKUP_HISTORIA,'Arquivo excede o limite de importação.');
 let valor;try{valor=JSON.parse(texto);}catch{throw Error('Arquivo JSON ilegível.');}
 return {valor,resumo:validarBackupHistoria(valor)};
}
