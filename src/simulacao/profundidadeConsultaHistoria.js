// Níveis de consulta independentes do motor e da atividade do mercado.
// Todos preservam a mesma edição canônica e seus registros originais.
export const NIVEIS_CONSULTA_HISTORIA=Object.freeze(['agregada','compacta','detalhada']);
export const normalizarConsultaHistoria=nivel=>NIVEIS_CONSULTA_HISTORIA.includes(nivel)?nivel:'detalhada';
export function quantidadePartidasHistoria(edicao){
 const jogos=edicao?.jogos;
 return Array.isArray(jogos)?jogos.length:Array.isArray(jogos?.partidas)?jogos.partidas.length:0;
}
export function consultarPartidasHistoria(edicao,{nivel='detalhada',aberta=true,ler}={}){
 if(!aberta||nivel==='agregada'||typeof ler!=='function')return [];
 return ler(edicao,{incluirSumulas:normalizarConsultaHistoria(nivel)==='detalhada'});
}
