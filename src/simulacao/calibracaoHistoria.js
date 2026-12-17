// Perfis experimentais História v1. Ajuste por médias agregadas 2022/23;
// 2023/24 é comparação temporal, não validação de previsões por confronto.
// Não extrapolar aos demais campeonatos, ao Express ou ao motor IA geral.
// Espanha: taxa de expulsão regularizada para evitar extrapolar o pico de 2022/23.
const perfis={
 alemanha:Object.freeze({versao:1,liga:'alemanha',baseGols:1.56,mando:.17,escalaXg:.94,defesaSemGol:.29,disciplina:Object.freeze({amareloPorMinuto:.025,vermelhoPorMinuto:.0004,repeticaoAmarelo:.18})}),
 espanha:Object.freeze({versao:1,liga:'espanha',baseGols:1.24,mando:.16,escalaXg:.76,defesaSemGol:.266,disciplina:Object.freeze({amareloPorMinuto:.030,vermelhoPorMinuto:.00055,repeticaoAmarelo:.18})}),
};
export function perfilCalibracaoHistoria(liga){return Object.hasOwn(perfis,liga)?perfis[liga]:null;}
