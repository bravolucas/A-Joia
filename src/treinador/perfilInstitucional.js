// Identidades de clubes são parâmetros ficcionais, não descrições oficiais de clubes reais.
// A identidade é estável pelo clube, independente da ordem do catálogo ou divisão.
const hash=s=>[...String(s)].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
export const PERFIS_INSTITUCIONAIS={
 formador:{nome:'Formador',paciencia:1.3,contrato:3,riscoSaida:.17,prioridade:'Desenvolver jovens',idadeAlvo:23},
 competitivo:{nome:'Competitivo',paciencia:.8,contrato:2,riscoSaida:.24,prioridade:'Resultados imediatos',idadeAlvo:27},
 vendedor:{nome:'Vendedor',paciencia:1.1,contrato:3,riscoSaida:.23,prioridade:'Valorizar e negociar atletas',idadeAlvo:24},
 economico:{nome:'Econômico',paciencia:1.25,contrato:3,riscoSaida:.15,prioridade:'Equilíbrio financeiro',idadeAlvo:25},
 ambicioso:{nome:'Ambicioso',paciencia:.9,contrato:2,riscoSaida:.28,prioridade:'Crescimento esportivo',idadeAlvo:26},
 tradicional:{nome:'Tradicional',paciencia:1.05,contrato:3,riscoSaida:.2,prioridade:'Identidade e continuidade',idadeAlvo:27}
};
export function perfilInstitucionalClube(nome){
 const ids=Object.keys(PERFIS_INSTITUCIONAIS),id=ids[hash(nome+'|instituicao-v1')%ids.length];return {id,...PERFIS_INSTITUCIONAIS[id]};
}

// Orientação de recrutamento, sem veto ou alteração de preço.
export function afinidadeRecrutamentoInstitucional(nome,idade){
 const p=perfilInstitucionalClube(nome);
 const distancia=Number.isFinite(idade)?Math.abs(idade-p.idadeAlvo):null;
 return {perfil:p.id,prioridade:p.prioridade,idadeAlvo:p.idadeAlvo,adequacao:distancia===null?'desconhecida':distancia<=3?'alta':distancia<=6?'media':'baixa'};
}
