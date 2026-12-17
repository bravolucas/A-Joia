import {setorJogador} from '../simulacao/forcaEquipe.js';
// Perfis internos do jogo (v1), não regulamentos oficiais de federações.
// O motor atual usa uma convocação anual e até sete reservas por partida.
const perfil=(tipo,bloqueio)=>Object.freeze({versao:1,tipo,maxInscritos:26,minGoleiros:3,minLinha:10,maxBanco:7,bloqueio});
const regras=Object.freeze({
 copaMundo:perfil('copaMundo','torneio'),
 continentalSelecao:perfil('continentalSelecao','torneio'),
 eliminatorias:perfil('eliminatorias','janela-anual'),
 amistoso:perfil('amistoso','janela-anual')
});
export const regraInscricaoF12=tipo=>Object.hasOwn(regras,tipo)?regras[tipo]:null;
const idValido=id=>Number.isSafeInteger(id)||typeof id==='string'&&!!id.trim();
export function criarInscricaoF12({nac,ano,nome,tipo,convocados,origem}){
 const regra=regraInscricaoF12(tipo);
 if(!regra||!nac||!nome||!Number.isSafeInteger(ano)||!Array.isArray(convocados))return null;
 const validos=convocados.filter(p=>p?.nac===nac&&idValido(p.id));
 const ids=validos.map(p=>String(p.id)),goleiros=validos.filter(p=>setorJogador(p)==='GOL').length;
 const motivos=[];
 if(validos.length!==convocados.length||new Set(ids).size!==ids.length)motivos.push('identidade-ou-nacionalidade');
 if(ids.length>regra.maxInscritos)motivos.push('limite-inscricao');
 if(goleiros<regra.minGoleiros)motivos.push('goleiros-insuficientes');
 if(ids.length-goleiros<regra.minLinha)motivos.push('linha-insuficiente');
 return {versao:1,nac,ano,nome,tipo,regra:{...regra},ids,goleiros,origem:origem==='manual'?'manual':'automatica',status:motivos.length?'incompleta':'confirmada',motivos};
}
// O cadastro histórico da edição tem prioridade; snapshots futuros não podem
// substituir silenciosamente a lista inscrita. Saves legados mantêm seu fluxo.
export function resolverInscricaoF12(t,campanha){
 const inscricao=campanha?.inscricaoSelecaoF12;
 if(!inscricao)return undefined;
 if(inscricao.versao!==1||inscricao.status!=='confirmada'||inscricao.nac!==t.selecao||inscricao.ano!==campanha.ano||inscricao.nome!==campanha.nome||inscricao.tipo!==campanha.tipo||!Array.isArray(inscricao.ids))return null;
 const fontes=(t.temporadas||[]).filter(a=>a?.tipoEquipe==='selecao'&&a.clube===campanha.usuario&&a.ano===campanha.ano&&Array.isArray(a.convocadosSelecao)).map(a=>a.convocadosSelecao);
 const atual=t.selecoesV2?.selecoes?.[t.selecao];
 if(!fontes.length&&atual?.ano===campanha.ano&&Array.isArray(atual.convocados))fontes.push(atual.convocados);
 const assinatura=JSON.stringify(inscricao.ids);
 const compativeis=fontes.filter(lista=>{
  const r=criarInscricaoF12({nac:t.selecao,ano:campanha.ano,nome:campanha.nome,tipo:campanha.tipo,convocados:lista,origem:inscricao.origem});
  return r?.status==='confirmada'&&JSON.stringify(r.ids)===assinatura;
 });
 if(!compativeis.length)return null;
 // Duplicações de registros idênticos são aceitas, divergências ficam sem folha.
 if(fontes.some(lista=>JSON.stringify(lista)!==JSON.stringify(compativeis[0])))return null;
 return compativeis[0];
}
