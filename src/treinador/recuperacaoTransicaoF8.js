import {diagnosticarElenco,normalizarPosicao} from '../simulacao/profundidadeElenco.js';
import {salarioMensalEuro,valorMercadoEuro,VERSAO_ECONOMIA} from '../simulacao/economia.js';
import {promoverJovemBaseV2} from './baseFormacaoV2.js';
import {registroCentral,podarCentral} from '../simulacao/transferenciasMundo.js';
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
 const pool=[],vistos=new Set(),idsAcademias=new Map();
 for(const a of Object.values(mundo.academiasV2||{}))for(const p of a?.candidatos||[])if(p?.id!=null){const k=String(p.id);idsAcademias.set(k,(idsAcademias.get(k)||0)+1);}
 const registrar=(p,tipo)=>{
  if(p.id==null||vistos.has(String(p.id)))return;
  const salario=salarioMensalEuro({...p,liga:clube.liga});
  if(!Number.isSafeInteger(salario)||salario<1)return;
  vistos.add(String(p.id));pool.push({p,tipo,salario});
 };
 // Somente jovens reais da própria academia, aptos por mérito.
 for(const p of mundo.academiasV2?.[nome]?.candidatos||[]){
  if(!p||p.id==null||ids.has(String(p.id))||idsAcademias.get(String(p.id))!==1||p.clubeNome!==nome||p.aposentado||p.emprestimo||p.voce||p.indisponivel||p.suspenso||p.lesao?.jogosRestantes>0||!Number.isInteger(p.idade)||p.idade<18||p.idade>20||!normalizarPosicao(p.posicao)||!Number.isFinite(p.ovr)||p.ovr<1||p.ovr>99)continue;
  if(p.ovr<clube.forca-12&&!(p.potencial>=clube.forca+6))continue;
  registrar(p,'promocao');
 }
 for(const p of jogadores){
  if(idsAcademias.has(String(p.id))||!livreAptoReposicaoHistoria(p)||p.movimentos?.some(m=>m.ano===ano&&m.para&&m.de!==m.para)||p.ovr<clube.forca-23||p.ovr>clube.forca+10)continue;
  registrar(p,'livre');
 }
 let margem=teto-folha,promocoes=(mundo.academiasV2?.[nome]?.promocoes||[]).filter(p=>p.ano===ano).length;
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

// Executor isolado para a passagem ENTRE temporadas, antes do novo clube
// preparar seu elenco. Não roda a virada anual, não altera temporadas antigas.
// O chamador deve comprovar a transição e o contexto da janela.
export function executarRecuperacaoTransicaoF8({mundo,clube,clubeControlado,ano}={}){
 const nome=clube?.nome,fin=mundo?.financasClubesV2?.[nome];
 const vazio=(motivo,plano=null)=>({mundo,plano,executadas:[],motivo});
 if(!Number.isSafeInteger(mundo?.temporada)||mundo.temporada<0||fin?.ultimoAno!==ano-1)return vazio('contexto-financeiro-nao-confirmado');
 const plano=planejarRecuperacaoTransicaoF8({mundo,clube,clubeControlado,ano});
 if(!plano?.acoes.length)return vazio(plano?.motivo||'contexto-invalido',plano);
 const academia=mundo.academiasV2?.[nome],promovidos=[],livres=new Map(),central=[],executadas=[];
 const temporada=mundo.temporada+1;
 for(const a of plano.acoes){
  if(a.tipo==='promocao'){
   const p=academia?.candidatos?.find(p=>String(p.id)===a.id);
   if(!p)return vazio('candidato-ausente',plano);
   const atleta=promoverJovemBaseV2(p,ano,clube);
   if(atleta.salario!==a.salario)return vazio('salario-divergente',plano);
   promovidos.push(atleta);
  }else{
   const p=mundo.jogadores.find(p=>String(p.id)===a.id);
   if(!livreAptoReposicaoHistoria(p))return vazio('livre-indisponivel',plano);
   const contrato=p.idade>=(normalizarPosicao(p.posicao)==='GOL'?37:35)?1:p.idade>=32?2:3;
   const atleta={...p,clubeNome:nome,liga:clube.liga,contrato,salario:a.salario,economia:VERSAO_ECONOMIA,movimentos:[...(p.movimentos||[]),{ano,temporada,tipo:'livre',de:null,para:nome,valor:0,moeda:'EUR'}].slice(-30)};
   atleta.valor=valorMercadoEuro(atleta);livres.set(a.id,atleta);
   central.push(registroCentral({ano,temporada,p:atleta,de:null,para:nome,valor:0,tipo:'livre'}));
  }
  executadas.push(a);
 }
 const jogadores=mundo.jogadores.map(p=>livres.get(String(p.id))||p).concat(promovidos);
 const ids=new Set(promovidos.map(p=>String(p.id)));
 const novaAcademia=promovidos.length?{...academia,candidatos:academia.candidatos.filter(p=>!ids.has(String(p.id))),promocoes:[...(academia.promocoes||[]),...promovidos.map(p=>({id:p.id,nome:p.nome,posicao:p.posicao,ano,ovr:p.ovr,potencial:p.potencial,merito:true,recuperacaoF8:true}))].slice(-60)}:academia;
 const comissao=(mundo.gestoesClubes?.[nome]?.comissao||[]).filter(p=>p.ano===ano).reduce((s,p)=>s+(Number.isFinite(p.salario)?p.salario:0),0);
 const folhaMensal=(folhasSalariaisHistoria(jogadores,p=>p.salario??salarioMensalEuro(p)).get(nome)||0)+comissao;
 if(folhaMensal>fin.tetoSalarial||folhaMensal!==plano.folha+executadas.reduce((s,a)=>s+a.salario,0))return vazio('folha-divergente',plano);
 return {mundo:{...mundo,jogadores,...(promovidos.length?{academiasV2:{...mundo.academiasV2,[nome]:novaAcademia}}:{}),...(central.length?{transferencias:podarCentral([...(mundo.transferencias||[]),...central],temporada)}:{}),financasClubesV2:{...mundo.financasClubesV2,[nome]:{...fin,folhaMensal}}},plano,executadas,motivo:plano.motivo};
}

/** Recupera apenas o clube da última edição concluída sob comando humano.
 * A chamada ocorre antes da próxima pré-temporada, ou do ano sem emprego.
 * Não inventa transição em saves antigos sem arquivo/contabilidade confirmados.
 */
export function recuperarExClubeAntesDaTemporadaF8(c,clubes=[]){
 const t=c?.tecnico,ultima=t?.temporadas?.at(-1);
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.fase!=='resultado'||t.copasEmJogo||t.finaisPendentes?.length||t.aposentado||!ultima?.clube||ultima.tipoEquipe==='selecao'||ultima.ano!==t.ano-1)return c;
 const arquivo=t.universo||c.universo;
 if(!arquivo?.anos?.includes(ultima.ano))return c;
 const controlado=t.tipoEquipe==='selecao'||t.demitido||t.desempregado?null:t.clube;
 if(ultima.clube===controlado)return c;
 const cadastro=clubes.find(x=>x.nome===ultima.clube);
 if(!cadastro)return c;
 const fin=c.mundo?.financasClubesV2?.[cadastro.nome];
 // Referência institucional, não a força artificialmente reduzida por faltar elenco.
 const forca=Number.isFinite(fin?.forcaInstitucional)?fin.forcaInstitucional:cadastro.forca;
 const clube={...cadastro,forca,liga:t.ligasMundo?.[cadastro.nome]||cadastro.liga};
 const r=executarRecuperacaoTransicaoF8({mundo:c.mundo,clube,clubeControlado:controlado,ano:t.ano});
 return r.executadas.length?{...c,mundo:r.mundo}:c;
}
