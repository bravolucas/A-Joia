import {diagnosticarElenco,TOTAL_MINIMO_ELENCO,normalizarPosicao} from './profundidadeElenco.js';
import {folhasSalariaisHistoria} from '../treinador/emprestimoHistoria.js';
import {salarioMensalEuro} from './economia.js';
const id=p=>p?.id==null?null:String(p.id);
const ativo=p=>p&&!p.aposentado&&id(p)!==null;
const apto=p=>ativo(p)&&!p.indisponivel&&!p.suspenso&&!(p.lesao?.jogosRestantes>0);
const jovemAcademia=p=>apto(p)&&!p.emprestimo&&!p.voce&&Number.isFinite(p.idade)&&p.idade>=16&&p.idade<=20&&!!normalizarPosicao(p.posicao);
const grupos=(ps,chave)=>{const out={};for(const p of ps){const k=chave(p);out[k]=(out[k]||0)+1;}return out;};
const faixaIdade=p=>!Number.isFinite(p.idade)?'desconhecida':p.idade<=20?'16-20':p.idade<=23?'21-23':p.idade<=29?'24-29':p.idade<=35?'30-35':'36+';
const faixaOvr=p=>!Number.isFinite(p.ovr)?'desconhecida':p.ovr<50?'<50':p.ovr<60?'50-59':p.ovr<70?'60-69':p.ovr<80?'70-79':'80+';
const finito=n=>Number.isFinite(n)?n:null;
// Uma fotografia do cadastro vivo; a base não é somada ao elenco profissional.
export function auditarMercadoElencosHistoria(c,clubes){
 const m=c?.mundo||{},t=c?.tecnico||{},prof=new Map(),duplicados=[];
 for(const p of m.jogadores||[]){if(!ativo(p))continue;const k=id(p);if(prof.has(k)){duplicados.push(k);continue;}prof.set(k,p);}
 const todos=[...prof.values()],porClube=new Map();
 for(const p of todos){if(!p.clubeNome)continue;if(!porClube.has(p.clubeNome))porClube.set(p.clubeNome,[]);porClube.get(p.clubeNome).push(p);}
 const folhas=folhasSalariaisHistoria(todos,p=>p.salario??salarioMensalEuro(p));
 const academiaIds=new Set(),academiaDuplicados=[],linhas=[],vistos=new Set();
 let candidatosAcademia=0,potenciaisBase=0,profEmprestaveis=0;
 for(const cl of clubes||[]){
  if(!cl?.nome||vistos.has(cl.nome))continue;vistos.add(cl.nome);
  const nome=cl.nome,ps=porClube.get(nome)||[],a=m.academiasV2?.[nome],candidatos=[];
  for(const p of a?.candidatos||[]){if(!ativo(p))continue;const k=id(p);if(academiaIds.has(k)||prof.has(k)){academiaDuplicados.push(k);continue;}academiaIds.add(k);candidatos.push(p);}
  candidatosAcademia+=candidatos.length;
  const baseApta=candidatos.filter(jovemAcademia);
  // Potencial estrutural, não aprovação de cessão: a operação ainda não existe.
  const basePotencial=baseApta.filter(p=>Number.isInteger(p.contrato)&&p.contrato>=2);potenciaisBase+=basePotencial.length;
  const notas=ps.map(p=>p.ovr??0).sort((x,y)=>y-x),limiar=notas[10];
  const emprestaveis=ps.filter(p=>apto(p)&&!p.emprestimo&&!p.voce&&Number.isFinite(p.idade)&&p.idade<=23&&Number.isInteger(p.contrato)&&p.contrato>=2&&notas.length>11&&(p.ovr??0)<limiar);
  profEmprestaveis+=emprestaveis.length;
  const d=diagnosticarElenco(ps,{contarSecundarias:true});
  const fin=m.financasClubesV2?.[nome],g=t.gestao?.clube===nome&&t.gestao?.ano===t.ano?t.gestao:null;
  const folha=(folhas.get(nome)||0)+(g?.comissao||m.gestoesClubes?.[nome]?.comissao||[]).filter(p=>p.ano===t.ano).reduce((s,p)=>s+(Number.isFinite(p.salario)?p.salario:0),0);
  const teto=finito(g?.tetoSalarial??fin?.tetoSalarial);
  linhas.push({clube:nome,liga:t.ligasMundo?.[nome]||cl.liga||null,controlado:t.clube===nome,profissionais:ps.length,aptos:ps.filter(apto).length,base:candidatos.length,baseApta:baseApta.length,basePotencialCessao:basePotencial.length,profissionaisPotencialCessao:emprestaveis.length,emprestadosRecebidos:ps.filter(p=>p.emprestimo).length,deficitNumerico:Math.max(0,TOTAL_MINIMO_ELENCO-ps.length),carenciaPosicional:d.totalFaltante,faltantes:d.faltantes,folha,teto,margem:teto===null?null:teto-folha,caixa:finito(g?.saldo??m.caixaClubes?.[nome]??fin?.saldo),divida:finito(fin?.divida)});
 }
 const livres=todos.filter(p=>!p.clubeNome),livresContrataveis=livres.filter(p=>apto(p)&&p.contrato===0&&!p.emprestimo&&!p.voce);
 const emprestimos=todos.filter(p=>p.clubeNome&&p.emprestimo);
 const resumir=linhas=>({clubes:linhas.length,profissionais:linhas.reduce((s,x)=>s+x.profissionais,0),abaixo22:linhas.filter(x=>x.profissionais<TOTAL_MINIMO_ELENCO).length,abaixo11:linhas.filter(x=>x.profissionais<11).length,abaixo7:linhas.filter(x=>x.profissionais<7).length,aptosAbaixo11:linhas.filter(x=>x.aptos<11).length,aptosMaisBaseAbaixo7:linhas.filter(x=>x.aptos+x.baseApta<7).length,carenciaPosicional:linhas.filter(x=>x.carenciaPosicional>0).length,vagasNumericas:linhas.reduce((s,x)=>s+x.deficitNumerico,0),vagasPosicionais:linhas.reduce((s,x)=>s+x.carenciaPosicional,0),semMargem:linhas.filter(x=>x.margem!==null&&x.margem<=0).length});
 const resumo=resumir(linhas);
 const porControle={ia:resumir(linhas.filter(x=>!x.controlado)),humano:resumir(linhas.filter(x=>x.controlado))};
 return {resumo,porControle,clubes:linhas.sort((a,b)=>a.profissionais-b.profissionais||b.carenciaPosicional-a.carenciaPosicional||a.clube.localeCompare(b.clube)),mercado:{livres:livres.length,livresAptosContratoZero:livresContrataveis.length,livresPorIdade:grupos(livres,faixaIdade),livresPorOvr:grupos(livres,faixaOvr),livresPorPosicao:grupos(livres,p=>normalizarPosicao(p.posicao)||'desconhecida'),emprestimosAtivos:emprestimos.length,emprestimosJovens:emprestimos.filter(p=>p.idade<=23).length,emprestimosFormadosNaBase:emprestimos.filter(p=>p.daBase||p.origem==='base').length,profissionaisPotencialCessao:profEmprestaveis,candidatosAcademia,potenciaisBase},duplicados:{profissionais:duplicados,academia:academiaDuplicados}};
}
// Estado reduzido, por ID. Comparar fotografias revela fluxos líquidos sem
// inventar motivos ou contar o mesmo jogador como reposição em dois clubes.
// Assinatura estável: registros antigos, inclusive não finais, não comprovam uma nova saída.
const assinarMovimentoF8=m=>JSON.stringify(m,Object.keys(m||{}).sort());
export function fotografiaVinculosHistoria(c){
 return new Map((c?.mundo?.jogadores||[]).filter(p=>id(p)!==null).map(p=>[id(p),{clube:p.clubeNome||null,aposentado:!!p.aposentado,emprestimo:!!p.emprestimo,contrato:p.contrato??null,nome:p.nome??null,posicao:p.posicao??null,movimentoFinal:p.movimentos?.at(-1)?{...p.movimentos.at(-1)}:null,assinaturasMovimentos:[...new Set((p.movimentos||[]).map(assinarMovimentoF8))]}]));
}
export function fluxosElencosHistoria(antes,c){
 const atual=fotografiaVinculosHistoria(c),clubes={},mercado={saidasParaLivre:0,livresContratados:0,aposentadoriasLivres:0,novosProfissionais:0};
 const inc=(clube,chave)=>{if(clube){const o=clubes[clube]??={};o[chave]=(o[chave]||0)+1;}};
 for(const [k,a] of antes){
  if(a.aposentado)continue;const p=atual.get(k);
  if(!p){inc(a.clube,'removidoSemMarcador');continue;}
  if(p.aposentado){inc(a.clube,'aposentadoria');if(!a.clube)mercado.aposentadoriasLivres++;continue;}
  if(a.clube===p.clube)continue;
  if(!p.clube){inc(a.clube,'saidaParaLivre');mercado.saidasParaLivre++;continue;}
  if(!a.clube){inc(p.clube,'livreContratado');mercado.livresContratados++;continue;}
  const tipo=a.emprestimo&&!p.emprestimo?'retornoEmprestimo':p.emprestimo&&!a.emprestimo?'emprestimo':'mudancaClube';
  inc(a.clube,tipo+'Saida');inc(p.clube,tipo+'Entrada');
 }
 for(const [k,p] of atual)if(!antes.has(k)&&!p.aposentado&&p.clube){inc(p.clube,'novoProfissional');mercado.novosProfissionais++;}
 return {clubes,mercado};
}

// Identifica o registro real da saída. Se não houver evento novo compatível,
 // classifica como não explicado, sem deduzir causa de mudança líquida.
export function detalharSaidasMercadoF8(antes,c,clubes){
 const atuais=new Map((c?.mundo?.jogadores||[]).map(p=>[id(p),p])),r=[];
 for(const [k,a] of antes){
  if(a.aposentado||!a.clube||!clubes.has(a.clube))continue;
  const p=atuais.get(k);if(p&&!p.aposentado&&p.clubeNome===a.clube)continue;
  const novoClube=p?.clubeNome||null;
  const anteriores=new Set(a.assinaturasMovimentos??(a.movimentoFinal?[assinarMovimentoF8(a.movimentoFinal)]:[]));
  const recente=m=>!!m&&((Number.isInteger(m.temporada)&&m.temporada===c.mundo?.temporada)||(Number.isInteger(m.ano)&&Number.isInteger(c.tecnico?.ano)&&(m.ano===c.tecnico.ano-1||m.ano===c.tecnico.ano)));
  const novos=(p?.movimentos||[]).filter(m=>!anteriores.has(assinarMovimentoF8(m))&&recente(m));
  const movimento=novos.findLast(m=>m.de===a.clube&&(m.para||null)===novoClube&&m.de!==m.para);
  // Uma mesma janela pode conter liberação e contratação livre. Exigir
  // os dois registros, em ordem, para não confundir com venda do antigo clube.
  const fim=novos.findIndex(m=>m.tipo==='fim-contrato'&&m.de===a.clube&&!m.para);
  const chegada=fim>=0&&novoClube?novos.slice(fim+1).find(m=>m.tipo==='livre'&&!m.de&&m.para===novoClube):null;
  const cadeia=chegada?[novos[fim],chegada]:null;
  const causa=!p?'registro-ausente':p.aposentado?'aposentadoria':cadeia?'fim-contrato-recontratacao-livre':movimento?.tipo||'sem-movimento-confirmado';
  r.push({id:k,nome:a.nome,posicao:a.posicao,de:a.clube,para:novoClube,contratoAntes:a.contrato,contratoDepois:p?.contrato??null,causa,movimento:cadeia?cadeia[0]:movimento||null,...(cadeia?{cadeia}: {})});
 }
 return r;
}
