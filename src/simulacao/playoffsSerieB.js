/**
 * Campeonato Brasileiro Série B (regulamento de 2026 em diante).
 * Após 38 rodadas, 1º e 2º sobem; 3º x 6º e 4º x 5º disputam
 * dois jogos. O 3º/4º manda a volta e avança se o agregado empatar.
 * Não há prorrogação, pênaltis ou gol fora de casa.
 *
 * Recebe classificação já ordenada e sorteador injetado para que a
 * passagem de temporada produza sempre um único resultado persistível.
 */
import {geradorTecnico} from '../treinador/momentosTecnico.js';
const limitar = (valor, minimo, maximo) => Math.max(minimo, Math.min(maximo, valor));

function poisson(media, rng) {
  const limite = Math.exp(-media);
  let tentativas = 0, produto = 1;
  do {
    tentativas += 1;
    produto *= limitar(Number(rng()), 0, 0.9999999999);
  } while (produto > limite && tentativas < 35);
  return tentativas - 1;
}

function partida(casa, fora, forcas, rng, fase, usuario=null, estrategia='manter') {
  const nivelCasa = Number(forcas[casa]) || 55;
  const nivelFora = Number(forcas[fora]) || 55;
  const ajuste=estrategia==='atacar'?[.26,.18]:estrategia==='proteger'?[-.16,-.25]:[0,0];
  const casaA=usuario===casa?ajuste[0]:usuario===fora?ajuste[1]:0;
  const foraA=usuario===fora?ajuste[0]:usuario===casa?ajuste[1]:0;
  const golsCasa = poisson(limitar(1.55 + (nivelCasa - nivelFora) * 0.032+casaA, 0.25, 4.2), rng);
  const golsFora = poisson(limitar(1.10 + (nivelFora - nivelCasa) * 0.03+foraA, 0.20, 3.7), rng);
  return { fase, casa, fora, golsCasa, golsFora };
}

function resumirConfronto(melhor,pior,melhorIndice,piorIndice,indice,ida,volta){
    const golsMelhor = ida.golsFora + volta.golsCasa;
    const golsPior = ida.golsCasa + volta.golsFora;
    const pontosJogo = (pro, contra) => pro > contra ? 3 : pro === contra ? 1 : 0;
    const pontosMelhor = pontosJogo(ida.golsFora, ida.golsCasa) + pontosJogo(volta.golsCasa, volta.golsFora);
    const pontosPior = pontosJogo(ida.golsCasa, ida.golsFora) + pontosJogo(volta.golsFora, volta.golsCasa);
    // REC Série B 2026, art. 13: primeiro pontos nos dois jogos, depois saldo,
    // e somente persistindo o empate prevalece a posição na fase regular.
    const criterio = pontosMelhor !== pontosPior ? 'pontos-playoff'
      : golsMelhor !== golsPior ? 'saldo-agregado' : 'melhor-campanha';
    const classificado = pontosMelhor !== pontosPior ? (pontosMelhor > pontosPior ? melhor : pior)
      : golsMelhor >= golsPior ? melhor : pior;
    return {
      chave: indice + 1,
      confronto: `${melhorIndice + 1}º x ${piorIndice + 1}º`,
      melhorCampanha: melhor,
      adversario: pior,
      mandanteVolta: melhor,
      jogos: [ida, volta],
      agregado: { [melhor]: golsMelhor, [pior]: golsPior },
      pontosPlayoff: { [melhor]: pontosMelhor, [pior]: pontosPior },
      classificado,
      criterio,
    };
}

export function resolverPlayoffsSerieB(classificacao, forcas = {}, rng = Math.random) {
  if (!Array.isArray(classificacao) || classificacao.length !== 20) return null;
  const nomes = classificacao.map(linha => linha?.nome);
  if (nomes.some(nome => typeof nome !== 'string' || !nome) || new Set(nomes).size !== 20) return null;

  const confrontos = [[2, 5], [3, 4]].map(([melhorIndice, piorIndice], indice) => {
    const melhor = nomes[melhorIndice], pior = nomes[piorIndice];
    const ida = partida(pior, melhor, forcas, rng, 'ida');
    const volta = partida(melhor, pior, forcas, rng, 'volta');
    return resumirConfronto(melhor,pior,melhorIndice,piorIndice,indice,ida,volta);
  });

  return {
    regulamento: 'serie-b-2026',
    faseRegular: 38,
    acessoDireto: nomes.slice(0, 2),
    confrontos,
    promovidos: [...nomes.slice(0, 2), ...confrontos.map(c => c.classificado)],
  };
}


/**
 * A mesma temporada pode ser consultada novamente pelo histórico ou pelo
 * encerramento das copas. Reaproveita a chave já registrada quando ela continua
 * válida para esta classificação, sem sortear outros classificados no mesmo ano.
 */
export function resolverOuReusarPlayoffsSerieB(classificacao, forcas = {}, rng = Math.random, anterior = null) {
  const nomes = Array.isArray(classificacao) ? classificacao.map(linha => linha?.nome) : [];
  const pares = [[2, 5], [3, 4]];
  const anteriores = anterior?.confrontos;
  const conferirChave = (chave, indice) => {
    const [melhorIndice, piorIndice] = pares[indice];
    const melhor = nomes[melhorIndice], pior = nomes[piorIndice];
    const [ida, volta] = chave?.jogos || [];
    if (!ida || !volta || chave.melhorCampanha !== melhor || chave.adversario !== pior ||
        ida.casa !== pior || ida.fora !== melhor || volta.casa !== melhor || volta.fora !== pior) return false;
    const gols = [ida.golsCasa, ida.golsFora, volta.golsCasa, volta.golsFora];
    if (!gols.every(n => Number.isInteger(n) && n >= 0)) return false;
    const golsMelhor = ida.golsFora + volta.golsCasa;
    const golsPior = ida.golsCasa + volta.golsFora;
    const pontos = (a, b) => a > b ? 3 : a === b ? 1 : 0;
    const pontosMelhor = pontos(ida.golsFora, ida.golsCasa) + pontos(volta.golsCasa, volta.golsFora);
    const pontosPior = pontos(ida.golsCasa, ida.golsFora) + pontos(volta.golsFora, volta.golsCasa);
    const classificado = pontosMelhor !== pontosPior
      ? (pontosMelhor > pontosPior ? melhor : pior)
      : golsMelhor >= golsPior ? melhor : pior;
    return chave.classificado === classificado;
  };
  if (nomes.length === 20 && new Set(nomes).size === 20 &&
      anterior?.regulamento === 'serie-b-2026' &&
      Array.isArray(anteriores) && anteriores.length === 2 &&
      anteriores.every(conferirChave) &&
      JSON.stringify(anterior.acessoDireto) === JSON.stringify(nomes.slice(0, 2)) &&
      JSON.stringify(anterior.promovidos) === JSON.stringify([
        ...nomes.slice(0, 2), ...anteriores.map(chave => chave.classificado),
      ])) return anterior;
  return resolverPlayoffsSerieB(classificacao, forcas, rng);
}

const PARES_SERIE_B=[[2,5],[3,4]];
/** State contains no future result; one strategy is accepted per leg. */
export function iniciarPlayoffInterativoSerieB(classificacao,clube,forcas={},seed='',dataInicial=12.12){
 const nomes=classificacao?.map(x=>x?.nome)||[];
 if(nomes.length!==20||nomes.some(n=>!n)||new Set(nomes).size!==20)return null;
 const indice=nomes.indexOf(clube),chave=PARES_SERIE_B.findIndex(p=>p.includes(indice));
 if(chave<0)return null;
 return {versao:1,clube,nomes,chave,forcas:{...forcas},seed:String(seed),dataInicial,jogos:[]};
}
export function proximoPlayoffSerieB(p){
 if(!p||p.jogos.length>=2)return null;
 const [a,b]=PARES_SERIE_B[p.chave],melhor=p.nomes[a],pior=p.nomes[b],volta=p.jogos.length===1;
 const casa=volta?melhor:pior,fora=volta?pior:melhor;
 return {tipo:'playoff',chave:`${p.seed}|serieB|${p.chave}|${p.jogos.length}`,fase:volta?'volta':'ida',rodada:39+p.jogos.length,total:40,data:p.dataInicial+p.jogos.length*.23,casa:casa===p.clube,mandante:casa,visitante:fora,adversario:casa===p.clube?fora:casa,melhorCampanha:melhor,ida:p.jogos[0]||null,motivoImportancia:'Playoff de acesso à Série A'};
}
export function avancarPlayoffSerieB(p,chave,estrategia='manter'){
 const prox=proximoPlayoffSerieB(p);
 if(!prox||prox.chave!==chave||!['manter','atacar','proteger'].includes(estrategia))return null;
 const rng=geradorTecnico(prox.chave);
 const jogo={...partida(prox.mandante,prox.visitante,p.forcas,rng,prox.fase,p.clube,estrategia),estrategia};
 const estado={...p,jogos:[...p.jogos,jogo]};
 if(estado.jogos.length<2)return {estado,jogo,resultadoFinal:null};
 const confrontos=PARES_SERIE_B.map(([a,b],i)=>{
  const melhor=p.nomes[a],pior=p.nomes[b];
  const [ida,volta]=i===p.chave?estado.jogos:[partida(pior,melhor,p.forcas,geradorTecnico(`${p.seed}|serieB|${i}|0`),'ida'),partida(melhor,pior,p.forcas,geradorTecnico(`${p.seed}|serieB|${i}|1`),'volta')];
  return resumirConfronto(melhor,pior,a,b,i,ida,volta);
 });
 const resultadoFinal={regulamento:'serie-b-2026',faseRegular:38,acessoDireto:p.nomes.slice(0,2),confrontos,promovidos:[...p.nomes.slice(0,2),...confrontos.map(c=>c.classificado)]};
 return {estado,jogo,resultadoFinal};
}
