// Perfis experimentais História v1. Ajuste por médias agregadas 2022/23;
// 2023/24 é comparação temporal, não validação de previsões por confronto.
// Não extrapolar aos demais campeonatos, ao Express ou ao motor IA geral.
const perfis={
 alemanha:Object.freeze({versao:1,liga:'alemanha',baseGols:1.56,mando:.17,escalaXg:.94,defesaSemGol:.29,disciplina:Object.freeze({amareloPorMinuto:.025,vermelhoPorMinuto:.0004,repeticaoAmarelo:.18})}),
 espanha:Object.freeze({versao:1,liga:'espanha',baseGols:1.24,mando:.16,escalaXg:.76,defesaSemGol:.266,disciplina:Object.freeze({amareloPorMinuto:.030,vermelhoPorMinuto:.0008,repeticaoAmarelo:.30})}),
};
export function perfilCalibracaoHistoria(liga){return Object.hasOwn(perfis,liga)?perfis[liga]:null;}
