// Projeção esportiva pré-jogo da IA. Só usa cadastro comprovado e atletas elegíveis.
// Não promove jovens, cria contratos ou modifica o mundo.
import {escalarOnzePosicionalTecnico,FORMACOES_POSICIONAIS_TECNICO} from './escalacaoPosicionalTecnico.js';
import {candidatosTemporariosHistoria} from './baseTemporariaHistoria.js';
export function folhaEmergencialAdversarioHistoria(c,nome,{elenco=null,formacao='4-4-2'}={}){
 const t=c?.tecnico,m=c?.mundo;
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!m?.elencosCompletos||!nome)return null;
 const profissionais=elenco??m.jogadores?.filter(p=>p.clubeNome===nome&&!p.aposentado)??[];
 if(!profissionais.length&&!m.academiasV2?.[nome]&&!m.gestoesClubes?.[nome]?.cadastroUnificado)return null;
 const baseTemporaria=candidatosTemporariosHistoria(c,{...t,clube:nome});
 const preferida=Object.hasOwn(FORMACOES_POSICIONAIS_TECNICO,formacao)?formacao:'4-4-2';
 const avaliar=f=>{const r=escalarOnzePosicionalTecnico(profissionais,f,{emergencia:true,baseTemporaria});return {...r,nota:r.titulares.reduce((s,x)=>s+(x.jogador?.ovrEfetivoHistoria??x.jogador?.ovr??0),0)};};
 const primeira=avaliar(preferida);
 const melhor=primeira.vagasAbertas||primeira.titulares.some(x=>x.jogador?.improvisado||x.jogador?.baseTemporariaHistoria)
 ?[primeira,...Object.keys(FORMACOES_POSICIONAIS_TECNICO).filter(f=>f!==preferida).map(avaliar)].sort((a,b)=>a.vagasAbertas-b.vagasAbertas||b.nota-a.nota)[0]:primeira;
 // Guarda somente dados necessários ao motor, sem embutir históricos dos atletas.
 const titulares=melhor.titulares.map(({posicao,jogador:p})=>({vaga:posicao,jogador:p?{id:String(p.mundoId??p.id),nome:p.nome,posicao:p.posicao,ovr:p.ovr??p.qualidade??50,ovrEfetivoHistoria:p.ovrEfetivoHistoria??p.ovr??p.qualidade??50,...(p.improvisado?{improvisado:true}:{}),...(p.baseTemporariaHistoria?{baseTemporariaHistoria:true}:{})}:null}));
 return {clube:nome,formacao:melhor.formacao,titulares,cadastroConfirmadoHistoria:true,emergenciaPosicionalHistoria:true,vagasAbertas:melhor.vagasAbertas};
}
export function totalElegiveisAdversarioHistoria(f){return f?.cadastroConfirmadoHistoria?f.titulares.filter(x=>x.jogador?.id!=null).length:null;}
export function ajusteAdversarioEmergencialHistoria(f){
 if(!f?.cadastroConfirmadoHistoria)return 0;
 const atletas=f.titulares.map(x=>x.jogador).filter(Boolean);
 return atletas.length?Math.max(-12,atletas.reduce((n,p)=>n+(p.ovrEfetivoHistoria-p.ovr),0)/atletas.length):0;
}
