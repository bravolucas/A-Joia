import {tecnicoAdversarioHistoria} from './identidadeTaticaIAHistoria.js';
// F15.4 — confrontos entre técnicos no História V2. Acumula só a partir de
// agora: partidas antigas não guardam o treinador adversário e não são
// reconstruídas. O adversário vem do cadastro canônico no momento do jogo.
// Compacto: um placar por técnico e as últimas chaves para não contar duas vezes.
const MAX_CHAVES=24;
const historia=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&!!t.clube;
const gols=n=>Number.isInteger(n)&&n>=0?n:null;
export function chaveConfrontoF15(r){
 return r?.partidaId!=null?'p:'+r.partidaId:[r?.ano,r?.data,r?.competicao,r?.casa,r?.fora].join('|');
}
export function registrarConfrontoTecnicoF15(t,r){
 if(!historia(t)||!r||r.agregado||r.finalPendente||r.wo||(r.ano!=null&&r.ano!==t.ano)||(r.casa!==t.clube&&r.fora!==t.clube)||r.casa===r.fora)return t;
 const pro=gols(r.casa===t.clube?r.golsCasa:r.golsFora),contra=gols(r.casa===t.clube?r.golsFora:r.golsCasa);
 if(pro===null||contra===null)return t;
 const adv=tecnicoAdversarioHistoria(t,r.casa===t.clube?r.fora:r.casa);
 if(!adv)return t;
 const atual=t.confrontosTecnicosF15?.versao===1&&Array.isArray(t.confrontosTecnicosF15.chaves)&&t.confrontosTecnicosF15.tecnicos?t.confrontosTecnicosF15:{versao:1,chaves:[],tecnicos:{}};
 const chave=chaveConfrontoF15(r);
 if(atual.chaves.includes(chave))return t;
 const id=String(adv.id),antes=atual.tecnicos[id]||{nome:adv.nome,jogos:0,v:0,e:0,d:0,gp:0,gc:0};
 const placar={...antes,nome:adv.nome,jogos:antes.jogos+1,v:antes.v+(pro>contra),e:antes.e+(pro===contra),d:antes.d+(pro<contra),gp:antes.gp+pro,gc:antes.gc+contra,ultimoAno:r.ano??t.ano,ultimoClube:r.casa===t.clube?r.fora:r.casa};
 return {...t,confrontosTecnicosF15:{versao:1,chaves:[chave,...atual.chaves].slice(0,MAX_CHAVES),tecnicos:{...atual.tecnicos,[id]:placar}}};
}
export function rankingConfrontosTecnicosF15(t,{minimo=2,limite=10}={}){
 const s=t?.confrontosTecnicosF15;
 if(s?.versao!==1)return null;
 const lista=Object.entries(s.tecnicos||{}).map(([id,x])=>({id,...x,aproveitamento:x.jogos?Math.round((3*x.v+x.e)/(3*x.jogos)*100):0}));
 const validos=lista.filter(x=>x.jogos>=minimo);
 const melhorRegistro=validos.slice().sort((a,b)=>b.aproveitamento-a.aproveitamento||b.jogos-a.jogos||a.nome.localeCompare(b.nome,'pt-BR'))[0]||null;
 const carrasco=validos.slice().sort((a,b)=>a.aproveitamento-b.aproveitamento||b.jogos-a.jogos||a.nome.localeCompare(b.nome,'pt-BR'))[0]||null;
 return {total:lista.length,maisEnfrentados:lista.sort((a,b)=>b.jogos-a.jogos||a.nome.localeCompare(b.nome,'pt-BR')).slice(0,limite),
  melhor:melhorRegistro,pior:carrasco&&carrasco!==melhorRegistro?carrasco:null};
}
