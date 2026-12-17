// Identidade simulada, derivada do ID canônico do treinador. Não usa o RNG
// de partidas, não cria profissionais e não aumenta o tamanho dos saves.
const estilos=['equilibrado','ofensivo','defensivo'];
const formacoes=['4-4-2','4-3-3','3-5-2'];
const hash=s=>[...String(s)].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function identidadeTaticaIAHistoria(profissional){
 if(profissional?.id==null||profissional.id==='usuario')return null;
 const h=hash('identidade-tatica-historia-v1|'+profissional.id);
 const estilo=estilos[h%estilos.length];
 const formacao=formacoes[(h>>>8)%formacoes.length];
 return {estilo,formacao,pressao:estilo==='ofensivo'?'alta':estilo==='defensivo'?'baixa':'media',versao:1};
}
export function tecnicoAdversarioHistoria(t,nome){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!nome||nome===t.clube)return null;
 const m=t.mercadoTecnicosIA,posto=m?.postos?.[nome],p=m?.tecnicos?.[posto?.tecnicoId];
 if(!p||p.aposentado||p.clube!==nome||posto.desde>t.ano)return null;
 const identidade=identidadeTaticaIAHistoria(p);
 return identidade?{id:p.id,nome:p.nome,...identidade}:null;
}
// Redistribuição limitada. Sem bônus de OVR/reputação e sem mudança para
// clubes sem treinador confirmado. Os coeficientes são hipóteses de design.
export function perfilAdversarioIAHistoria(t,adversario){
 const forca=Number.isFinite(adversario?.forca)?adversario.forca:50;
 const p=tecnicoAdversarioHistoria(t,adversario?.nome);
 if(!p||!Number.isFinite(forca))return {forca};
 return perfilEstiloIAHistoria(forca,p.estilo);
}

// Snapshot compacto de estilos no início de uma campanha. O vínculo com
// o treinador vem do cadastro canônico e nunca é inventado para uma vaga.
export function estilosCopasIAHistoria(t){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao')return undefined;
 return Object.fromEntries(Object.keys(t.mercadoTecnicosIA?.postos||{}).flatMap(nome=>{
  const p=tecnicoAdversarioHistoria(t,nome);return p?[[nome,p.estilo]]:[];
 }));
}
export function perfilEstiloIAHistoria(forca,estilo){
 if(!estilos.includes(estilo)||!Number.isFinite(forca))return {forca};
 const ajuste=estilo==='ofensivo'?1.2:estilo==='defensivo'?-1.2:0;
 return {forca,ataque:clamp(forca+ajuste,10,99),defesa:clamp(forca-ajuste,10,99),estilo,estiloIAHistoria:true};
}

// A IA adapta a abordagem ao desequilíbrio do confronto, sem alterar sua
// identidade-base, sem consultar resultado futuro e sem consumir RNG.
export function adaptarPerfilIAHistoria(perfil,oponente,mando=0){
 if(perfil?.estiloIAHistoria!==true||!Number.isFinite(perfil.forca)||!Number.isFinite(oponente?.forca))return perfil;
 const diferenca=perfil.forca-oponente.forca;
 const ajuste=clamp(diferenca/20+(Number.isFinite(mando)?mando:0),-1,1)*.6;
 return {...perfil,ataque:clamp((Number.isFinite(perfil.ataque)?perfil.ataque:perfil.forca)+ajuste,10,99),defesa:clamp((Number.isFinite(perfil.defesa)?perfil.defesa:perfil.forca)-ajuste,10,99)};
}
