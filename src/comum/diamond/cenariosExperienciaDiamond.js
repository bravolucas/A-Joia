import {clubeApresentacaoDiamond} from './apresentacaoTreinadorDiamond.js';

// Estes seletores só derivam visuais de estados já confirmados. Não escrevem no save.
export function mostrarTunelDiamond(partida){
 return partida?.minuto===0&&!partida?.encerrada;
}

export function mostrarChegadaEstadioDiamond(tecnico){
 return !!clubeApresentacaoDiamond(tecnico)&&!(tecnico?.temporadas||[]).length;
}

export function mostrarObservacaoTreinoDiamond({tecnico,onPlano,treino}={}){
 return tecnico?.modalidade==='historia'&&tecnico.motorTecnicoVersao===2&&!!onPlano&&!!treino;
}

export function mostrarRivalidadeDiamond(parada){
 return parada?.tipo==='rival'&&!!parada.rival?.nome&&!!parada.rival?.clube;
}

export function mostrarPremiacaoIndividualDiamond(registro){
 return Array.isArray(registro?.premios)&&registro.premios.some(p=>p?.nome==='BOLA DE OURO');
}
