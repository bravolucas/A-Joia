import {pactoDiretoriaHistoria,meritoEsportivoHistoria} from './exigenciasTecnico.js';
import {elegivelPlanejamentoHistoria} from './planejamentoElencoHistoria.js';
import {projecaoCaixaF9} from './projecaoCaixaF9.js';
import {compromissosSalariaisF9} from './compromissosSalariaisF9.js';
import {desenvolvimentoF9} from './desenvolvimentoF9.js';
const valido=n=>Number.isFinite(n)&&n>=0;
const nivel=n=>Number.isFinite(n)&&n>=0&&n<=100?Math.round(n):null;
// Consulta somente leitura. Não altera confiança nem decide demissão.
export function diagnosticoDiretoriaF9(c){
 const t=c?.tecnico;if(!elegivelPlanejamentoHistoria(t)||!Number.isInteger(t.ano))return null;
 const g=t.gestao?.clube===t.clube&&t.gestao.ano===t.ano?t.gestao:null;
 const fin=c.mundo?.financasClubesV2?.[t.clube],pacto=pactoDiretoriaHistoria(t);
 const saldo=valido(g?.saldo)?g.saldo:valido(c.mundo?.caixaClubes?.[t.clube])?c.mundo.caixaClubes[t.clube]:null;
 const folhaBase=valido(g?.folhaJogadoresHistoria)?g.folhaJogadoresHistoria:null;
 const staff=g?(g.comissao||[]).filter(x=>x.ano===t.ano):[];
 const folha=folhaBase!==null&&staff.every(x=>valido(x.salario))?folhaBase+staff.reduce((s,x)=>s+x.salario,0):null;
 const teto=valido(g?.tetoSalarial)?g.tetoSalarial:null;
 const margem=folha!==null&&teto!==null?teto-folha:null;
 const balanco=Array.isArray(fin?.historico)?fin.historico.at(-1):null;
 const projecao12m=projecaoCaixaF9({saldo,folhaMensal:folha,divida:fin?.divida,balanco});
 const ultima=(t.temporadas||[]).filter(a=>a?.clube===t.clube&&a.ano<t.ano&&!a.avaliacaoDiretoria?.pendente&&meritoEsportivoHistoria(a)).slice().sort((a,b)=>b.ano-a.ano)[0];
 const idades=new Map();
 for(const p of [...(Array.isArray(c.mundo?.jogadores)?c.mundo.jogadores:[]),...(Array.isArray(g?.elenco)?g.elenco:[])])if(p&&(p.mundoId??p.id)!=null&&Number.isFinite(p.idade))idades.set(String(p.mundoId??p.id),p.idade);
 return {versao:1,clube:t.clube,ano:t.ano,desenvolvimento:desenvolvimentoF9(t,idades),
  confianca:{diretoria:nivel(t.diretoria),torcida:nivel(t.torcida)},meta:pacto?.objetivo??null,
  campanhaAnterior:ultima?{ano:ultima.ano,...meritoEsportivoHistoria(ultima)}:null,
  projecao12m,compromissos:Array.isArray(c.mundo?.jogadores)?compromissosSalariaisF9(c.mundo.jogadores,t.clube):null,financas:{saldo,folha,teto,margem,divida:valido(fin?.divida)?fin.divida:null,anoBalanco:Number.isInteger(fin?.ultimoAno)?fin.ultimoAno:null},
  alertas:[...(margem!==null&&margem<0?['folha-acima-teto']:[]),...(saldo===0?['caixa-zero']:[]),...(valido(fin?.divida)&&fin.divida>0?['divida-registrada']:[]),...(projecao12m?.primeiroMesNegativo?['caixa-negativo-projetado']:[])]};
}
