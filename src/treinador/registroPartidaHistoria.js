import {nomearFinalizacoes,cronologiaDasFinalizacoes,ordenarEventosHistoria} from '../simulacao/finalizacoesHistoria.js';
import {atribuirAutoriaHistoria} from './autoriaPartidaHistoria.js';
import { criarCronologiaPartida } from '../comum/cronologiaPartida.js';

export function registrarPartidaHistoria(jogo, chave) {
 if(jogo.partidaId||jogo.agregado)return jogo;
 const partidaId=JSON.stringify(['historia',...chave]);
 const real=cronologiaDasFinalizacoes(jogo);
 if(real){
  const disciplina=[...(jogo.dinamicaHistoria?.disciplina||[]),...(jogo.dinamicaHistoria?.emergencias||[])].map(e=>({...e,lado:e.time===jogo.casa?'casa':'fora'}));
  const registrado=atribuirAutoriaHistoria({...jogo,partidaId,cronologia:[...real,...disciplina]});
  return {...registrado,cronologia:ordenarEventosHistoria(registrado.cronologia)};
 }
 const extra=jogo.prorrogacao;
 const regulamentar=extra?{
  ...jogo,golsCasa:jogo.golsCasa-extra.golsCasa,golsFora:jogo.golsFora-extra.golsFora,
 }:jogo;
 const gols=criarCronologiaPartida(regulamentar,null,null,partidaId,90);
 if(!gols)return jogo;
 const golsExtra=extra?criarCronologiaPartida({...jogo,...extra},null,null,partidaId+'|prorrogacao',30):[];
 const cronologia=[...gols,...(golsExtra||[]).map(e=>({
  ...e,minuto:e.minuto+90,golsCasa:e.golsCasa+regulamentar.golsCasa,golsFora:e.golsFora+regulamentar.golsFora,
 }))];
 return atribuirAutoriaHistoria({...jogo,partidaId,cronologia});
}

export function registrarLigaHistoria(t, adversario, rodada, placar, escalacao) {
 if(t.modalidade!=='historia'||t.motorTecnicoVersao!==2)return null;
 const casa=adversario.casa?t.clube:adversario.nome;
 const fora=adversario.casa?adversario.nome:t.clube;
 return registrarPartidaHistoria({
  casa,fora,golsCasa:adversario.casa?placar.pro:placar.contra,
  golsFora:adversario.casa?placar.contra:placar.pro,
  ...(escalacao?{escalacao}:{}),
  ...(placar.dinamicaHistoria?{dinamicaHistoria:placar.dinamicaHistoria}:{}),
  ...(placar.finalizacoes?{finalizacoes:nomearFinalizacoes(placar.finalizacoes,t.clube,adversario.nome)}:{}),
 },['liga',t.ano,t.liga,rodada,casa,fora]);
}
