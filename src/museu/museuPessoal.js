import {feitoEstadualHistoricoValido} from '../dados/estaduaisHistoricos.js';
import {lerPersistente} from '../simulacao/armazenamentoMundo.js';
import {arquivos} from '../simulacao/arquivoPermanente.js';
import {lerCarreira,compactarRegistro} from '../simulacao/arquivoSave.js';
import {SAVE_HISTORIA,SAVE_EXPRESS,SAVE_TREINADOR} from '../simulacao/chavesCarreira.js';
import {podioTemporada,destaquesMuseu,marcasMuseu} from './curadoriaMuseu.js';
import {conquistouLiga} from '../historia/historiaFutebol.js';
import {anoRegistroTemporada,CLUBES,NACIONALIDADES,LIGAS,nomeDosTitulos} from '../dados/data.js';
import {competenciaMuseu} from './museu.js';
const n=x=>Number.isFinite(x)?Math.max(0,x):0;
const texto=x=>typeof x==='string'?x:'';
const slug=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const hash=s=>[...s].reduce((h,v)=>Math.imul(h^v.charCodeAt(0),16777619)>>>0,2166136261).toString(36);
const armazenamento=arquivos;
const premio=t=>/bola.?ouro|bota.?ouro|yashin|artilheiro|premio|melhor|revelacao/i.test(t.tipo||'');
const anoDe=(t,c)=>anoRegistroTemporada(c,t);
export const SALAS_MUSEU=[{id:'entrada',nome:'Salão de entrada',sub:'Uma vida em exposição',numero:'01'},{id:'camisas',nome:'Sala das camisas',sub:'Os lugares que viraram casa',numero:'02'},{id:'trofeus',nome:'Sala dos troféus',sub:'Cada conquista tem uma história',numero:'03'},{id:'lembrancas',nome:'Arquivo de lembranças',sub:'Os detalhes que ficaram',numero:'04'},{id:'tunel',nome:'Túnel da carreira',sub:'Volte a cada capítulo',numero:'05'},{id:'selecao',nome:'A camisa do país',sub:'Quando você representou uma nação',numero:'06'},{id:'pessoas',nome:'Quem esteve com você',sub:'Encontros que marcaram o caminho',numero:'07'},{id:'treinador',nome:'Do campo ao banco',sub:'Uma nova maneira de fazer história',numero:'08'}];
export const CHAVE_CURADORIA='ajoia_museu_pessoal_v1';
export function identidadeMuseuPessoal(c={},modo='rapido',temporadas=[]){const ts=c.temporadas||temporadas;return `${modo}:${c.museuId||c.codigo||hash([c.nome,c.nac||c.nacionalidade,c.primeiroClube,ts[0]?.clube,anoDe(ts[0],c)].join('|'))}`;}
function limpoPreferencias(p={},ids){p=p&&typeof p==='object'?p:{};const permite=id=>typeof id==='string'&&(!ids||ids.has(id));return{tema:['esmeralda','noite','memoria'].includes(p.tema)?p.tema:'esmeralda',frase:typeof p.frase==='string'?p.frase.slice(0,120):'',camisa:permite(p.camisa)?p.camisa:null,favoritos:[...new Set(Array.isArray(p.favoritos)?p.favoritos.filter(permite):[])].slice(0,3)};}
export function lerCuradoria(id,ids,storage=armazenamento()){try{return limpoPreferencias(JSON.parse(storage?.getItem(CHAVE_CURADORIA)||'{}')[id],ids);}catch{return limpoPreferencias();}}
export function salvarCuradoria(id,p,ids,storage=armazenamento()){try{const todos=JSON.parse(storage?.getItem(CHAVE_CURADORIA)||'{}');if(!todos||typeof todos!=='object'||Array.isArray(todos))return false;const seguro=Object.fromEntries(Object.entries(todos).filter(([k])=>!['__proto__','constructor','prototype'].includes(k)));seguro[id]=limpoPreferencias(p,ids);storage?.setItem(CHAVE_CURADORIA,JSON.stringify(seguro));return !!storage;}catch{return false;}}

/** Só utiliza fatos presentes no save; fotografias/objetos são representações comemorativas. */
export function construirMuseuPessoal(c={}, {modo='rapido',temporadas}={}){
 const carreiraTecnico=Array.isArray(c.tecnico?.temporadas),temporadasTecnico=carreiraTecnico?c.tecnico.temporadas:[];
 const todas=temporadas||c.temporadas||[],vistas=new Set(),ts=todas.filter(t=>{const k=`${anoDe(t,c)}|${t.clube?.nome||t.clube}|${t.idade??''}`;if(vistas.has(k))return false;vistas.add(k);return true;}).map(t=>({...t,clube:typeof t.clube==='string'?t.clube:t.clube?.nome,ano:anoDe(t,c)}));
 const nome=c.nome||'Sua carreira',nac=c.nac||c.nacionalidade,nacao=NACIONALIDADES.find(x=>x.id===nac)?.label||nac||'Seleção',objetos=[],titulos=[],memorias=[];
 const adicionar=o=>{if(!objetos.some(x=>x.id===o.id))objetos.push(o);return o;};
 const adicionarTitulo=(r,papel='Jogador',temporada)=>{if(!r?.nome)return;const comp=competenciaMuseu(r.nome),ano=Number.isFinite(r.ano)?r.ano:temporada?.ano??null,clube=r.clube||temporada?.clube||(papel==='Treinador'?c.tecnico?.clube:null)||null,k=`${papel}|${ano??'sem-ano'}|${comp.id}|${clube||''}`;if(titulos.some(t=>t.chave===k))return;
  const camp=temporada?.torneios?.find(t=>competenciaMuseu(t.nome).id===comp.id),final=camp?.fases?.find(t=>t.fase==='Final')?.jogos?.find(j=>[j.casa,j.fora].includes(clube)),lance=temporada?.momentos?.find(m=>m.acertou&&m.decisaoJogo&&['copa','continental','selecao','mundial'].includes(m.tipo));
  titulos.push({id:`titulo-${hash(k)}`,chave:k,nome:comp.nome,tipo:comp.tipo,ano,clube,papel,campanha:camp?.faseUsuario||null,adversario:final?(final.casa===clube?final.fora:final.casa):null,placar:final&&Number.isFinite(final.golsCasa)&&Number.isFinite(final.golsFora)?`${final.casa} ${final.golsCasa} × ${final.golsFora} ${final.fora}`:null,lance:lance?.titulo?.includes(comp.nome)?lance.decisaoJogo.nome:null,primeiro:temporada?.feitosHistoricos?.filter(feitoEstadualHistoricoValido).find(f=>f.nome&&competenciaMuseu(f.nome).id===comp.id)?.titulo||null});
 };
 if(modo==='rapido')for(const t of c.lista||[])if(t.nome){if(premio(t)){const o={id:`premio-${hash(`${t.nome}|${t.ano}`)}`,sala:'trofeus',tipo:'premio',nome:t.nome,ano:t.ano??null,clube:null,tipoTaca:t.tipo,podio:podioTemporada(ts.find(a=>a.ano===t.ano)),texto:`${t.nome}${t.ano?` · ${t.ano}`:''}. Prêmio individual registrado na carreira.`};adicionar(o);}else adicionarTitulo(t,'Jogador',ts.find(a=>a.ano===t.ano&&a.clube===t.clube)||ts.find(a=>a.ano===t.ano));}
 for(const t of ts){const liga=t.ligaId||t.liga||t.clubeObj?.liga||CLUBES.find(x=>x.nome===t.clube)?.liga,nomes=nomeDosTitulos(liga);
  if(modo==='completo'){
   for(const valor of t.titulosLista||[]){let nm=competenciaMuseu(typeof valor==='string'?valor:valor.nome).nome;if(nm==='Copa Nacional')nm=t.copaNacional?.nome||nomes.copa;adicionarTitulo({nome:nm,ano:t.ano,clube:t.clube},'Jogador',t);}
   if(conquistouLiga(t))adicionarTitulo({nome:t.ligaNome||LIGAS[liga]?.nome||nomes.liga,ano:t.ano,clube:t.clube},'Jogador',t);
   for(const [campo,tipo]of [['continental','continental'],['copaNacional','copa'],['mundial','mundial'],['estadual','estadual']])if(t[campo]?.titulo)adicionarTitulo({nome:t[campo].nome||nomes[tipo],ano:t.ano,clube:t.clube},'Jogador',t);
  }
  if(modo==='completo'){
   for(const p of t.premios||[])if(p.doJogador&&p.nome)adicionar({id:`premio-${hash(`${p.nome}|${t.ano}`)}`,sala:'trofeus',tipo:'premio',nome:p.nome,ano:t.ano,clube:t.clube,podio:podioTemporada(t),texto:'Prêmio individual registrado nesta temporada.'});
   for(const r of [t.copaResultado||t.copa,t.continentalSelecaoResultado])if(r?.titulo)adicionarTitulo({nome:r.nome||'Copa do Mundo',ano:t.ano,clube:nacao},'Jogador',t);
  }
  const lugar=t.bola?.pos??t.postoBO;
  if(lugar>1&&lugar<=3)memorias.push({id:`gala-${t.ano}`,tipo:'convite',nome:`O pódio de ${t.ano}`,ano:t.ano,clube:t.clube,podio:podioTemporada(t),texto:`${lugar}º lugar na Bola de Ouro. O reconhecimento de estar entre os três melhores do mundo e a vontade de voltar para vencer.`,stats:{}});
  for(const f of (t.feitosHistoricos||[]).filter(feitoEstadualHistoricoValido))memorias.push({id:`feito-${hash(`${f.id}|${t.ano}`)}`,tipo:'placa',nome:f.titulo,ano:t.ano,clube:f.clube||t.clube,texto:f.texto||'Feito registrado nesta temporada.'});
  if(t.lesao)memorias.push({id:`superacao-${hash(`${t.ano}|${t.clube}`)}`,tipo:'carta',nome:'Os anos que me fizeram',ano:t.ano,clube:t.clube,texto:`Uma temporada marcada por ${typeof t.lesao==='string'?t.lesao:t.lesao.nome||'lesão'}. Este capítulo também faz parte da sua história.`});
  if(t.rebaixado)memorias.push({id:`queda-${hash(`${t.ano}|${t.clube}`)}`,tipo:'recorte',nome:'Quando o caminho ficou difícil',ano:t.ano,clube:t.clube,texto:`O rebaixamento do ${t.clube} ficou registrado nesta temporada.`});
  for(const torneio of t.torneios||[])if(torneio.vice===t.clube)memorias.push({id:`vice-${hash(`${t.ano}|${torneio.nome}`)}`,tipo:'recorte',nome:'Uma final que ficou na memória',ano:t.ano,clube:t.clube,texto:`${torneio.nome}: vice-campeonato com o ${t.clube}.`});
 }
 for(const t of temporadasTecnico)for(const nm of t.titulosConquistados?.length?t.titulosConquistados:t.campeao?[LIGAS[t.liga]?.nome||t.competicao||'Campeonato nacional']:[])adicionarTitulo({nome:nm,ano:t.ano,clube:t.clube},'Treinador',t);
 // Passagens contínuas são peças diferentes: sair e retornar deixa duas camisas.
 const passagens=[];for(const t of ts){if(!t.clube)continue;let p=passagens.at(-1);if(!p||p.clube!==t.clube||(p.ate&&t.ano&&t.ano>p.ate+1)){p={clube:t.clube,de:t.ano,ate:t.ano,temporadas:[],retorno:passagens.some(x=>x.clube===t.clube)};passagens.push(p);}p.temporadas.push(t);p.ate=t.ano??p.ate;}
 for(const [i,p]of passagens.entries()){
  const numeros=[...new Set(p.temporadas.map(t=>t.numero).filter(Number.isFinite))],legado=passagens.filter(x=>x.clube===p.clube).length===1?c.camisaPorClube?.[p.clube]:null,numero=numeros.at(-1)||(Array.isArray(legado)?legado.at(-1):legado)||null,cl=CLUBES.find(x=>x.nome===p.clube),torcida=Math.max(n(c.torcida?.[p.clube]??c.torcidaPorClube?.[p.clube]),...p.temporadas.map(t=>n(t.torcidaFim??t.torcida))),trofeus=titulos.filter(t=>t.papel==='Jogador'&&t.clube===p.clube&&p.temporadas.some(a=>a.ano===t.ano));
  adicionar({id:`camisa-${hash(`${p.clube}|${p.de}|${i}`)}`,sala:'camisas',tipo:'camisa',nome:p.clube,clube:p.clube,cor:cl?.cor||'#376354',ano:p.de,de:p.de,ate:p.ate,numero,numeros,retorno:p.retorno,idolo:torcida>=75,torcida,temporadas:p.temporadas,titulos:trofeus,texto:p.retorno?`Uma nova passagem pelo ${p.clube}. O retorno ganhou seu próprio lugar no museu.`:`${p.temporadas.length} temporada${p.temporadas.length>1?'s':''} com esta camisa.`,stats:Object.fromEntries(['jogos','gols','assist','defesas','cleanSheets'].filter(k=>p.temporadas.some(t=>Number.isFinite(t[k]))).map(k=>[k,p.temporadas.reduce((s,t)=>s+n(t[k]),0)]))});
 }
 if(modo==='completo'){
  const contagem=new Map();for(const nome of c.titulosSelecao||[]){if(typeof nome!=='string')continue;const comp=competenciaMuseu(nome),vez=(contagem.get(comp.id)||0)+1;contagem.set(comp.id,vez);const conhecidos=titulos.filter(t=>t.clube===nacao&&competenciaMuseu(t.nome).id===comp.id).length;if(vez>conhecidos){const k=`Jogador|sem-ano|${comp.id}|${nacao}|${vez}`;titulos.push({id:`titulo-${hash(k)}`,chave:k,nome:comp.nome,tipo:comp.tipo,ano:null,clube:nacao,papel:'Jogador',placar:null});}}
 }
 const grupos=new Map();for(const t of titulos){const k=`${t.papel}|${competenciaMuseu(t.nome).id}`;if(!grupos.has(k))grupos.set(k,{id:`vitrine-${hash(k)}`,sala:t.papel==='Treinador'?'treinador':t.clube===nacao||['copaMundo','continentalSelecao'].includes(t.tipo)?'selecao':'trofeus',tipo:'taca',nome:t.nome,tipoTaca:t.tipo,papel:t.papel,edicoes:[],ano:t.ano,texto:'Escolha uma edição para abrir o capítulo desta conquista.'});grupos.get(k).edicoes.push(t);}for(const g of grupos.values())adicionar({...g,edicoes:g.edicoes.sort((a,b)=>(a.ano??0)-(b.ano??0)),quantidade:g.edicoes.length});
 for(const m of [...(c.jornada?.memorias||[]),...Object.values(c.jornada?.primeiros||{})])if(m?.titulo||m?.texto)memorias.push({id:`memoria-${hash(m.id||`${m.ano}|${m.titulo}|${m.texto}`)}`,tipo:/contrato/i.test(`${m.tipo} ${m.titulo}`)?'contrato':/convoca/i.test(`${m.tipo} ${m.titulo}`)?'convocacao':/capit[aã]o|braçadeira/i.test(`${m.tipo} ${m.titulo}`)?'bracadeira':/mensagem|carta/i.test(`${m.tipo} ${m.titulo}`)?'carta':/primeir.*gol|primeira rede/i.test(m.titulo||'')?'bola':/estreia|começo em campo/i.test(m.titulo||'')?'ingresso':/recorde|marca-historica/i.test(m.tipo||'')?'placa':'recorte',nome:m.titulo||'Uma lembrança da carreira',ano:m.ano??null,clube:m.clube||null,texto:m.texto||'',origem:'Registro da jornada'});
 for(const m of c.marcos||[])if(m.titulo)memorias.push({id:`marco-${hash(m.id||`${m.titulo}|${m.ano}`)}`,tipo:'placa',nome:m.titulo,ano:m.ano??null,clube:m.clube||null,texto:m.texto||''});
 for(const [i,t]of (c.transferencias||[]).entries())if(t.de&&t.para)memorias.push({id:`viagem-${hash(`${t.ano}|${t.de}|${t.para}|${i}`)}`,tipo:'passagem',nome:t.tipo==='retornoEmprestimo'?'A viagem de volta':'Um novo endereço',ano:t.ano??null,clube:t.para,texto:`${t.de} → ${t.para}${t.valor!=null?` · transferência registrada por ${t.moeda?`${t.moeda} `:''}${Number(t.valor).toLocaleString('pt-BR')}`:''}.`,de:t.de,para:t.para});
 const primeiras=ts.filter(t=>n(t.jogos)>0),estreia=primeiras[0],primeiroGol=ts.find(t=>n(t.gols)>0);
 if(estreia&&!memorias.some(m=>/estreia|primeir.*temporada/i.test(m.nome)))memorias.push({id:'primeira-temporada',tipo:'ingresso',nome:'A primeira temporada em campo',ano:estreia.ano,clube:estreia.clube,texto:`A temporada mais antiga com jogos registrada neste save: ${estreia.clube}, ${estreia.jogos} partidas.`});
 if(primeiroGol&&!memorias.some(m=>/primeiro gol|primeira rede/i.test(m.nome)))memorias.push({id:'primeiros-gols',tipo:'bola',nome:'Os primeiros gols registrados',ano:primeiroGol.ano,clube:primeiroGol.clube,texto:`${primeiroGol.gols} gols nesta temporada. O save não informa a partida do primeiro gol.`});
 const assinaturas=new Set();for(const m of memorias){const chave=`${m.ano}|${m.clube}|${m.nome}|${m.texto}`;if(assinaturas.has(chave))continue;assinaturas.add(chave);adicionar({...m,sala:'lembrancas'});}
 const pessoas=[!carreiraTecnico&&c.tecnico?.nome&&{...c.tecnico,papel:'Treinador do clube',clube:c.clube?.nome||c.clubeNome},c.tecnicoSelecao?.nome&&{...c.tecnicoSelecao,papel:'Treinador da seleção'},c.jornada?.mentor&&{...c.jornada.mentor,papel:'Mentor'},...(c.jornada?.duplas||[]).map(p=>({...p,papel:'Parceiro de campo'})),c.rival&&{...c.rival,papel:'Rival de geração'},c.tecnico?.memoriaJogador?.auxiliar&&{...c.tecnico.memoriaJogador.auxiliar,papel:'Auxiliar',perfil:'treinador'}].filter(p=>p?.nome);
 const retratosUsados={tecnico:new Set(),companheiro:new Set()};
 for(const p of pessoas){const tecnico=/mentor|auxiliar|treinador|técnico/i.test(p.papel),grupo=tecnico?'tecnico':'companheiro',usados=retratosUsados[grupo];let indice=parseInt(hash(p.nome),36)%7;for(let i=0;i<7&&usados.has(indice);i++)indice=(indice+1)%7;usados.add(indice);const retratoArte=indice===0?(tecnico?'retrato-mentor':'retrato-parceiro'):`${grupo}-${indice}`;adicionar({perfil:p.perfil||'jogador',retratoArte,id:`pessoa-${hash(`${p.nome}|${p.papel}`)}`,sala:'pessoas',tipo:'retrato',nome:p.nome,ano:p.rota?.[0]?.ano||null,clube:p.clube||p.clubeAtual||null,papel:p.papel,texto:p.papel==='Parceiro de campo'?`${p.temporadas||0} temporadas de parceria registradas${p.reencontros?` e ${p.reencontros} reencontros`:''}.`:p.papel==='Rival de geração'?'O rival de geração que acompanhou sua trajetória.':'Uma pessoa presente nos registros da sua carreira.',ficticio:p.ficticio,rota:p.rota||[],registros:(c.jornada?.memorias||[]).filter(m=>m.texto?.includes(p.nome))});}
 const marcas=marcasMuseu(ts),marca=marcas.find(m=>m.campo===(c.posicao==='GOL'?'defesas':'gols'))||marcas[0];
 if(marca)adicionar({id:'marca-temporada',sala:'lembrancas',tipo:'placa',nome:`${marca.valor} ${marca.campo==='assist'?'assistências':marca.campo} em uma temporada`,ano:marca.ano,clube:marca.clube,texto:`Sua melhor marca de ${marca.campo==='assist'?'assistências':marca.campo} entre as temporadas registradas: ${marca.valor} pelo ${marca.clube}, em ${marca.ano}.`,stats:{[marca.campo]:marca.valor}});
 if(temporadasTecnico.length)adicionar({id:'memoria-treinos',sala:'treinador',tipo:'apito',nome:'O trabalho de cada dia',ano:temporadasTecnico[0].ano,clube:temporadasTecnico[0].clube,texto:`Uma lembrança comemorativa das ${temporadasTecnico.length} temporadas registradas à beira do campo.`,stats:{}});
 const sel=c.selecao||{},selAnos=ts.filter(t=>t.selecao?.convocado||t.copa?.convocado||t.amistososSelecao?.convocado||n(t.selecaoTemporada?.jogos)>0);
 if(n(sel.jogos)>0||selAnos.length)adicionar({id:'camisa-selecao',sala:'selecao',tipo:'selecao',nome:`A camisa de ${nacao}`,clube:nacao,nac,numero:c.numeroSelecao??[...ts].reverse().find(t=>t.numeroSelecao)?.numeroSelecao??null,ano:selAnos[0]?.ano??null,texto:'Os números acumulados e as participações guardadas na sua seleção.',stats:Object.fromEntries(['jogos','gols','assist','defesas'].filter(k=>Number.isFinite(sel[k])).map(k=>[k,n(sel[k])])),temporadas:selAnos});
 for(const [i,t]of (temporadasTecnico).entries())adicionar({id:`banco-${hash(`${t.ano}|${t.clube}|${i}`)}`,sala:'treinador',tipo:'prancheta',nome:`${t.clube} · ${t.ano}`,ano:t.ano,clube:t.clube,texto:t.pediuDemissao?'Uma campanha interrompida por pedido de demissão. Os jogos disputados ficaram no histórico.':t.interrompida?'Uma temporada interrompida, preservada no histórico.':`${t.jogos??(n(t.vitorias)+n(t.empates)+n(t.derrotas))} jogos${t.posicao?` · ${t.posicao}º lugar`:''}.`,stats:{jogos:n(t.jogos??(n(t.vitorias)+n(t.empates)+n(t.derrotas))),vitorias:n(t.vitorias),empates:n(t.empates),derrotas:n(t.derrotas)},titulos:t.titulosConquistados||[],objetivo:t.objetivo||null});
 for(const [i,s]of (c.tecnico?.saidasVoluntarias||[]).entries())adicionar({id:`saida-tecnico-${hash(`${s.ano}|${s.clube}|${i}`)}`,sala:'treinador',tipo:'carta',nome:'Uma decisão de partir',ano:s.ano,clube:s.clube,texto:`Você pediu demissão do comando de ${s.clube}. Uma saída por decisão própria, registrada nesta carreira.`});
 const capitulos=[...new Set([...ts.map(t=>t.ano),...(temporadasTecnico).map(t=>t.ano),...objetos.map(o=>o.ano)].filter(Number.isFinite))].sort((a,b)=>a-b).map(ano=>({ano,temporadas:ts.filter(t=>t.ano===ano),pecas:objetos.filter(o=>o.ano===ano||o.tipo==='camisa'&&o.temporadas.some(t=>t.ano===ano)||o.edicoes?.some(e=>e.ano===ano))}));
 const total=Object.fromEntries(['jogos','gols','assist'].map(k=>[k,ts.reduce((s,t)=>s+n(t[k]),0)])),tacas=titulos.length,fase=carreiraTecnico&&c.tecnico.aposentado?'Legado de jogador e treinador':carreiraTecnico?'Do campo ao banco':c.aposentado?'Uma carreira para recordar':'Um museu em construção';
 const frase=carreiraTecnico?'Uma história escrita dentro do campo e à beira dele.':passagens.length===1&&ts.length>=4?'Uma vida construída com a mesma camisa.':passagens.some(p=>p.retorno)?'Você partiu, mudou e encontrou o caminho de volta.':tacas?'Cada conquista guarda um pedaço do caminho.':'Toda grande história começa com uma oportunidade.';
 const visita=[objetos.find(o=>o.id==='primeira-temporada')||objetos.find(o=>o.tipo==='camisa'),...objetos.filter(o=>o.tipo==='camisa'&&o.retorno).slice(0,1),...objetos.filter(o=>o.tipo==='taca').slice(0,2),objetos.find(o=>o.tipo==='selecao'),objetos.find(o=>o.sala==='pessoas'),objetos.find(o=>o.tipo==='prancheta')].filter((o,i,a)=>o&&a.findIndex(x=>x?.id===o.id)===i).map(o=>o.id);
 return {destaques:destaquesMuseu(objetos),marcas,id:identidadeMuseuPessoal(c,modo,ts),nome,nac,nacao,fase,frase,temporadas:ts,objetos,titulos,capitulos,visita,totais:{...total,tacas,camisas:passagens.length,lembrancas:objetos.filter(o=>o.sala==='lembrancas').length},clubeAtual:c.tecnico?.clube||c.emprestimo?.destino||c.clubeNome||c.clube?.nome||null,aposentado:!!c.aposentado,modo};
}
export const CHAVE_MUSEUS_ENCERRADOS='ajoia_museus_encerrados_v1';
const ROTULOS_CARREIRA = {
 [SAVE_HISTORIA]: 'História',
 [SAVE_EXPRESS]: 'Express clássico',
 [SAVE_TREINADOR]: 'Treinador',
};
function lerAcervos(storage){const bruto=lerCarreira(storage?.getItem(CHAVE_MUSEUS_ENCERRADOS)||'{"versao":1,"carreiras":{}}');if(bruto?.versao!==1||!bruto.carreiras||typeof bruto.carreiras!=='object'||Array.isArray(bruto.carreiras))throw new Error('Acervo inválido');return bruto;}
const selecionar=(obj,campos)=>Object.fromEntries(campos.filter(k=>obj?.[k]!==undefined).map(k=>[k,obj[k]]));
function temporadaDoAcervo(t){const r=selecionar(t,['ano','idade','clube','ligaId','liga','ligaNome','temporadaLabel','jogos','gols','assist','defesas','cleanSheets','numero','torcidaFim','torcida','titulosLista','campeaoLiga','vencedorLiga','feitosHistoricos','lesao','rebaixado','premios','numeroSelecao','destaques','vitorias','empates','derrotas','posicao','titulosConquistados','campeao','competicao','interrompida','pediuDemissao','objetivo','bola','rankingBO','postoBO','ovr','ovrAntes','ovrDepois']);
 if(t.amistososSelecao)r.amistososSelecao=selecionar(t.amistososSelecao,['ano','nome','tipo','convocado','jogos','gols','assist','defesas']);
 for(const k of ['continental','copaNacional','mundial','estadual','selecao','copa','copaResultado','continentalSelecaoResultado','selecaoTemporada'])if(t[k])r[k]=selecionar(t[k],['nome','titulo','convocado','jogos','gols','assist']);
 if(t.clubeObj)r.clubeObj=selecionar(t.clubeObj,['liga']);
 if(t.torneios)r.torneios=t.torneios.map(x=>({...selecionar(x,['nome','faseUsuario','vice']),fases:(x.fases||[]).filter(f=>f.fase==='Final').map(f=>({fase:f.fase,jogos:f.jogos}))}));
 if(t.momentos)r.momentos=t.momentos.filter(m=>m.acertou&&m.decisaoJogo).map(m=>selecionar(m,['acertou','decisaoJogo','titulo','tipo']));return r;
}
export function museuEncerradoVisto(id,fase,storage=armazenamento()){try{return !!lerAcervos(storage).carreiras[id]?.vistos?.includes(fase);}catch{return false;}}
/** Arquivo factual próprio: não escreve nem remove saves ou a coleção permanente. */
export function registrarMuseuEncerrado(c,{modo='rapido',chaveSave,temporadas,fase='jogador',visto=false}={},storage=armazenamento()){
 try{if(!storage||!c)return false;const ts=(temporadas||c.temporadas||[]).map(temporadaDoAcervo),id=identidadeMuseuPessoal(c,modo,temporadas||c.temporadas||[]),todos=lerAcervos(storage),anterior=todos.carreiras[id];
 const copia=selecionar(c,['nome','nac','nacionalidade','posicao','museuId','codigo','primeiroClube','aposentado','clubeNome','clube','lista','selecao','titulosSelecao','torcida','torcidaPorClube','camisaPorClube','marcos','transferencias']);copia.temporadas=ts;
 if(c.jornada)copia.jornada=selecionar(c.jornada,['memorias','primeiros','mentor','duplas']);
 if(c.rival)copia.rival=selecionar(c.rival,['nome','clube','clubeAtual','ficticio']);
 if(c.tecnico)copia.tecnico=Array.isArray(c.tecnico.temporadas)?{...selecionar(c.tecnico,['clube','aposentado','saidasVoluntarias']),temporadas:c.tecnico.temporadas.map(temporadaDoAcervo),memoriaJogador:{auxiliar:c.tecnico.memoriaJogador?.auxiliar}}:selecionar(c.tecnico,['nome','estilo','prestigio','temporadas']);
 if(c.tecnicoSelecao)copia.tecnicoSelecao=selecionar(c.tecnicoSelecao,['nome','estilo','prestigio']);
 const registro={id,c:copia,temporadas:ts,modo,chaveSave:chaveSave??anterior?.chaveSave,nome:c.nome||'Sua carreira',encerrada:true,vistos:[...new Set([...(Array.isArray(anterior?.vistos)?anterior.vistos:[]),...(visto?[fase]:[])])]};
 todos.carreiras[id]=registro;const json=JSON.stringify(todos);storage.setItem(CHAVE_MUSEUS_ENCERRADOS,!storage.semLimite&&json.length>200000?compactarRegistro(json):json);return true;
 }catch{return false;}
}
export function carreirasDisponiveis(storage=armazenamento(),{chaves=null,incluirEncerradas=true}={}){
 const lista=[],ids=new Set();
 const permitida=chave=>!chaves||chaves.includes(chave);
 const incluirRegistro=r=>{
  if(!r?.c||!r.id||ids.has(r.id))return;
  ids.add(r.id);
  const treinadorDireto=r.modo==='rapido'&&Array.isArray(r.c.tecnico?.temporadas)&&!r.c.aposentado;
  const chave=r.chaveSave||(treinadorDireto?SAVE_TREINADOR:SAVE_HISTORIA);
  lista.push({...r,nome:r.nome||r.c.nome||'Sua carreira',
   rotuloModo:r.modo==='completo'?'Completo':ROTULOS_CARREIRA[chave],
   perfilInicial:chave===SAVE_TREINADOR?'treinador':'jogador'});
 };
 const incluir=(s,modo,chaveSave)=>{
  const c=modo==='rapido'?s?.c:s?.fim?.c||s?.carreira;
  if(!c)return;
  const carreira={...c,nome:c.nome||s.nome,nacionalidade:c.nacionalidade||s.nacionalidade,...(s.fim?{aposentado:true}:{})};
  const temporadas=modo==='rapido'?c.temporadas||[]:s.temporadas||[];
  incluirRegistro({id:identidadeMuseuPessoal(carreira,modo,temporadas),c:carreira,modo,chaveSave,temporadas});
 };
 for(const chave of [SAVE_HISTORIA,SAVE_EXPRESS,SAVE_TREINADOR])if(permitida(chave))try{incluir(lerPersistente(chave,storage),'rapido',chave);}catch{}
 for(const slot of ['auto','1','2','3','4','5'])if(permitida(`ajoia_save_${slot}`))try{incluir(lerPersistente(`ajoia_save_${slot}`,storage),'completo');}catch{}
 if(incluirEncerradas)try{for(const r of Object.values(lerAcervos(storage).carreiras))incluirRegistro(r);}catch{}
 return lista;
}

/** Projeta cada exposição sem alterar a identidade nem os registros originais do save. */
export function separarMuseuPessoal(dados,c,perfil='jogador'){
 const treinador=perfil==='treinador';
 const pertence=o=>o.perfil==='treinador'||o.papel==='Treinador'||o.sala==='treinador';
 const objetos=dados.objetos.filter(o=>pertence(o)===treinador).map(o=>({...o,sala:treinador?(o.tipo==='taca'?'trofeus':o.tipo==='prancheta'?'treinador':o.sala==='pessoas'?'pessoas':'lembrancas'):o.sala}));
 const temporadas=treinador?(Array.isArray(c.tecnico?.temporadas)?c.tecnico.temporadas:[]):dados.temporadas;
 const titulos=dados.titulos.filter(t=>(t.papel==='Treinador')===treinador);
 const capitulos=[...new Set([...temporadas.map(t=>t.ano),...objetos.map(o=>o.ano),...objetos.flatMap(o=>o.edicoes?.map(e=>e.ano)||[])].filter(Number.isFinite))].sort((a,b)=>a-b).map(ano=>({ano,temporadas:temporadas.filter(t=>t.ano===ano),pecas:objetos.filter(o=>o.ano===ano||o.temporadas?.some(t=>t.ano===ano)||o.edicoes?.some(e=>e.ano===ano))}));
 const destaques=destaquesMuseu(objetos);
 if(treinador){const campanha=objetos.filter(o=>o.tipo==='prancheta').sort((a,b)=>(b.stats.vitorias-a.stats.vitorias)||(b.stats.jogos-a.stats.jogos))[0];if(campanha)destaques.unshift({id:campanha.id,rotulo:'Uma campanha marcante'});}
 const marcas=treinador?['jogos','vitorias'].map(campo=>{const t=[...temporadas].filter(t=>Number.isFinite(t[campo])&&t[campo]>0).sort((a,b)=>b[campo]-a[campo])[0];return t?{campo,rotulo:campo==='jogos'?'Jogos em uma temporada':'Vitórias em uma temporada',valor:t[campo],ano:t.ano,clube:t.clube}:null;}).filter(Boolean):dados.marcas;
 const visita=treinador?[objetos.find(o=>o.tipo==='apito'),...destaques.map(d=>objetos.find(o=>o.id===d.id)),objetos.find(o=>o.tipo==='retrato'),objetos.find(o=>o.tipo==='carta')].filter((o,i,a)=>o&&a.findIndex(x=>x?.id===o.id)===i).map(o=>o.id):dados.visita.filter(id=>objetos.some(o=>o.id===id));
 return {...dados,perfil,curadoriaId:`${dados.id}:${perfil}`,objetos,titulos,temporadas,capitulos,destaques,marcas,visita,
 fase:treinador?'Museu do treinador':'Museu do jogador',frase:treinador?'Cada decisão no banco também escreve história.':dados.frase==='Uma história escrita dentro do campo e à beira dele.'?'Uma história escrita dentro de campo.':dados.frase,
 totais:{...Object.fromEntries((treinador?['jogos','vitorias','empates','derrotas']:['jogos','gols','assist']).map(k=>[k,temporadas.reduce((s,t)=>s+n(t[k]),0)])),tacas:titulos.length,camisas:treinador?new Set(temporadas.map(t=>t.clube).filter(Boolean)).size:objetos.filter(o=>o.tipo==='camisa').length,lembrancas:objetos.filter(o=>o.sala==='lembrancas').length}};
}
export function lerCuradoriaDoPerfil(dados,ids,storage=armazenamento()){
 try{const todas=JSON.parse(storage?.getItem(CHAVE_CURADORIA)||'{}');return limpoPreferencias(todas[dados.curadoriaId]??todas[dados.id],ids);}catch{return limpoPreferencias();}
}
