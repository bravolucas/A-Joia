// Contratos simulados em temporadas, não em datas de calendário.
// A janela anual continua aberta independentemente do vínculo.
import {rngExpress} from './motorAnual.js';
import {salarioExpress} from './economia.js';
const limitar=(v,a,b)=>Math.max(a,Math.min(b,v));
export function reputacaoExpress(perfil,ultima={}){
 const anterior=perfil.reputacao??Math.round(perfil.ovr*.65);
 const impacto=(ultima.nota??6.5)-6.5;
 const titulos=(ultima.titulos||[]).reduce((s,t)=>s+(t.tipo==='continental'||t.tipo==='selecao'?4:2),0);
 return limitar(Math.round(anterior*.75+(perfil.ovr*.65+impacto*6+Math.min(ultima.jogos||0,50)*.16+titulos)*.25),0,100);
}
export function contratoExpress({perfil,clube,ano,origem='transferencia',oferta}){
 const rng=rngExpress(perfil.codigo+'|'+ano+'|'+clube.nome+'|contrato');
 const duracao=oferta?.duracao??(perfil.idade>=34?1:perfil.idade>=30?1+Math.floor(rng()*2):2+Math.floor(rng()*3));
 return {clube:clube.nome,inicio:ano,fim:ano+duracao,duracao,origem,salarioAnual:oferta?.salarioAnual??salarioExpress(perfil,clube)};
}
export function situacaoContratoExpress(estado,clube){
 if(estado.contrato?.clube===clube.nome)return {...estado.contrato,salarioAnual:estado.contrato.salarioAnual??salarioExpress(estado.perfil,clube)};
 // Compatibilidade: o save anterior não tinha contrato, cria vínculo inicial sem apagar histórico.
 return contratoExpress({perfil:estado.perfil,clube,ano:estado.ano,origem:'adaptado'});
}
export function propostaRenovacaoExpress({estado,clube}){
 const contrato=situacaoContratoExpress(estado,clube),restantes=Math.max(0,contrato.fim-estado.ano);
 const ultima=estado.temporadas?.at(-1)||{},p=estado.perfil;
 const rng=rngExpress(p.codigo+'|'+estado.ano+'|renovacao');
 const chance=limitar(.72+(p.ovr-clube.forca)*.018+((ultima.nota??6.5)-6.5)*.12-(p.idade>=35?.18:0)-(ultima.lesao?.10:0),.15,.95);
 // Não renovar não impede uma nova proposta de outro clube; se ainda há vínculo, permanecer é válido.
 const renovar=restantes<=1&&rng()<chance;
 return {restantes,renovar,obrigatorio:restantes===0&&!renovar,contrato:renovar?contratoExpress({perfil:p,clube,ano:estado.ano,origem:'renovacao'}):null};
}
