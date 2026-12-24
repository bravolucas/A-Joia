import {elegivelHistoria2,projetarAtletaHistoria2} from './contratos.js';
import {diagnosticarTitularidadeH5} from './titularidade.js';
import {resumirLivroH6} from './participacao.js';
import {resumirProducaoH6} from './producaoPartida.js';
import {diarioEscolhasH9,imprensaH10,relacoesH11} from './narrativa.js';
import {conversaTecnicoH5,avaliarPromessaH5} from './conversaTecnicoH5.js';
import {focosTreinoH7} from './preparacao.js';
import {identificacaoClubesH11} from './identificacaoH11.js';
import {radarSelecaoH12,legadoInternacionalH12} from './radarSelecaoH12.js';
import {coberturaPartidasH10,relacoesImprensaH10} from './coberturaImprensaH10.js';
import {ofertasPatrocinioH13,patrocinioVigenteH13} from './patrociniosH13.js';
import {recordesPartidasH14} from './recordesPartidasH14.js';
import {consultarFormacaoH3,projetarSelecaoH12,projetarFinancasH13} from './formacaoSelecaoFinancas.js';
import {projetarHistoricoH14} from './historicoLegado.js';
import {projetarCicloH} from './cicloTemporada.js';
import {coberturaCopasH6} from './coberturaCopas.js';
import {resumirSelecaoH12} from './participacaoSelecao.js';
import {contextoEscalacaoH} from './escalacaoLiga.js';
import {nivelMensalH4} from './evolucaoEfetiva.js';
const txt=x=>typeof x==='string'&&x.trim()?x:null;
const num=x=>typeof x==='number'&&Number.isFinite(x)?x:null;
const lista=x=>Array.isArray(x)?x:[];
const fasesAgenda=new Set(['calendario','calendarioLiga','copasClubes','estadual','copa','momento','retomarTemporada']);
const fasesCentrais=new Set(['evento',...fasesAgenda]);
const papeis={reserva:'Reserva',rotacao:'Rotação',titular:'Titular',intocavel:'Intocável'};
const acoes={liga:'Próxima rodada',playoff:'Próximo playoff',copa:'Compromisso de copa',selecao:'Compromisso da seleção',momento:'Momento decisivo',marco:'Marco do calendário'};

export function centralHistoria2Disponivel(estado,chave,{preview=false}={}){
 return preview===true&&elegivelHistoria2(estado,chave)&&fasesCentrais.has(estado.etapa)&&
   estado.c.flags?.baseEscolhida===true&&estado.evento?.id!=='base';
}
export function projetarCentralHistoria2(estado,chave,{preview=false,ovr,proximo,caminhoSelecao}={}){
 if(!centralHistoria2Disponivel(estado,chave,{preview}))return null;
 const c=estado.c,a=projetarAtletaHistoria2(c),ano=a.ano;
 const andamento=fasesAgenda.has(estado.etapa)&&estado.card?.ano===ano;
 const ultimo=lista(c.temporadas).filter(t=>num(t?.ano)!==null&&t.ano<ano).reduce((m,t)=>!m||t.ano>m.ano?t:m,null);
 // O card pode conter projeções anuais. Usar apenas acumuladores canônicos de jogos concluídos.
 const liga=andamento?estado.card.ligaLances:null;
 const agenda=andamento&&acoes[proximo?.tipo]?{
   tipo:proximo.tipo,titulo:acoes[proximo.tipo],
   adversario:txt(proximo.adversario)??txt(proximo.decisao?.adversario),
   competicao:txt(proximo.campanha?.nome),rodada:num(proximo.rodada),
   fase:txt(proximo.fase)??txt(proximo.decisao?.fase)
 }:null;
 const mensagens=[],chaves=new Set();
 const add=(id,titulo,descricao)=>{
   if(chaves.has(id))return;chaves.add(id);mensagens.push({id,titulo,descricao});
 };
 if(estado.etapa==='evento'&&estado.forcada)add('aposentadoria','Encerramento da carreira',txt(estado.forcada));
 if(estado.etapa==='evento'&&estado.evento&&!estado.resultado)add('decisao','Decisão em aberto',txt(estado.evento.titulo));
 if(estado.etapa==='evento'&&estado.resultado)add('resultado','Decisão registrada','Confira o resultado na área de decisões.');
 for(const s of lista(c.sondagensEmpresario)){
   if(s?.ano!==ano||!txt(s.clube)||!txt(s.status))continue;
   add(JSON.stringify(['sondagem',ano,s.clube]),'Empresário · '+s.clube,txt(s.texto)??s.status);
 }
 if(c.contrato?.restantes===0)add('contrato','Contrato encerrado','Consulte a situação contratual na ficha.');
 if(estado.etapa==='evento'&&txt(estado.aviso))add('aviso','Aviso da carreira',estado.aviso);
 const proxima=estado.etapa==='evento'?(estado.forcada?'Consultar legado':estado.resultado?'Rever decisão':estado.evento?'Responder decisão':estado.auto?'Acompanhar avanço':'Preparar temporada'):(agenda?.titulo??'Retomar compromisso em andamento');
 return {
   atleta:{...a,ovr:num(ovr),moral:num(c.moral),confianca:num(c.jornada?.espacoClubes?.[a.clube]?.confianca)},
   contrato:{clube:txt(c.contrato?.clube),papel:papeis[c.contrato?.papel]??null,restantes:num(c.contrato?.restantes),emprestimo:txt(c.emprestimo?.destino)},
   proxima,agenda,titularidade:diagnosticarTitularidadeH5(c,ovr),
   ...(c.historia2?.motorEvolucao===1&&andamento&&estado.card.evolucaoH4?{treinoIndividual:{opcoes:focosTreinoH7(c.posicao),escolhido:estado.card.focoH7?.ano===estado.card.ano?estado.card.focoH7.atributo:null}}:{}),
   ...(c.historia2?.motorLiga===1&&andamento?(()=>{const t=diagnosticarTitularidadeH5(c,ovr);return {conversaTecnico:conversaTecnicoH5(c,estado.card,{treinador:t?.treinador,concorrentes:t?.concorrentes||[]}),promessaPapel:avaliarPromessaH5(c,estado.card)};})():{}),
   participacao:andamento&&estado.card.livroH6?.atletaId===a.id&&estado.card.livroH6?.ano===ano?resumirLivroH6(estado.card.livroH6):null,
   producaoComparativa:andamento&&estado.card.livroH6?.atletaId===a.id?resumirProducaoH6(estado.card.livroH6):ultimo?.livroH6?.atletaId===a.id?resumirProducaoH6(ultimo.livroH6):null,
   ligaConfirmada:liga?{jogos:num(liga.jogos),gols:num(liga.gols),assistencias:num(liga.assist)}:null,
   temporadaAnterior:ultimo?{ano:ultimo.ano,clube:txt(ultimo.clube),jogos:num(ultimo.jogos),gols:num(ultimo.gols),assistencias:num(ultimo.assist),nota:num(ultimo.nota)}:null,
   formacao:consultarFormacaoH3(c),selecao:(()=>{const sel=projetarSelecaoH12(c,caminhoSelecao);if(!sel||c.historia2?.motorLiga!==1)return sel;return {...sel,radar:sel.referencia?radarSelecaoH12({ovr:sel.referencia.ovr,corte:sel.referencia.corte,elegivel:sel.referencia.elegivel,idade:num(c.idade),rivais:sel.rivais,card:andamento?estado.card:null}):null,legado:legadoInternacionalH12(sel.campanhas)};})(),financas:projetarFinancasH13(c),...(c.historia2?.motorLiga===1?{patrocinio:{vigente:patrocinioVigenteH13(c),ofertas:estado.etapa==='evento'?ofertasPatrocinioH13(c):[]}}:{}),
   participacaoSelecao:andamento&&estado.card.livroH6?.atletaId===a.id?resumirSelecaoH12(estado.card,c.nac):ultimo?.livroH6?.atletaId===a.id?resumirSelecaoH12(ultimo,c.nac):null,
   historico:projetarHistoricoH14(c),recordesPartidas:c.historia2?.motorEstatisticas===1?recordesPartidasH14(c):null,
   ciclo:andamento&&estado.card.livroH6?.atletaId===a.id?projetarCicloH(estado.card):null,
   cicloAnterior:ultimo?.resumoCicloH?.versao===1?ultimo.resumoCicloH:null,
   estatisticasConciliadas:ultimo?.conciliacaoEstatisticasH6?.versao===1?ultimo.conciliacaoEstatisticasH6:null,
   nivelMensal:andamento&&estado.card.livroH6?.atletaId===a.id?nivelMensalH4(estado.card):null,
   preparacaoProximaLiga:andamento&&proximo?.tipo==='liga'?contextoEscalacaoH(estado.card,proximo):null,
   coberturaCopas:andamento&&estado.card.livroH6?.atletaId===a.id?coberturaCopasH6(estado.card):null,
   narrativa:{identificacao:identificacaoClubesH11(c).slice(0,8),escolhas:diarioEscolhasH9(c),imprensa:imprensaH10(c),relacoes:relacoesH11(c),personalidade:txt(c.personalidade),fama:num(c.fama),
    ...(c.historia2?.motorEstatisticas===1?{cobertura:coberturaPartidasH10(c,andamento?estado.card:null),veiculos:relacoesImprensaH10(c,andamento?estado.card:null)}:{})},
   mensagens:mensagens.slice(0,12),totalMensagens:mensagens.length
 };
}
