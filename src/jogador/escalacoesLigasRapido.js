import {escalarOnzePosicionalTecnico,FORMACOES_POSICIONAIS_TECNICO} from '../treinador/escalacaoPosicionalTecnico.js';
import {podeAtuarNaVaga} from '../simulacao/escalacaoApta.js';
import {pesosAutoriaHistoria} from '../simulacao/atributosAutoriaHistoria.js';
import {gerarLancesAoJogar} from '../simulacao/lancesMundo.js';
import {ESTILOS, formacaoTecnico} from './decisoesLigasRapidas.js';
import {setorJogador} from '../simulacao/forcaEquipe.js';
import {simularPlacarDeLiga} from '../treinador/classificacoesMundoTecnico.js';
import {geradorTecnico} from '../treinador/momentosTecnico.js';

export function elencosParaLigasRapidas(jogadores = [],{atributosHistoria=false}={}) {
  const elencos = Object.create(null);
  for (const atleta of jogadores) {
    if (atleta.aposentado || !atleta.clubeNome || atleta.id == null) continue;
    const pesos=atributosHistoria?pesosAutoriaHistoria(atleta):null;
    (elencos[atleta.clubeNome] ??= []).push({
      id: atleta.id, nome: atleta.nome, idade: atleta.idade ?? null, setor: setorJogador(atleta), ovr: atleta.ovr ?? 50,...(atributosHistoria?{posicao:atleta.posicao,posicoesSecundarias:atleta.posicoesSecundarias,...(atleta.familiaridadePosicionalHistoria?{familiaridadePosicionalHistoria:atleta.familiaridadePosicionalHistoria}:{}),indisponivel:atleta.indisponivel,suspenso:atleta.suspenso,lesao:atleta.lesao}:{}),...(pesos?{pesosAutoriaHistoria:pesos}:{}),
    });
  }
  return elencos;
}

// Cada ficha guarda os titulares e reservas que entraram em pares [id, minutos].
function escalar(clube, elenco, memoria, rodada, rng, tecnico, disciplina) {
  const formacao = formacaoTecnico(tecnico);
  const estilo = ESTILOS[formacao];
  const referencia = clube.elenco ?? clube.forca ?? 50;
  const ficha = {formacao, ...(tecnico ? {tecnico:tecnico.nome} : {}), minutos: [], ausencias: []};
  const setores = {};
  const trocas = [];
  for (const [setor, vagas] of Object.entries(estilo.vagas)) {
    const candidatos = [];
    for (const p of elenco) {
      if (p.setor !== setor) continue;
      const atual = memoria[p.id] ??= {};
      const carga = Math.max(0, (atual.carga ?? 0) - 24 * (rodada - (atual.rodada ?? rodada)));
      atual.carga = carga;
      atual.rodada = rodada;
      const cartoes = disciplina ? (atual.disciplina ??= {})[disciplina] ??= {} : atual;
      if (atual.lesionadoAte >= rodada || cartoes.suspenso) {
        ficha.ausencias.push(p.id, atual.lesionadoAte >= rodada ? 'lesão' : 'suspensão');
        if (!(atual.lesionadoAte >= rodada)) cartoes.suspenso = false;
        continue;
      }
      candidatos.push({p, atual, peso: p.ovr + (atual.forma ?? 0) - carga / 10 * estilo.rodagem + rng() * 2});
    }
    candidatos.sort((a, b) => b.peso - a.peso);
    const titulares = candidatos.slice(0, vagas);
    const melhorReserva = candidatos[vagas];
    const ultimoTitular = titulares.at(-1);
    if (melhorReserva && ultimoTitular &&
        melhorReserva.atual.carga >= 20 &&
        melhorReserva.peso + melhorReserva.atual.carga / 10 * estilo.rodagem > ultimoTitular.peso + ultimoTitular.atual.carga / 10 * estilo.rodagem) {
      ficha.ausencias.push(melhorReserva.p.id, 'poupado no início');
    }
    setores[setor] = (titulares.reduce((soma, t) => soma + t.p.ovr - t.atual.carga / 24, 0) +
      Math.max(0, vagas - titulares.length) * (referencia - 12)) / vagas;
    for (const t of titulares) ficha.minutos.push(t.p.id, 90);
    if (setor !== 'GOL' && titulares.length && candidatos[vagas]) {
      const cansado = titulares.reduce((a, b) => a.atual.carga >= b.atual.carga ? a : b);
      trocas.push({sai: cansado.p.id, entra: candidatos[vagas].p.id});
    }
  }
  ficha.titulares = ficha.minutos.length / 2;
  for (const [indice, {sai, entra}] of trocas.entries()) {
    const minuto = 62 + 7 * indice;
    const posicao = ficha.minutos.findIndex((id, i) => i % 2 === 0 && id === sai);
    ficha.minutos[posicao + 1] = minuto;
    ficha.minutos.push(entra, 90 - minuto);
  }
  const ataque = setores.ATA * .65 + setores.MEI * .35 + estilo.ataque;
  const defesa = setores.DEF * .60 + setores.GOL * .25 + setores.MEI * .15 + estilo.defesa;
  return {
    ficha,
    equipe: {...clube, ataque: ((clube.ataque ?? referencia) + ataque) / 2, defesa: ((clube.defesa ?? referencia) + defesa) / 2},
  };
}

// História v2: a IA usa a mesma ordem de emergência que o clube controlado.
function escalarHistoria(clube,elenco,base,memoria,rodada,tecnico,disciplina){
 const ausencias=[],vistos=new Set();
 const preparar=lista=>lista.flatMap(p=>{
  if(!p||p.id==null||p.aposentado||vistos.has(String(p.id)))return [];
  vistos.add(String(p.id));
  const atual=memoria[p.id]??={};
  atual.carga=Math.max(0,(atual.carga??0)-24*(rodada-(atual.rodada??rodada)));
  atual.rodada=rodada;
  const cartoes=disciplina?(atual.disciplina??={})[disciplina]??={}:atual;
  const lesao=atual.lesionadoAte>=rodada||p.lesao?.jogosRestantes>0;
  if(lesao||cartoes.suspenso||p.suspenso||p.indisponivel){
   ausencias.push(p.id,lesao?'lesão':cartoes.suspenso||p.suspenso?'suspensão':'indisponível');
   if(!lesao)cartoes.suspenso=false;return [];
  }
  // Projeção local de condição. Nunca altera o OVR natural no cadastro.
  return [{...p,ovrEfetivoHistoria:Math.max(1,p.ovr+(atual.forma??0)-atual.carga/10)}];
 });
 const profissionais=preparar(elenco),jovens=preparar(base);
 const preferida=formacaoTecnico(tecnico);
 const formacoes=[...new Set([Object.hasOwn(FORMACOES_POSICIONAIS_TECNICO,preferida)?preferida:'4-4-2',...Object.keys(FORMACOES_POSICIONAIS_TECNICO)])];
 const avaliar=formacao=>{
  const r=escalarOnzePosicionalTecnico(profissionais,formacao,{emergencia:true,baseTemporaria:jovens});
  const nota=r.titulares.reduce((n,t)=>n+(t.jogador?(t.jogador.ovrEfetivoHistoria??t.jogador.ovr??50):0),0);
  return {...r,nota};
 };
 const primeira=avaliar(formacoes[0]);
 // Só procura outra formação quando a preferida apresenta carência real.
 const melhor=primeira.vagasAbertas||primeira.titulares.some(t=>t.jogador?.improvisado||t.jogador?.baseTemporariaHistoria)
  ?[primeira,...formacoes.slice(1).map(avaliar)].sort((a,b)=>a.vagasAbertas-b.vagasAbertas||b.nota-a.nota)[0]:primeira;
 const titulares=melhor.titulares.filter(t=>t.jogador),n=titulares.length;
 const ficha={formacao:melhor.formacao,...(tecnico?{tecnico:tecnico.nome}:{}),minutos:[],ausencias,titulares:n};
 if(n<7)return {ficha:{...ficha,woInicialHistoria:true},equipe:clube,elencoPartida:[]};
 const elencoPartida=[],setores={GOL:[],DEF:[],MEI:[],ATA:[]};
 for(const {posicao,jogador:p} of titulares){
  const setor=setorJogador({posicao}),ovr=p.ovrEfetivoHistoria??p.ovr??50;
  setores[setor].push(ovr);elencoPartida.push({...p,setor,ovr});
  ficha.minutos.push(p.id,90);
 }
 // Preserva a gestão automática de minutos: até três trocas aptas, sem duplicar.
 const usados=new Set(titulares.map(t=>String(t.jogador.id)));
 let trocas=0;
 for(const setor of ['DEF','MEI','ATA']){
  const pares=titulares.filter(t=>setorJogador({posicao:t.posicao})===setor).sort((a,b)=>(memoria[b.jogador.id]?.carga??0)-(memoria[a.jogador.id]?.carga??0));
  const sai=pares.find(t=>melhor.banco.some(p=>!usados.has(String(p.id))&&podeAtuarNaVaga(p,t.posicao)));
  if(!sai)continue;
  const entra=melhor.banco.filter(p=>!usados.has(String(p.id))&&podeAtuarNaVaga(p,sai.posicao)).sort((a,b)=>(b.ovrEfetivoHistoria??b.ovr)-(a.ovrEfetivoHistoria??a.ovr))[0];
  if(!entra)continue;
  const minuto=62+7*trocas++;
  const indice=ficha.minutos.findIndex((id,i)=>i%2===0&&String(id)===String(sai.jogador.id));
  ficha.minutos[indice+1]=minuto;ficha.minutos.push(entra.id,90-minuto);
  usados.add(String(entra.id));elencoPartida.push({...entra,setor,ovr:entra.ovrEfetivoHistoria??entra.ovr??50});
 }
 const vagas=FORMACOES_POSICIONAIS_TECNICO[melhor.formacao];
 const referencia=clube.elenco??clube.forca??50;
 const media=setor=>{const total=vagas.filter(posicao=>setorJogador({posicao})===setor).length;return total?setores[setor].reduce((s,v)=>s+v,0)/total:referencia;};
 const ataque=media('ATA')*.65+media('MEI')*.35,defesa=media('DEF')*.60+media('GOL')*.25+media('MEI')*.15;
 const faltas=11-n;
 return {ficha,equipe:{...clube,ataque:Math.max(10,((clube.ataque??referencia)+ataque)/2-3*faltas),defesa:Math.max(10,((clube.defesa??referencia)+defesa)/2-3*faltas)},elencoPartida};
}

function registrar(ficha, memoria, saldo, rodada, rng, disciplina) {
  for (let i = 0; i < ficha.minutos.length; i += 2) {
    const id = ficha.minutos[i], minutos = ficha.minutos[i + 1];
    const atleta = memoria[id];
    atleta.minutos = (atleta.minutos ?? 0) + minutos;
    atleta.carga = Math.min(110, atleta.carga + minutos * .42);
    atleta.forma = Math.max(-5, Math.min(5, (atleta.forma ?? 0) * .75 +
      (Math.sign(saldo) + (rng() - .5) * 4) * minutos / 90));
    if (rng() < minutos / 90 * (.008 + atleta.carga / 2500)) {
      atleta.lesionadoAte = rodada + 1 + Math.floor(rng() * 3);
    }
    const cartoes = disciplina ? atleta.disciplina[disciplina] : atleta;
    if (rng() < minutos / 90 * .16) {
      cartoes.amarelos = (cartoes.amarelos ?? 0) + 1;
      if (cartoes.amarelos === 5) {
        cartoes.suspenso = true;
        cartoes.amarelos = 0;
      }
    }
  }
}

export function prepararPartidasLigasRapidas(elencos, seed, anteriores = {}, tecnicos = {}, memoriaExistente = null, {emergenciaHistoria=false,baseTemporaria={}}={}) {
  const memoria = memoriaExistente ?? Object.fromEntries(Object.entries(anteriores).map(([id, estado]) => [id, {...estado}]));
  const jogar = (casa, fora, rodadaCasa, rodadaFora, simular, disciplina = null) => {
    const rng = geradorTecnico(`${seed}|${casa.nome}|${fora.nome}|${rodadaCasa}${disciplina ? '|'+disciplina : ''}|escalacao`);
    const escalarTime=(clube,rodada)=>emergenciaHistoria&&Object.hasOwn(elencos,clube.nome)
      ? escalarHistoria(clube,elencos[clube.nome]||[],baseTemporaria[clube.nome]||[],memoria,rodada,tecnicos[clube.nome],disciplina)
      : elencos[clube.nome]?.length?escalar(clube,elencos[clube.nome],memoria,rodada,rng,tecnicos[clube.nome],disciplina):null;
    const a=escalarTime(casa,rodadaCasa),b=escalarTime(fora,rodadaFora);
    const woA=!!a?.ficha.woInicialHistoria,woB=!!b?.ficha.woInicialHistoria;
    if(woA||woB){
      const golsCasa=woA?0:3,golsFora=woB?0:3;
      const semJogo=x=>x?{...x.ficha,minutos:[]}:null;
      return {golsCasa,golsFora,vencedor:woA===woB?null:woA?fora.nome:casa.nome,sumula:[semJogo(a),semJogo(b)]};
    }
    const placar = simular(a?.equipe ?? casa, b?.equipe ?? fora);
    const saldo = placar.golsCasa - placar.golsFora;
    if (a) registrar(a.ficha, memoria, saldo, rodadaCasa, rng, disciplina);
    if (b) registrar(b.ficha, memoria, -saldo, rodadaFora, rng, disciplina);
    if(!a&&!b)return placar;
    const detalheRng=geradorTecnico(`${seed}|${casa.nome}|${fora.nome}|${rodadaCasa}|${disciplina||'liga'}|lances`);
    const lancesAtletas=[a?gerarLancesAoJogar(a.ficha,a.elencoPartida??elencos[casa.nome],placar.golsCasa,placar.golsFora,detalheRng):null,
      b?gerarLancesAoJogar(b.ficha,b.elencoPartida??elencos[fora.nome],placar.golsFora,placar.golsCasa,detalheRng):null];
    return {...placar,sumula:[a?.ficha??null,b?.ficha??null],...(lancesAtletas.some(Boolean)?{lancesAtletas}:{})};
  };
  const disputar = (casa, fora, rodada, formaCasa, formaFora, sorteio) =>
    jogar(casa, fora, rodada, rodada, (a,b) => simularPlacarDeLiga(a,b,formaCasa,formaFora,sorteio));
  return {disputar, jogar, memoria};
}
