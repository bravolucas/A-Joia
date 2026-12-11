// F11.1 — Perfil profissional do treinador, derivado do histórico real de
// temporadas concluídas. Somente leitura: não altera mérito, ofertas nem
// candidaturas. Idiomas e regiões são aproximações de jogo, sem certificação.
import {temporadasMeritoHistoria} from './mercadoProfissionalV2.js';

const IDIOMA_LIGA={brasileirao:'Português',portugal:'Português',inglaterra:'Inglês',mls:'Inglês',espanha:'Espanhol',argentina:'Espanhol',sulamericano:'Espanhol',
 italia:'Italiano',alemanha:'Alemão',franca:'Francês',holanda:'Holandês',turquia:'Turco',arabia:'Árabe'};
const REGIAO_LIGA={brasileirao:'América do Sul',argentina:'América do Sul',sulamericano:'América do Sul',mls:'América do Norte',arabia:'Ásia',
 inglaterra:'Europa',espanha:'Europa',italia:'Europa',alemanha:'Europa',franca:'Europa',portugal:'Europa',holanda:'Europa',turquia:'Europa'};
const IDIOMA_NAC={BRA:'Português',POR:'Português',ANG:'Português',
 ARG:'Espanhol',ESP:'Espanhol',URU:'Espanhol',COL:'Espanhol',MEX:'Espanhol',CHI:'Espanhol',PER:'Espanhol',EQU:'Espanhol',PAR:'Espanhol',BOL:'Espanhol',CRC:'Espanhol',HON:'Espanhol',PAN:'Espanhol',ELS:'Espanhol',
 ENG:'Inglês',EUA:'Inglês',CAN:'Inglês',AUS:'Inglês',NZL:'Inglês',IRL:'Inglês',ESC:'Inglês',GAL:'Inglês',IRN:'Inglês',JAM:'Inglês',TRI:'Inglês',
 FRA:'Francês',CSC:'Francês',SNE:'Francês',RDC:'Francês',TOG:'Francês',HAI:'Francês',ITA:'Italiano',ALE:'Alemão',AUT:'Alemão',HOL:'Holandês',TUR:'Turco',
 ARS:'Árabe',QAT:'Árabe',EGI:'Árabe',IRQ:'Árabe',KUW:'Árabe',EAU:'Árabe',MAR:'Árabe',ALG:'Árabe',TUN:'Árabe'};
const raiz=l=>typeof l==='string'?l.replace(/2$/,'').replace(/^serie[B-D]$/,'brasileirao'):null;
export const nivelIdiomaF11=n=>n>=4?'fluente':n>=2?'intermediário':n>=1?'básico':null;

export function perfilProfissionalF11(c={}){
 const t=c?.tecnico||{};
 const historia=t.modalidade==='historia'&&t.motorTecnicoVersao===2;
 const anos=(historia?temporadasMeritoHistoria(t):(t.temporadas||[]).filter(a=>a&&Number.isInteger(a.ano))).filter(a=>a.tipoEquipe!=='selecao');
 const nativo=IDIOMA_NAC[c?.nac]||null;
 const porIdioma=new Map(),porRegiao=new Map(),clubes=new Set();
 for(const a of anos){
  const l=raiz(a.liga||a.ligaId);if(a.clube)clubes.add(a.clube);
  const idioma=IDIOMA_LIGA[l],regiao=REGIAO_LIGA[l];
  if(idioma)porIdioma.set(idioma,(porIdioma.get(idioma)||0)+1);
  if(regiao)porRegiao.set(regiao,(porRegiao.get(regiao)||0)+1);
 }
 const idiomas=[...(nativo?[{idioma:nativo,nivel:'nativo',temporadas:porIdioma.get(nativo)||0}]:[]),
  ...[...porIdioma.entries()].filter(([i])=>i!==nativo).map(([idioma,n])=>({idioma,nivel:nivelIdiomaF11(n),temporadas:n}))
   .sort((a,b)=>b.temporadas-a.temporadas||a.idioma.localeCompare(b.idioma))];
 const regioes=[...porRegiao.entries()].map(([regiao,temporadas])=>({regiao,temporadas})).sort((a,b)=>b.temporadas-a.temporadas||a.regiao.localeCompare(b.regiao));
 return {temporadas:anos.length,clubes:clubes.size,idiomas,regioes};
}
