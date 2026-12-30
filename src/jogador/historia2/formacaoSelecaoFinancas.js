import {resolverLanceBaseH3} from './lancesBaseH3.js';
// H3/H12/H13 — formação e projeções sobre dados existentes, sem alterar regras.
const lista=x=>Array.isArray(x)?x:[];
const txt=x=>typeof x==='string'&&x.trim()?x:null;
const num=x=>Number.isFinite(x)?x:null;
const inteiro=x=>Number.isSafeInteger(x)&&x>=0?x:null;
const focos={GOL:['defesa','passe','fisico'],ZAG:['defesa','fisico','passe'],LD:['velocidade','defesa','passe'],LE:['velocidade','defesa','passe'],ALE:['velocidade','passe','fisico'],ALD:['velocidade','passe','fisico'],VOL:['defesa','passe','fisico'],MC:['passe','fisico','drible'],MEI:['passe','drible','finalizacao'],MD:['velocidade','passe','drible'],ME:['velocidade','passe','drible'],PD:['velocidade','drible','finalizacao'],PE:['velocidade','drible','finalizacao'],SA:['finalizacao','passe','drible'],ATA:['finalizacao','fisico','drible']};
// Aos 16 anos a nota geral fica entre 45 e 60; este é o corte de quem já se destaca.
export const NOTA_APROVADO_BASE_H3=52;
export function focosFormacaoH3(posicao){return [...(focos[posicao]||[])];}
export function registrarPrologoH3(c,foco,{optIn=false}={}){
 if(optIn!==true||!txt(c?.museuId)||c.diario||c.tecnico||c.aposentado||c.flags?.baseEscolhida||c.idade!==16||lista(c.temporadas).length||!focosFormacaoH3(c.posicao).includes(foco)||Object.hasOwn(c,'formacaoH3'))return c;
 const avaliacao=focosFormacaoH3(c.posicao).map(a=>({atributo:a,valor:num(c.attrs?.[a])}));
 return {...c,formacaoH3:{versao:1,atletaId:c.museuId,ano:c.ano,origem:txt(c.origem),posicao:c.posicao,foco,avaliacao}};
}
export function consultarFormacaoH3(c){
 const f=c?.formacaoH3;if(f?.versao!==1||f.atletaId!==c.museuId)return null;
 const avaliacao=lista(f.avaliacao).filter(a=>txt(a?.atributo)).map(a=>({atributo:a.atributo,valor:num(a.valor)}));
 const progresso=avaliacao.map(a=>{const atual=num(c.attrs?.[a.atributo]);return {...a,atual,variacao:atual!==null&&a.valor!==null?atual-a.valor:null};});
 const estreias=lista(c.temporadas).filter(t=>Number.isInteger(t?.ano)&&t.ano>=f.ano&&Number.isSafeInteger(t.jogos)&&t.jogos>0).map(t=>t.ano);
 return {...f,avaliacao,progresso,primeiroContrato:c.flags?.baseEscolhida===true?txt(c.primeiroClube):null,estreia:estreias.length?Math.min(...estreias):null};
}
const estatSelecao=s=>s&&typeof s==='object'?{jogos:inteiro(s.jogos),minutos:inteiro(s.minutos),gols:inteiro(s.gols),assistencias:inteiro(s.assist),semSofrer:inteiro(s.semSofrer)}:null;
export function projetarSelecaoH12(c,caminho=null){
 if(!c)return null;
 const nacionalidade=txt(c.nac),e=c.jornada?.elencoSelecao;
 const valido=!!(e&&nacionalidade&&e.nac===nacionalidade&&Number.isInteger(e.ano)&&e.ano<=c.ano);
 const usuario=valido?e.usuario:null;
 const campanhas=[];
 for(const t of lista(c.temporadas)){
  if(!Number.isInteger(t?.ano)||t.ano>=c.ano)continue;
  for(const [tipo,cp] of [['copaMundo',t.copa],['continentalSelecao',t.selecao],['amistosos',t.amistososSelecao]]){
   if(!cp||typeof cp.convocado!=='boolean')continue;
   campanhas.push({ano:t.ano,tipo,nome:txt(cp.nome),nac:txt(cp.nac)??txt(cp.elenco?.nac),convocado:cp.convocado,jogos:inteiro(cp.jogos),gols:inteiro(cp.gols),assistencias:inteiro(cp.assist),resultado:txt(cp.resultado)});
  }
 }
 const posicao=txt(c.posicao);
 const vistos=new Set();
 const rivais=valido?lista(e.jogadores).filter(p=>{
  if(p?.id==null||p.voce||p.posicao!==posicao||!txt(p.nome)||vistos.has(String(p.id))||(c.mundoId!=null&&String(p.id)===String(c.mundoId)))return false;
  vistos.add(String(p.id));return true;
 }).map(p=>({id:String(p.id),nome:p.nome,ovr:num(p.ovr)})).sort((a,b)=>(b.ovr??-1)-(a.ovr??-1)).slice(0,8):[];
 return {nacionalidade,convocacoes:inteiro(c.selecao?.convocacoes),referencia:caminho?{elegivel:caminho.elegivel===true,corte:num(caminho.corte),ovr:num(caminho.ovr),rotulo:txt(caminho.rotulo),aviso:txt(caminho.aviso)}:null,
  anoElenco:valido?e.ano:null,escopos:{copaMundo:estatSelecao(usuario?.estatisticas),continentalSelecao:estatSelecao(usuario?.estatisticasContinentais),amistosos:estatSelecao(usuario?.estatisticasAmistosos)},rivais,campanhas:campanhas.sort((a,b)=>b.ano-a.ano).slice(0,24)};
}
const ganhosValidos=g=>g!==null&&typeof g==='object'&&!Array.isArray(g)&&['salario','bonus','comissao','manutencao','total'].some(k=>Number.isFinite(g[k]));
export function projetarFinancasH13(c){
 if(!c)return null;
 const extrato=lista(c.temporadas).filter(t=>Number.isInteger(t?.ano)&&t.ano<c.ano&&ganhosValidos(t.ganhos)).map(t=>{
  const {salario,bonus,comissao,manutencao,total}=t.ganhos,patrocinio=Number.isFinite(t.ganhos.patrocinio)?t.ganhos.patrocinio:0,vida=num(t.ganhos.vida)||0;
  const completos=[salario,bonus,comissao,manutencao,total].every(Number.isFinite);
  return {ano:t.ano,clube:txt(t.clube),salario:num(salario),bonus:num(bonus),patrocinio:patrocinio||null,marcaPatrocinio:txt(t.ganhos.marcaPatrocinio),comissao:num(comissao),manutencao:num(manutencao),vida:vida||null,liquido:num(total),patrimonioFinal:num(t.patrimonio),conciliado:completos?Math.abs(salario+bonus+patrocinio-comissao-manutencao-vida-total)<.001:null};
 }).sort((a,b)=>b.ano-a.ano).slice(0,24);
 return {unidade:'mil EUR',patrimonio:num(c.patrimonio),ganhosTotais:num(c.ganhosTotais),salarioAnual:num(c.contrato?.salario),temporadasContrato:inteiro(c.contrato?.restantes),investimentos:lista(c.investimentos).filter(x=>txt(x)),extrato,temporadasSemExtrato:lista(c.temporadas).filter(t=>Number.isInteger(t?.ano)&&t.ano<c.ano&&!ganhosValidos(t.ganhos)).length};
}
// Simulador de orçamento apenas: nenhuma compra, rendimento ou benefício esportivo.
export function simularOrcamentoH13(patrimonio,despesa,reserva=0){
 if(![patrimonio,despesa,reserva].every(v=>Number.isFinite(v)&&v>=0))return null;
 const saldo=Math.round((patrimonio-despesa)*1000)/1000;
 return {saldo,viavel:saldo>=0&&saldo>=reserva,deficit:Math.max(0,Math.round((reserva-saldo)*1000)/1000)};
}

// Avaliação opcional de base: três sessões distintas, sem alterar atributos profissionais.
export function registrarSessaoBaseH3(c,atributo,{optIn=false}={}){
 const f=c?.formacaoH3;
 if(optIn!==true||f?.versao!==1||f.atletaId!==c.museuId||c.idade!==16||c.diario||c.tecnico||c.aposentado||c.flags?.baseEscolhida||c.ano!==f.ano||lista(c.temporadas).length)return c;
 const permitidos=focosFormacaoH3(f.posicao),sessoes=lista(f.sessoes);
 if(!permitidos.includes(atributo)||sessoes.length>=3||sessoes.some(s=>s?.atributo===atributo))return c;
 const inicial=f.avaliacao?.find(a=>a?.atributo===atributo)?.valor;
 if(!Number.isFinite(inicial)||inicial<0||inicial>100)return c;
 const nota=Math.round(Math.min(100,inicial+(atributo===f.foco?5:0)));
 return {...c,formacaoH3:{...f,sessoes:[...sessoes,{atributo,nota}]}};
}
export function resultadoBaseH3(c){
 const f=c?.formacaoH3;if(f?.versao!==1||f.atletaId!==c.museuId)return null;
 const permitidos=focosFormacaoH3(f.posicao),sessoes=lista(f.sessoes);
 if(permitidos.length!==3||sessoes.length>3||new Set(sessoes.map(s=>s?.atributo)).size!==sessoes.length||sessoes.some(s=>!permitidos.includes(s?.atributo)||!Number.isFinite(s.nota)||s.nota<0||s.nota>100))return null;
 const media=sessoes.length===3?Math.round(sessoes.reduce((a,s)=>a+s.nota,0)/3):null;
 return {sessoes:sessoes.map(s=>({...s})),restantes:3-sessoes.length,media,resultado:media===null?'em-avaliacao':media>=NOTA_APROVADO_BASE_H3?'aprovado':'em-desenvolvimento'};
}

// Interesse indicativo sobre oportunidades existentes; não cria contratos nem elimina opções.
export function interesseClubeBaseH3(c,forca){
 const r=resultadoBaseH3(c);
 if(r?.media==null||!Number.isFinite(forca)||forca<0||forca>100)return null;
 const diferenca=r.media-forca;
 return diferenca>=5?'alto':diferenca>=-8?'moderado':'baixo';
}

// Três amistosos de avaliação, separados das estatísticas profissionais.
export function jogarAmistosoBaseH3(c,{optIn=false,escolha=null}={}){
 const f=c?.formacaoH3,r=resultadoBaseH3(c);
 if(optIn!==true||r?.media==null||c.idade!==16||c.ano!==f.ano||c.flags?.baseEscolhida||c.diario||c.tecnico||c.aposentado||lista(c.temporadas).length)return c;
 const jogos=lista(f.amistosos);if(jogos.length>=3)return c;
 const rodada=jogos.length+1;
 let seed=2166136261;for(const ch of String(c.museuId)+':base:'+rodada)seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0;
 let nota=Math.max(0,Math.min(100,r.media+(escolha?(seed%9)-4:(seed%21)-10)));
 // Espalha a semente e usa os bits altos: com os baixos, todo atleta repetia os placares.
 seed=Math.imul(seed^(seed>>>15),2246822507)>>>0;seed=(seed^(seed>>>13))>>>0;
 const sorte=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);};
 const adversario=['Sub-17 regional','Sub-17 visitante','Seleção regional sub-17'][rodada-1];
 let golsEquipe=Math.min(5,sorte(4)+(nota>=70?1:0)),golsAdversario=sorte(4);
 const atacante=['ATA','PE','PD','SA'].includes(f.posicao),goleiro=f.posicao==='GOL';
 let gols=goleiro?0:Math.min(golsEquipe,atacante?sorte(3):sorte(2));
 let assistencias=goleiro?0:Math.min(golsEquipe-gols,sorte(2));
 // Decisão do jogo: sorteio próprio por escolha, então recarregar não muda o resultado.
 let lance=null;
 if(escolha){
  let h=2166136261;for(const ch of [c.museuId,'lance',rodada,escolha].join(':'))h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;
  h=Math.imul(h^(h>>>15),2246822507)>>>0;h=(h^(h>>>13))>>>0;
  lance=resolverLanceBaseH3({posicao:f.posicao,rodada,escolha,atributos:c.attrs,sorteio:h/4294967296});
  if(!lance)return c;
  nota=Math.max(0,Math.min(100,nota+lance.ajuste));
  if(lance.efeito){golsEquipe++;if(lance.efeito==='gol')gols++;else assistencias++;}
 }
 const partida={...(lance?{lance}:{}),rodada,nota,adversario,golsEquipe,golsAdversario,gols,assistencias,minutos:90,...(goleiro?{defesas:1+sorte(7),semSofrerGol:golsAdversario===0}:{})};
 return {...c,formacaoH3:{...f,amistosos:[...jogos,partida]}};
}
export function mediaAmistososBaseH3(c){
 const f=c?.formacaoH3,j=lista(f?.amistosos);
 if(f?.versao!==1||f.atletaId!==c.museuId||j.length!==3||j.some((x,i)=>x?.rodada!==i+1||!Number.isFinite(x.nota)||x.nota<0||x.nota>100))return null;
 return Math.round(j.reduce((s,x)=>s+x.nota,0)/3);
}

export function relatorioObservadorH3(c){
 const tecnica=resultadoBaseH3(c),esportiva=mediaAmistososBaseH3(c);
 if(tecnica?.media==null||esportiva==null)return null;
 const ordenadas=[...tecnica.sessoes].sort((a,b)=>b.nota-a.nota||a.atributo.localeCompare(b.atributo));
 const merito=Math.round(tecnica.media*.6+esportiva*.4);
 return {merito,tecnica:tecnica.media,esportiva,pontoForte:ordenadas[0].atributo,focoDesenvolvimento:ordenadas.at(-1).atributo,recomendacao:merito>=NOTA_APROVADO_BASE_H3?'Pronto para avaliação profissional':'Acompanhar desenvolvimento'};
}

// Quem estava na mesa e desistiu depois dos amistosos: só conta como recusa quando o
// clube é forte demais para o mérito mostrado. Sempre restam três propostas.
export function registrarRecusasBaseH3(c,antes,depois){
 const relatorio=relatorioObservadorH3(c);
 if(!relatorio||c.formacaoH3.recusas)return c;
 const ficaram=new Set(lista(depois).map(o=>o?.clube)),recusas=lista(antes).filter(o=>txt(o?.clube)&&!ficaram.has(o.clube)&&Number.isFinite(o.forca)&&o.forca>relatorio.merito+8).map(o=>o.clube);
 return {...c,formacaoH3:{...c.formacaoH3,recusas}};
}
