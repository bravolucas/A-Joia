import {CALIBRACAO_LIVING} from './calibracaoLiving.js';
import {normalizarAparencia} from './aparenciaCinematica.js';
import {grauGrisalho} from './cabeloCinematico.js';
import {permitePersonalizacaoCentral} from './personalizacaoCentral.js';
import {QUADRO_BRACOS} from './livingPlayer.js';

export function catalogarQuadrosLiving(glob){
 const resultado={};
 for(const [caminho,url] of Object.entries(glob||{})){
  const match=caminho.match(/\/living-identidades\/(modelo-(?:0[1-9]|10))\/central-transicao-bracos\.webp$/);
  if(match&&typeof url==='string'&&url)resultado[match[1]]=url;
 }
 return resultado;
}
export function selecionarQuadroLiving(arquivos,{aparencia,idade}={}){
 const visual=normalizarAparencia(aparencia),modelo=visual.modelo;
 const cal=CALIBRACAO_LIVING[modelo],imagem=arquivos?.[modelo];
 if(!cal?.permitida||typeof imagem!=='string'||!imagem||!permitePersonalizacaoCentral(visual,idade,cal.regiao))return null;
 return {modelo,pose:QUADRO_BRACOS,imagem,visual,grau:grauGrisalho(idade),regiao:cal.regiao,calibracao:cal};
}
