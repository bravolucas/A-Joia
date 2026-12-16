// Academia anual fictícia, exclusiva do treinador História v2.
import {folhasSalariaisHistoria} from './emprestimoHistoria.js';
import {MINIMOS_ELENCO,diagnosticarElenco} from '../simulacao/profundidadeElenco.js';
import {evoluirAtributosHistoria} from '../simulacao/perfilAtletaHistoria.js';
import {nacionalidadeAcademiaHistoria} from '../simulacao/nacionalidadeAcademiaHistoria.js';
import {nacionalidadeNovoAtletaLiga} from '../simulacao/nacionalidadesLiga.js';
import {gerarNomeRegional} from '../simulacao/nomesRegionais.js';
import {posicoesSecundariasNewgen} from '../simulacao/posicoesSecundariasNewgen.js';
import {salarioMensalEuro,valorMercadoEuro,VERSAO_ECONOMIA,fatorLiga} from '../simulacao/economia.js';
import {perfilInstitucionalClube} from './perfilInstitucional.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const hash=s=>[...String(s)].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
function gerador(seed){let h=hash(seed);return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
const inteiro=(rng,a,b)=>a+Math.floor(rng()*(b-a+1));
const posicoes=Object.keys(MINIMOS_ELENCO);
export function estruturaBaseV2(clube){
 const perfil=perfilInstitucionalClube(clube.nome),f=Number.isFinite(clube.forcaInstitucional)?clube.forcaInstitucional:Number.isFinite(clube.forca)?clube.forca:60;
 return {perfil:perfil.id,estrutura:clamp(Math.round(45+(f-60)*.5+fatorLiga(clube.liga)*12+(perfil.id==='formador'?10:0)),30,88),turma:perfil.id==='formador'?5:3};
}
export function potencialNewgenV2(rng,estrutura=55){
 const r=rng();
 // Faixas iniciais: 45% comuns, 34% úteis, 16% bons, 4.5% destaques, 0.5% raros.
 const [a,b]=r<.45?[44,61]:r<.79?[62,70]:r<.95?[71,81]:r<.995?[82,91]:[92,99];
 return clamp(inteiro(rng,a,b)+clamp(Math.round((estrutura-55)/12),-2,3),40,99);
}
// Probabilidades por turma, não bônus somados ao teto de todos os atletas.
// Mesmo uma academia de elite gera jovens comuns; excepcional >=92 é raro.
export function potencialNewgenHistoria(rng,estrutura=55){
 const q=clamp(Number.isFinite(estrutura)?estrutura:55,30,95),f=(q-30)/65;
 const raro=.003+.007*f,destaque=.03+.045*f,bom=.13+.13*f,util=.30+.06*f;
 const r=clamp(rng(),0,1);
 const [a,b]=r<raro?[92,99]:r<raro+destaque?[82,91]:r<raro+destaque+bom?[71,81]:r<raro+destaque+bom+util?[62,70]:[44,61];
 return Math.min(b,inteiro(rng,a,b));
}
export function criarJovemBaseV2(clube,ano,posicao,id,seed='base',opcoes={}){
 const rng=gerador(seed+'|'+id),base=estruturaBaseV2(clube);
 // Alcance de recrutamento depende da estrutura institucional, não da força
 // momentânea do elenco. A distribuição permanece aleatória e limitada.
 const forca=clube.forcaInstitucional??clube.forca??60;
 const vantagem=clamp(Math.round((forca-60)*.32),-4,10);
 // F13.1 (História): o alcance institucional desloca o potencial de forma limitada
 // (−5 a +10). Sem isso, toda academia gera jovens equivalentes e o mundo converge
 // para o meio ao longo das décadas. A raridade segue a mesma distribuição.
 const atual=Number.isFinite(clube.forca)?clube.forca:forca,referencia=.7*forca+.3*atual;
 const alcanceHistoria=clamp(Math.round((referencia-70)*.4),-5,10);
 const potencial=opcoes.historia?clamp(potencialNewgenHistoria(rng,opcoes.estrutura??base.estrutura)+alcanceHistoria,40,99):clamp(potencialNewgenV2(rng,base.estrutura)+vantagem,40,99);
 const idade=inteiro(rng,16,18),nac=opcoes.historia?nacionalidadeAcademiaHistoria(clube.liga,rng,opcoes.estrutura??base.estrutura):nacionalidadeNovoAtletaLiga(clube.liga,rng),ovr=clamp(potencial-inteiro(rng,10,22)+(idade-16),35,Math.min(73,potencial));
 const p={id,nome:gerarNomeRegional(nac,rng),nac,posicao,idade,ovr,potencial,picoIdade:inteiro(rng,26,30)+(posicao==='GOL'?2:0),clubeNome:clube.nome,clubeOrigem:clube.nome,liga:clube.liga,daBase:true,origem:'base',anoEntradaBase:ano,profissionalismo:inteiro(rng,35,90),traco:'',estilo:'',gols:0,assist:0,jogos:0,nota:0,carreira:{gols:0,assist:0,jogos:0,titulos:0,bolasDeOuro:0,premios:0,temporadas:0},aposentado:false,contrato:3};
 p.salario=salarioMensalEuro(p);p.valor=valorMercadoEuro(p);p.economia=VERSAO_ECONOMIA;
 const alternativas=posicoesSecundariasNewgen(p);if(alternativas.length)p.posicoesSecundarias=alternativas;
 return p;
}
export function evoluirAtletaV2(p,{variacao=0,utilizacao=.5,estrutura=55,treino=0}={}){
 const ovr=Number.isFinite(p.ovr)?p.ovr:50,potencial=Number.isFinite(p.potencial)?Math.max(ovr,p.potencial):ovr;
 const uso=clamp(utilizacao,0,1),prof=clamp((p.profissionalismo??60)/100,.35,.95),pico=p.picoIdade??(p.posicao==='GOL'?30:28);
 if(p.idade>pico)return clamp(ovr+Math.min(0,Math.round(variacao-(uso<.25&&p.posicao!=='GOL'?1:0))),35,99);
 const idade=p.idade??25,gap=Math.max(0,potencial-ovr);
 const taxa=(idade<=21?.26:idade<=24?.20:.12)*(.45+.55*uso)*(.75+.5*prof)*(.8+estrutura/250);
 const bruto=gap*taxa+clamp(treino,0,1)*.5;
 const ganho=Math.min(gap,idade<=21?6:idade<=24?4:2,Math.max(0,Math.round(bruto)));
 return clamp(ovr+ganho,35,99);
}
// Entre jovens já elegíveis por mérito, prioriza cobertura comprovável
// sempre que existir lacuna posicional real, mesmo em plantéis com 22+ atletas.
// Não reduz o limiar de mérito, nem altera orçamento ou limite de promoções.
export function ordenarPromocoesMeritoF8(aptos,elenco){
 const nota=p=>p.ovr+.35*(p.potencial-p.ovr);
 const comparar=(a,b)=>nota(b)-nota(a)||String(a.id).localeCompare(String(b.id));
 const falta=diagnosticarElenco(elenco,{contarSecundarias:true}).totalFaltante;
 if(falta===0)return [...aptos].sort(comparar);
 return aptos.map(p=>({p,ganho:falta-diagnosticarElenco([...elenco,p],{contarSecundarias:true}).totalFaltante}))
  .sort((a,b)=>b.ganho-a.ganho||comparar(a.p,b.p)).map(x=>x.p);
}
export function promoverJovemBaseV2(p,ano,clube){return {...p,liga:clube.liga,clubeNome:clube.nome,anoPromocaoBase:ano,origem:'base',contrato:3,salario:salarioMensalEuro({...p,liga:clube.liga}),valor:valorMercadoEuro({...p,liga:clube.liga,contrato:3})};}
// Avança cada academia uma vez por ano. Só atletas promovidos entram no cadastro profissional.
export function atualizarAcademiasV2({jogadores,clubes,academias={},ano,seed='base',historia=false,promocaoAutomatica=!historia,promocaoMeritoIA=null}){
 const novos=[...jogadores],saida={...academias},ids=new Set(novos.map(p=>String(p.id))),porClube=new Map(),processados=new Set();
 for(const a of Object.values(academias))for(const p of a.candidatos||[])ids.add(String(p.id));
 for(const p of novos)if(!p.aposentado&&p.clubeNome){if(!porClube.has(p.clubeNome))porClube.set(p.clubeNome,[]);porClube.get(p.clubeNome).push(p);}
 const folhas=promocaoMeritoIA?folhasSalariaisHistoria(jogadores,p=>p.salario??salarioMensalEuro(p)):null;
 for(const c of clubes){
  if(!c.nome||processados.has(c.nome))continue;processados.add(c.nome);
  const anterior=academias[c.nome],projeto=historia?anterior?.projetoEstrutura:null,concluido=projeto&&ano>=projeto.anoConclusao,estrutura=concluido?projeto.alvo:anterior?.estrutura??estruturaBaseV2(c).estrutura,elenco=porClube.get(c.nome)||[],rng=gerador(seed+'|'+c.nome+'|'+ano),novoAno=anterior?.ultimoAno!==ano;
  let candidatos=(anterior?.candidatos||[]).map(p=>({...p,liga:c.liga}));
  if(novoAno){const delta=anterior?Math.max(1,ano-anterior.ultimoAno):0;candidatos=candidatos.map(p=>{const q={...p,idade:p.idade+delta};q.ovr=evoluirAtletaV2(q,{utilizacao:.65,estrutura});if(historia){const atributos=evoluirAtributosHistoria(p,q,{ano,seed,utilizacao:.65});if(atributos)q.atributosHistoria=atributos;}return q;}).filter(p=>p.idade<=20);}
  let seq=anterior?.ultimoAno===ano?anterior.sequencia||0:0;
  const gerar=pos=>{let id;do{id='base-v2:'+encodeURIComponent(c.nome)+':'+ano+':'+seq++;}while(ids.has(id));ids.add(id);return criarJovemBaseV2(c,ano,pos,id,seed,{historia,estrutura});};
  if(novoAno){const turma=estruturaBaseV2(c).turma;for(let i=0;i<turma;i++)candidatos.push(gerar(posicoes[inteiro(rng,0,posicoes.length-1)]));}
  const faltas=diagnosticarElenco(elenco,{contarSecundarias:true}).faltantes,promocoes=[];
  // História usa a academia temporariamente; não gera nem promove atleta por mera carência.
  if(promocaoAutomatica)for(const [pos,qtd] of Object.entries(faltas))for(let i=0;i<qtd;i++){
   const p=candidatos.filter(p=>p.posicao===pos).sort((a,b)=>b.ovr-a.ovr||b.potencial-a.potencial||String(a.id).localeCompare(String(b.id)))[0]||gerar(pos);
   candidatos=candidatos.filter(x=>x.id!==p.id);
   const atleta=promoverJovemBaseV2(p,ano,c);novos.push(atleta);elenco.push(atleta);promocoes.push({id:p.id,nome:p.nome,posicao:p.posicao,ano,ovr:p.ovr,potencial:p.potencial});
  }
  // A IA pode promover por mérito na virada anual, nunca para tapar uma posição.
  // O treinador humano decide as próprias promoções; sem orçamento conhecido, nenhuma.
  const teto=promocaoMeritoIA?.tetos?.[c.nome],saldo=promocaoMeritoIA?.caixa?.[c.nome];
  if(historia&&novoAno&&promocaoMeritoIA&&c.nome!==promocaoMeritoIA.clubeControlado&&Number.isFinite(teto)&&Number.isFinite(saldo)&&saldo>=0){
   let folha=(folhas.get(c.nome)||0)+(promocaoMeritoIA.comissoes?.[c.nome]||0),n=0;
   const referencia=c.forcaInstitucional??c.forca??60;
   let aptos=candidatos.filter(p=>p.idade>=18&&(p.ovr>=referencia-12||p.potencial>=referencia+6));
   while(aptos.length&&n<3&&elenco.length<30){
    const p=ordenarPromocoesMeritoF8(aptos,elenco)[0];aptos=aptos.filter(x=>String(x.id)!==String(p.id));
    const atleta=promoverJovemBaseV2(p,ano,c);
    if(!Number.isFinite(atleta.salario)||folha+atleta.salario>teto)continue;
    folha+=atleta.salario;n++;candidatos=candidatos.filter(x=>x.id!==p.id);novos.push(atleta);elenco.push(atleta);
    promocoes.push({id:p.id,nome:p.nome,posicao:p.posicao,ano,ovr:p.ovr,potencial:p.potencial,merito:true});
   }
  }
  candidatos=candidatos.sort((a,b)=>b.potencial-a.potencial||a.idade-b.idade||String(a.id).localeCompare(String(b.id))).slice(0,12);
  saida[c.nome]={...(historia?{projetoEstrutura:concluido?null:projeto??null,ultimoInvestimento:anterior?.ultimoInvestimento??null}:{}),estrutura,ultimoAno:ano,sequencia:seq,candidatos,promocoes:[...(anterior?.promocoes||[]),...promocoes].slice(-60)};
 }
 return {jogadores:novos,academias:saida};
}
