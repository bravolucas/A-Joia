import {funcoesAtletaF1} from '../simulacao/funcoesAtletaF1.js';
const elegivel=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&!!t.clube&&!t.demitido&&!t.desempregado&&Number.isInteger(t.ano);
const id=p=>String(p.mundoId??p.id);
export function opcoesFocoIndividualF5(p){
 if(!p||p.aposentado||p.voce||(p.mundoId??p.id)==null)return [];
 return funcoesAtletaF1(p).map(x=>({id:x.id,nome:x.nome,atributos:x.atributos.slice(0,3)}));
}
function estado(t){
 const a=t.focosIndividuaisF5;
 return a?.versao===1&&a.clube===t.clube&&a.ano===t.ano&&Array.isArray(a.planos)?a.planos:[];
}
export function consultarFocoIndividualF5(c,p){
 const t=c?.tecnico;
 if(!elegivel(t)||!p||p.clubeNome!==t.clube)return null;
 const plano=estado(t).find(x=>x.id===id(p));
 const f=opcoesFocoIndividualF5(p).find(x=>x.id===plano?.funcao);
 return f?{...plano,nome:f.nome,atributos:f.atributos}:null;
}
export function definirFocoIndividualF5(c,atleta,funcao){
 const t=c?.tecnico;
 if(!elegivel(t)||t.partidaManualHistoria||!['pretemporada','calendario'].includes(t.fase))throw Error('Treinamento individual indisponível nesta etapa.');
 const elenco=(c.mundo?.jogadores||[]).filter(p=>!p.aposentado&&!p.voce&&p.clubeNome===t.clube&&(p.mundoId??p.id)!=null);
 const chave=String(atleta),p=elenco.find(x=>id(x)===chave);
 if(!p)throw Error('Atleta não pertence ao elenco atual.');
 if(funcao!==null&&!opcoesFocoIndividualF5(p).some(x=>x.id===funcao))throw Error('Função não compatível com as posições aptas do atleta.');
 const ids=new Set(elenco.map(id)),planos=estado(t).filter(x=>ids.has(x.id)&&x.id!==chave);
 if(funcao!==null)planos.push({id:chave,funcao});
 planos.sort((a,b)=>a.id.localeCompare(b.id));
 if(planos.length>30)throw Error('Limite de planos individuais atingido.');
 return {...c,tecnico:{...t,focosIndividuaisF5:{versao:1,clube:t.clube,ano:t.ano,planos}}};
}
