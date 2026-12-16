import {diagnosticarElenco,normalizarPosicao} from '../simulacao/profundidadeElenco.js';
import {salarioMensalEuro} from '../simulacao/economia.js';
import {livreAptoReposicaoHistoria} from './reposicaoLivresHistoria.js';
import {folhasSalariaisHistoria} from './emprestimoHistoria.js';
// Planejador consultivo e determinístico. Não contrata, não promove nem
// modifica o mundo. Uma fase de execução deve revalidar cada operação.
export function planejarRecuperacaoTransicaoF8({mundo,clube,clubeControlado,ano}={}){
 const nome=clube?.nome,fin=mundo?.financasClubesV2?.[nome];
 if(!nome||nome===clubeControlado||!Number.isInteger(ano)||!Array.isArray(mundo?.jogadores)||!Number.isFinite(clube.forca)||!clube.liga)return null;
 const jogadores=mundo.jogadores,ids=new Set(jogadores.map(p=>String(p.id)));
 if(ids.size!==jogadores.length)return null;
 const elenco=jogadores.filter(p=>p.clubeNome===nome&&!p.aposentado);
 const folha=(folhasSalariaisHistoria(jogadores,p=>p.salario??salarioMensalEuro(p)).get(nome)||0)+(mundo.gestoesClubes?.[nome]?.comissao||[]).filter(p=>p.ano===ano).reduce((s,p)=>s+(Number.isFinite(p.salario)?p.salario:0),0);
 const teto=fin?.tetoSalarial,caixa=mundo.caixaClubes?.[nome]??fin?.saldo;
 const antes=elenco.length,meta=11;
 const resultado={clube:nome,ano,antes,meta,folha,teto:teto??null,margemInicial:Number.isFinite(teto)?Math.max(0,teto-folha):null,acoes:[],depois:antes,motivo:null};
 if(antes>=meta){resultado.motivo='sem-emergencia';return resultado;}
 if(!Number.isFinite(teto)||!Number.isFinite(caixa)||caixa<0||teto<=folha){resultado.motivo='sem-margem-confirmada';return resultado;}
 const pool=[],vistos=new Set();
 const registrar=(p,tipo)=>{
  if(p.id==null||vistos.has(String(p.id)))return;
  const salario=salarioMensalEuro({...p,liga:clube.liga});
  if(!Number.isSafeInteger(salario)||salario<1)return;
  vistos.add(String(p.id));pool.push({p,tipo,salario});
 };
 // Somente jovens reais da própria academia, aptos por mérito.
 for(const p of mundo.academiasV2?.[nome]?.candidatos||[]){
  if(!p||p.id==null||ids.has(String(p.id))||p.clubeNome!==nome||p.aposentado||p.emprestimo||p.voce||p.indisponivel||p.suspenso||p.lesao?.jogosRestantes>0||!Number.isInteger(p.idade)||p.idade<18||p.idade>20||!normalizarPosicao(p.posicao)||!Number.isFinite(p.ovr)||p.ovr<1||p.ovr>99)continue;
  if(p.ovr<clube.forca-12&&!(p.potencial>=clube.forca+6))continue;
  registrar(p,'promocao');
 }
 for(const p of jogadores){
  if(!livreAptoReposicaoHistoria(p)||p.movimentos?.some(m=>m.ano===ano&&m.para&&m.de!==m.para)||p.ovr<clube.forca-23||p.ovr>clube.forca+10)continue;
  registrar(p,'livre');
 }
 let margem=teto-folha,promocoes=0;
 const cobertura=e=>diagnosticarElenco(e,{contarSecundarias:true}).totalFaltante;
 const temGoleiro=e=>e.some(p=>normalizarPosicao(p.posicao)==='GOL');
 while(elenco.length<meta){
  const falta=cobertura(elenco),semGoleiro=!temGoleiro(elenco);
  const aptos=pool.filter(x=>x.salario<=margem&&(x.tipo!=='promocao'||promocoes<3)).map(x=>({...x,ganho:falta-cobertura([...elenco,x.p]),goleiro:Number(semGoleiro&&normalizarPosicao(x.p.posicao)==='GOL')}));
  aptos.sort((a,b)=>b.goleiro-a.goleiro||b.ganho-a.ganho||a.salario-b.salario||b.p.ovr-a.p.ovr||String(a.p.id).localeCompare(String(b.p.id)));
  const melhor=aptos[0];if(!melhor)break;
  const {p,tipo,salario}=melhor;pool.splice(pool.findIndex(x=>x.p===p),1);elenco.push(p);margem-=salario;if(tipo==='promocao')promocoes++;
  resultado.acoes.push({id:String(p.id),tipo,posicao:normalizarPosicao(p.posicao),salario});
 }
 resultado.depois=elenco.length;resultado.margemFinal=margem;resultado.coberturaDepois=cobertura(elenco);resultado.goleiro=temGoleiro(elenco);
 resultado.motivo=elenco.length>=meta?'meta-numerica-atingida':'recursos-ou-atletas-insuficientes';
 return resultado;
}
