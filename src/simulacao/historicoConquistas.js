import {indexarLances} from './lancesMundo.js';
import LZString from 'lz-string';
/**
 * Acervo de conquistas dos atletas.
 * As súmulas anuais e os dados do elenco usam formatos compactos diferentes;
 * o arquivo unifica fontes verificáveis sem transformar títulos do clube em
 * títulos automáticos de todos os seus jogadores.
 */
const somenteNumero = n => Number.isFinite(n) ? Math.trunc(n) : null;
const texto = n => String(n ?? '').trim();
export const premioIndividual = tipo =>
  /bola.?de?.?ouro|bolaouro|bota.?de?.?ouro|botaouro|yashin|artilh|melhor.?jog|melhor.?da|revela[cç][aã]o|pr[eê]mio|premio|luva.?de?.?ouro|golden.?boot|golden.?ball/i.test(texto(tipo));
export const nomePremio = tipo => ({
  'bola-de-ouro':'Bola de Ouro','bolaOuro':'Bola de Ouro',
  'botaOuro':'Bota de Ouro','bota-de-ouro':'Bota de Ouro',
  'yashin':'Troféu Yashin','artilheiro':'Artilheiro',
  'melhor-jogador':'Melhor jogador','revelacao':'Revelação'
})[texto(tipo)] || texto(tipo).replace(/[-_]/g,' ');

export function registroConquista(ano,categoria,nome,clube,tipo=''){
  const identificador=texto(nome),temporada=somenteNumero(ano);
  if(!identificador||!['titulo','premio'].includes(categoria))return null;
  return [temporada,categoria,identificador,texto(clube),texto(tipo)];
}
export function expandirConquista(x){
  if(Array.isArray(x)){
    if(x.length<4)return null;
    const [ano,categoria,nome,clube,tipo='']=x;
    return registroConquista(ano,categoria,nome,clube,tipo)
      ? {ano:somenteNumero(ano),categoria,nome,clube,tipo} : null;
  }
  if(!x || typeof x!=='object')return null;
  const tipo=texto(x.tipo),categoria=x.categoria|| (premioIndividual(tipo||x.nome)?'premio':'titulo');
  return expandirConquista(registroConquista(x.ano,categoria,x.nome,x.clube,tipo));
}
export function combinarConquistas(...colecoes){
  const mapa=new Map();
  for(const itens of colecoes)for(const item of itens||[]){
    const linha=expandirConquista(item);
    if(!linha)continue;
    const key=[linha.ano,linha.categoria,linha.nome.toLowerCase(),linha.clube.toLowerCase()].join('|');
    if(!mapa.has(key))mapa.set(key,registroConquista(linha.ano,linha.categoria,linha.nome,linha.clube,linha.tipo));
  }
  return [...mapa.values()].sort((a,b)=>(b[0]??0)-(a[0]??0)||a[2].localeCompare(b[2],'pt-BR'));
}

export function conquistasDoCadastroMundo(jogador){
  if(!jogador)return [];
  const titulos=(jogador.titulosConquistados||[]).filter(r=>Array.isArray(r)&&r.length>=5)
    .map(([,ano,tipo,nome,clube])=>registroConquista(ano,'titulo',nome,clube,tipo));
  const premios=(jogador.premiacoesIndividuais||[]).filter(r=>Array.isArray(r)&&r.length>=4)
    .map(([,ano,tipo,clube])=>registroConquista(ano,'premio',nomePremio(tipo),clube,tipo));
  return combinarConquistas(titulos,premios);
}

export function conquistasDaTemporadaUsuario(card){
  if(!card||!Number.isFinite(card.ano))return [];
  const clube=typeof card.clube==='string'?card.clube:card.clube?.nome||'';
  return combinarConquistas((card.titulos||[]).filter(t=>t&&typeof t==='object')
    .map(t=>registroConquista(card.ano,premioIndividual(t.tipo||t.nome)?'premio':'titulo',
      texto(t.nome),(/selecao|copaMundo/i.test(t.tipo)?card.selecao?.nome||clube:clube),t.tipo)));
}

// Recuperação de saves anteriores: campeão arquivado + participação nominal
// no mesmo clube/competição/ano. Nunca usar apenas a lista de campeões do clube.
// Descompacta somente edições candidatas do atleta consultado, não todo o mundo.
const tiposColetivos=new Set(['liga','copa','continental','mundial','estadual']);
const campoLinha=(linha,indice,nome)=>Array.isArray(linha)?linha[indice]:linha?.[nome];
function participouPeloCampeao(edicao,id){
  const clube=edicao.campeao;
  try{
    const mapa=indexarLances(edicao);
    if(mapa)for(const [chave,registros] of mapa){
      let jogo;try{jogo=JSON.parse(chave);}catch{continue;}
      if(!Array.isArray(jogo)||!Number.isFinite(jogo[2])||!Number.isFinite(jogo[3]))continue;
      const lado=jogo[0]===clube?0:jogo[1]===clube?1:-1;
      if(lado<0)continue;
      for(const lados of registros){
        const ficha=lados?.[lado],i=ficha?.ids?.findIndex(k=>String(k)===id)??-1;
        if(i>=0&&(!Number.isFinite(ficha.minutos?.[i])||ficha.minutos[i]>0))return true;
      }
    }
    // Algumas versões antigas guardaram partidas diretamente, sem o índice.
    if(Array.isArray(edicao.jogos))for(const j of edicao.jogos){
      if(!Number.isFinite(j?.golsCasa)||!Number.isFinite(j?.golsFora))continue;
      const lado=j.casa===clube?0:j.fora===clube?1:-1;
      if(lado<0)continue;
      const ficha=j.lancesAtletas?.[lado],i=ficha?.ids?.findIndex(k=>String(k)===id)??-1;
      if(i>=0&&(!Number.isFinite(ficha.minutos?.[i])||ficha.minutos[i]>0))return true;
      const minutos=j.sumula?.[lado]?.minutos;
      if(Array.isArray(minutos))for(let k=0;k+1<minutos.length;k+=2)
        if(String(minutos[k])===id&&Number.isFinite(minutos[k+1])&&minutos[k+1]>0)return true;
    }
  }catch{/* Um arquivo ilegível não deve impedir a consulta dos outros anos. */}
  return false;
}
// Saves antigos não registram inscrição completa por competição. A ficha
// nominal comprova convocação; a linha anual comprova vínculo de elenco,
// desde que a edição tenha partidas reais e não haja movimento conflitante.
function temJogoDoCampeao(e){
 const clube=e.campeao;
 if(Array.isArray(e.jogos))return e.jogos.some(j=>(j.casa===clube||j.fora===clube)&&Number.isFinite(j.golsCasa)&&Number.isFinite(j.golsFora));
 const {nomes=[],partidas=[]}=e.jogos||{},i=nomes.indexOf(clube);
 return i>=0&&partidas.some(j=>(j[0]===i||j[1]===i)&&Number.isFinite(j[2])&&Number.isFinite(j[3]));
}
function relacionadoPeloCampeao(e,id){
 const pertence=folha=>folha?.clube===e.campeao&&[...(folha.titulares||[]).map(v=>v.jogador),...(folha.banco||[])].some(p=>p?.id!=null&&String(p.id)===id);
 try{
  if(Array.isArray(e.jogos))return e.jogos.some(j=>Number.isFinite(j.golsCasa)&&Number.isFinite(j.golsFora)&&(j.casa===e.campeao||j.fora===e.campeao)&&pertence(j.escalacao));
  const {nomes=[],partidas=[],registrosHistoria}=e.jogos||{},i=nomes.indexOf(e.campeao);
  if(i<0||!registrosHistoria)return false;
  const registros=JSON.parse(LZString.decompressFromUTF16(registrosHistoria));
  return partidas.some((j,k)=>(j[0]===i||j[1]===i)&&Number.isFinite(j[2])&&Number.isFinite(j[3])&&pertence(registros[k]?.escalacao));
 }catch{return false;}
}
function vinculoAnualLegado(e,historico,jogador){
 const linhas=historico.filter(l=>campoLinha(l,0,'ano')===e.ano);
 if(!linhas.length||linhas.some(l=>campoLinha(l,1,'clube')!==e.campeao))return false;
 // Uma chegada intermediária conhecida não prova vínculo antes de uma copa.
 if(jogador?.chegadaIntermediariaHistoria?.ano===e.ano&&e.tipo!=='liga')return false;
 const movimentos=(jogador?.movimentos||[]).filter(m=>m?.ano===e.ano&&m.de&&m.para&&m.de!==m.para);
 if(movimentos.some(m=>m.para===e.campeao&&m.de!==e.campeao))return false;
 // Ano anterior em outro clube não impede título de liga no elenco atual;
 // em copas antigas sem datas, exigir prova nominal nesses casos.
 const anterior=historico.find(l=>campoLinha(l,0,'ano')===e.ano-1);
 if(e.tipo!=='liga'&&anterior&&campoLinha(anterior,1,'clube')!==e.campeao)return false;
 return temJogoDoCampeao(e);
}
export function recuperarConquistasArquivadas(u,id,existentes=[],{elencoHistoria=false,jogador=null}={}){
  const historico=u.atletas?.[id]?.historico||[];
  const disputadas=new Set();
  for(const linha of historico){
    const ano=campoLinha(linha,0,'ano'),comps=campoLinha(linha,10,'porCompeticao');
    if(!Number.isFinite(ano)||!Array.isArray(comps))continue;
    for(const comp of comps)if(campoLinha(comp,1,'jogos')>0)
      disputadas.add(JSON.stringify([ano,campoLinha(comp,0,'nome')]));
  }
  const conhecidos=new Set(existentes.map(expandirConquista).filter(x=>x?.categoria==='titulo').map(x=>JSON.stringify([x.ano,x.nome,x.clube])));
  const recuperados=[];
  for(const e of u.edicoes||[]){
    if(!e?.campeao||typeof e.campeao!=='string'||e.historicoIncompleto||e.finalPendente||!tiposColetivos.has(e.tipo))continue;
    const chave=JSON.stringify([e.ano,e.nome,e.campeao]);
    if(conhecidos.has(chave))continue;
    const disputou=disputadas.has(JSON.stringify([e.ano,e.nome]));
    const anoRegistrado=historico.some(l=>campoLinha(l,0,'ano')===e.ano);
    if(!disputou&&!(elencoHistoria&&anoRegistrado))continue;
    const comprovado=disputou&&participouPeloCampeao(e,id);
    const vinculo=elencoHistoria&&anoRegistrado&&(vinculoAnualLegado(e,historico,jogador)||relacionadoPeloCampeao(e,id));
    if(!comprovado&&!vinculo)continue;
    conhecidos.add(chave);
    recuperados.push(registroConquista(e.ano,'titulo',e.nome,e.campeao,e.tipo));
  }
  return recuperados;
}

// O acervo das seleções já guarda títulos por ID; não é necessário simular
// novamente as partidas nem confundir a nacionalidade com participação.
const tiposTituloSelecao=new Set(['copaMundo','continentalSelecao']);
export const conquistaDeSelecao=t=>tiposTituloSelecao.has(t?.tipo);
export function conquistasDasSelecoes(u,id){
  const saida=[];
  const edicoes=new Map((u.edicoes||[]).filter(e=>e?.nome&&Number.isFinite(e.ano)).map(e=>[JSON.stringify([e.ano,e.nome]),e]));
  for(const [pais,selecao] of Object.entries(u.selecoes||{})){
    const atleta=selecao?.atletas?.[id];
    if(!atleta||!(atleta.jogos>0)||!Array.isArray(atleta.titulos))continue;
    for(const t of atleta.titulos){
      if(!t?.nome||!Number.isFinite(t.ano)||!atleta.anos?.includes(t.ano))continue;
      const e=edicoes.get(JSON.stringify([t.ano,t.nome]));
      // Confirma o vencedor oficial e exclui eliminatórias e torneios pendentes.
      if(!e||!tiposTituloSelecao.has(e.tipo)||e.campeao!==pais||e.finalPendente||e.historicoIncompleto)continue;
      saida.push(registroConquista(t.ano,'titulo',t.nome,pais,e.tipo));
    }
  }
  return saida;
}

export function conquistasDoJogador(c={},jogadorId='voce'){
  const id=String(jogadorId),u=c.tecnico?.universo||c.universo||{};
  const atleta=u.atletas?.[id],elencoHistoria=c.tecnico?.modalidade==='historia'&&c.tecnico?.motorTecnicoVersao===2;
  const jogador=id==='voce'?null:(c.mundo?.jogadores||[]).find(p=>String(p.id)===id)??(elencoHistoria?c.mundo?.historicoBaseTemporariaHistoria?.[id]??Object.values(c.mundo?.academiasV2||{}).flatMap(a=>a.candidatos||[]).find(p=>String(p.id)===id):null);
  const existentes=atleta?.conquistas||[];
  const cadastro=conquistasDoCadastroMundo(jogador);
  const usuario=id==='voce'?
    [...(c.lista||[]).map(t=>{
      const clubePremio=t.clube==='Individual'
        ? (c.temporadas||[]).find(ano=>ano.ano===t.ano)?.clube||t.clube
        : t.clube;
      return registroConquista(t.ano,premioIndividual(t.tipo||t.nome)?'premio':'titulo',
        t.nome,clubePremio,t.tipo);
    }),...(c.temporadas||[]).flatMap(conquistasDaTemporadaUsuario)] : [];
  // Compatibilidade com saves anteriores ao arquivo de conquistas: um título
  // do clube só pode ser creditado quando há jogos do próprio atleta na copa.
  const legado=(atleta?.historico||[]).flatMap(linha=>{
    const ano=Array.isArray(linha)?linha[0]:linha.ano;
    const clube=Array.isArray(linha)?linha[1]:linha.clube;
    const titulos=Array.isArray(linha)?linha[7]:linha.titulos;
    const comps=Array.isArray(linha)?linha[10]:linha.porCompeticao;
    if(!Array.isArray(titulos)||!Array.isArray(comps))return [];
    const disputadas=new Set(comps.filter(x=>(Array.isArray(x)?x[1]:x.jogos)>0)
      .map(x=>Array.isArray(x)?x[0]:x.nome));
    return titulos.filter(nome=>disputadas.has(nome))
      .map(nome=>registroConquista(ano,'titulo',nome,clube,'registro-de-participacao'));
  });
  const registrados=combinarConquistas(existentes,cadastro,usuario,legado);
  const recuperados=id==='voce'?[]:recuperarConquistasArquivadas(u,id,registrados,{elencoHistoria,jogador});
  const selecoes=id==='voce'?[]:conquistasDasSelecoes(u,id);
  return combinarConquistas(selecoes,registrados,recuperados).map(expandirConquista);
}
export function resumoConquistas(c={},jogadorId='voce'){
  const todas=conquistasDoJogador(c,jogadorId);
  const titulos=todas.filter(x=>x.categoria==='titulo');
  const premios=todas.filter(x=>x.categoria==='premio');
  const porAno=new Map();
  for(const item of todas){
    const key=item.ano ?? 'Sem ano';
    if(!porAno.has(key))porAno.set(key,[]);
    porAno.get(key).push(item);
  }
  return {todas,titulos,premios,porAno:[...porAno].map(([ano,itens])=>({ano,itens}))};
}
