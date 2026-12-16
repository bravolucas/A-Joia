// Snapshot da avaliação realmente usada na candidatura, sem novo cálculo de chance.
export function criteriosCandidaturaF11({perfil,nivel,afinidade,compatibilidade,clube}){
 if(!perfil||!Number.isFinite(perfil.prestigio)||!Number.isFinite(nivel)||!afinidade||!Number.isFinite(afinidade.experiencia)||!Number.isFinite(afinidade.tatica))return null;
 return {versao:1,prestigio:Math.round(perfil.prestigio*10)/10,nivelProjeto:Math.round(nivel*10)/10,experienciaLiga:afinidade.experiencia,afinidadeTatica:afinidade.tatica,perfilInstitucional:typeof afinidade.perfil==='string'?afinidade.perfil:null,compatibilidade:compatibilidade==='habitual'?'habitual':'fora-da-faixa',vinculoIdolo:clube?.idolo===true};
}
export function lerCriteriosCandidaturaF11(x){
 if(x?.versao!==1||!['prestigio','nivelProjeto','experienciaLiga','afinidadeTatica'].every(k=>Number.isFinite(x[k]))||!['habitual','fora-da-faixa'].includes(x.compatibilidade))return null;
 return {versao:1,prestigio:x.prestigio,nivelProjeto:x.nivelProjeto,experienciaLiga:x.experienciaLiga,afinidadeTatica:x.afinidadeTatica,perfilInstitucional:typeof x.perfilInstitucional==='string'?x.perfilInstitucional:null,compatibilidade:x.compatibilidade,vinculoIdolo:x.vinculoIdolo===true};
}
