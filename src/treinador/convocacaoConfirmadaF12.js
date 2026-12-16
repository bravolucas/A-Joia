import {lerPreliminarF12} from './listaPreliminarF12.js';
import {avaliarListaSelecaoV2} from './selecoesDinamicasV2.js';
// Aplica apenas a lista explicitamente confirmada, na abertura da campanha.
// Não altera o cadastro mundial, os adversários ou as inscrições já arquivadas.
export function aplicarConvocacaoConfirmadaF12(c,estado,catalogo){
 const t=c?.tecnico,s=t?.preliminarF12;
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe!=='selecao'||s?.versao!==1||s.confirmada!==true||s.nac!==t.selecao||s.ano!==t.ano)return estado;
 const r=lerPreliminarF12(c),n=catalogo.find(x=>x.nac===t.selecao);
 if(!r?.editavel||!n||estado?.ano!==t.ano||!estado.selecoes?.[t.selecao]||JSON.stringify(s.principal)!==JSON.stringify(r.principal)||r.impedimento)throw Error('Revise a convocação confirmada: '+(r?.impedimento||'lista ou calendário inválido')+'.');
 const mapa=new Map((c.mundo?.jogadores||[]).filter(p=>p?.id!=null).map(p=>[String(p.id),p]));
 const convocados=r.principal.map(id=>{const p=mapa.get(id);return {id:p.id,nome:p.nome,nac:p.nac,posicao:p.posicao,ovr:p.ovr,idade:p.idade,clubeNome:p.clubeNome,forma:p.forma};});
 const selecoes={...estado.selecoes,[t.selecao]:{...avaliarListaSelecaoV2(n,t.ano,convocados),origemConvocacao:'manual'}};
 const ranking=Object.values(selecoes).sort((a,b)=>b.forca-a.forca||a.nac.localeCompare(b.nac)).map((x,i)=>({nac:x.nac,forca:x.forca,posicao:i+1}));
 return {...estado,selecoes,ranking,historico:(estado.historico||[]).map(x=>x.ano===t.ano?{...x,ranking}:x)};
}
