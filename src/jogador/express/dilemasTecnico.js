// Dilemas do Treinador Express: em alguns anos entram no lugar do mercado.
// Todos cobram algo; o sorteio é da carreira (mesma escolha, mesmo resultado).
import {rngExpress} from './motorAnual.js';
// forca: time no ano · dir: diretoria · tor: torcida · rep: reputação do treinador
const nada={texto:'Tudo segue igual',tom:'neutro'};
export const DILEMAS_TECNICO=[
 {id:'racha',titulo:'Vestiário rachado',texto:'Dois grupos não se falam, e o capitão é de um deles.',opcoes:[
  {id:'enquadrar',nome:'Enquadrar todo mundo',resultados:[{p:.55,texto:'Grupo fechado',tom:'bom',forca:4},{p:.45,texto:'Perdeu o elenco',tom:'ruim',forca:-4}]},
  {id:'conversar',nome:'Deixar o tempo agir',resultados:[{texto:'Time um pouco mais fraco',tom:'ruim',forca:-1}]}]},
 {id:'craque',titulo:'Proposta pelo craque',texto:'O dinheiro resolve o caixa. O camisa 10 resolve os jogos.',opcoes:[
  {id:'liberar',nome:'Liberar a venda',resultados:[{texto:'Diretoria satisfeita',extra:'Time mais fraco',tom:'misto',forca:-4,dir:18,tor:-10}]},
  {id:'segurar',nome:'Bater o pé',resultados:[{texto:'Time mais forte',extra:'Diretoria irritada',tom:'misto',forca:2,dir:-14,tor:6}]}]},
 {id:'cobranca',titulo:'Reunião com a diretoria',texto:'O presidente quer saber até onde este time vai.',opcoes:[
  {id:'prometer',nome:'Prometer mais',resultados:[{p:.5,texto:'Elenco comprou a ideia',tom:'bom',forca:3,dir:10},{p:.5,texto:'Virou pressão',tom:'ruim',forca:-2,dir:-12}]},
  {id:'realista',nome:'Falar a verdade',resultados:[{texto:'Diretoria mais fria',tom:'ruim',dir:-5}]}]},
 {id:'base',titulo:'Geração da base',texto:'Quatro garotos pedem passagem ao mesmo tempo.',opcoes:[
  {id:'subir',nome:'Subir os quatro',resultados:[{p:.45,texto:'Estouraram!',tom:'bom',forca:5,tor:12,rep:2},{p:.55,texto:'Ainda verdes',tom:'ruim',forca:-3,tor:4}]},
  {id:'emprestar',nome:'Emprestar para rodar',resultados:[nada]}]},
 {id:'entrevista',titulo:'Pergunta atravessada',texto:'Um repórter diz ao vivo que seu time joga feio.',opcoes:[
  {id:'rebater',nome:'Responder à altura',resultados:[{p:.5,texto:'A torcida adorou',tom:'bom',tor:16,rep:1},{p:.5,texto:'Pegou mal',tom:'ruim',dir:-10,rep:-2}]},
  {id:'sorrir',nome:'Sorrir e sair',resultados:[nada]}]},
 {id:'preparador',titulo:'Método novo',texto:'Um preparador promete outro time no segundo tempo.',opcoes:[
  {id:'contratar',nome:'Trazer o preparador',resultados:[{p:.6,texto:'Time voando',tom:'bom',forca:4},{p:.4,texto:'Onda de lesões',tom:'ruim',forca:-4}]},
  {id:'manter',nome:'Manter a comissão',resultados:[nada]}]},
 {id:'medalhao',titulo:'Medalhão no banco',texto:'O ídolo de 36 anos não aceita mais ser reserva.',opcoes:[
  {id:'escalar',nome:'Devolver a vaga',resultados:[{texto:'Torcida feliz',extra:'Time mais fraco',tom:'misto',tor:14,forca:-2}]},
  {id:'barrar',nome:'Seguir com o garoto',resultados:[{texto:'Time mais forte',extra:'Torcida na bronca',tom:'misto',tor:-14,forca:2}]}]},
 {id:'esquema',titulo:'Trocar o esquema',texto:'Você sonhou com três zagueiros e acordou convencido.',opcoes:[
  {id:'trocar',nome:'Mudar na pré-temporada',resultados:[{p:.5,texto:'Encaixou',tom:'bom',forca:5,rep:1},{p:.5,texto:'Ninguém entendeu',tom:'ruim',forca:-4}]},
  {id:'manter',nome:'Time que joga não muda',resultados:[nada]}]},
 {id:'organizada',titulo:'Visita da organizada',texto:'Eles entraram no treino e querem explicação.',quando:t=>t.torcida<48,opcoes:[
  {id:'ouvir',nome:'Descer e conversar',resultados:[{p:.6,texto:'Trégua',tom:'bom',tor:18},{p:.4,texto:'Clima pesado',tom:'ruim',forca:-3}]},
  {id:'ignorar',nome:'Fechar o portão',resultados:[{texto:'Torcida mais distante',tom:'ruim',tor:-10}]}]},
 {id:'corda',titulo:'Na corda bamba',texto:'Seu nome já aparece ao lado do possível substituto.',quando:t=>t.diretoria<46,opcoes:[
  {id:'arriscar',nome:'Apostar tudo no ano',resultados:[{p:.5,texto:'Resposta em campo',tom:'bom',forca:6,dir:8},{p:.5,texto:'Time desmontou',tom:'ruim',forca:-4,dir:-8}]},
  {id:'politica',nome:'Buscar apoio interno',resultados:[{texto:'Fôlego com a diretoria',extra:'Reputação arranhada',tom:'misto',dir:14,rep:-2}]}]}
];
/** Só com clube, depois da primeira temporada e nunca em anos seguidos. Puro. */
export function dilemaTecnicoExpress(estado){
 const t=estado?.tecnicoExpress,u=t?.temporadas?.at(-1);
 if(!u||t.fase!=='resumo'||!t.clube||t.clube!==u.clube||t.idade>=85||u.dilema)return null;
 const rng=rngExpress(`${estado.perfil.codigo}|${estado.ano}|dilema-tecnico-v1`);
 if(rng()>=.55)return null;
 const usados=t.temporadas.map(a=>a.dilema?.id).filter(Boolean),recentes=usados.slice(-4);
 const pool=DILEMAS_TECNICO.filter(d=>!recentes.includes(d.id)&&(!d.quando||d.quando(t)));
 const pesos=pool.map(d=>(d.quando?3:1)/(1+usados.filter(x=>x===d.id).length));
 let r=rng()*pesos.reduce((a,b)=>a+b,0),i=0;while(i<pool.length-1&&r>=pesos[i])r-=pesos[i++];
 return pool[i]||null;
}
export function resolverDilemaTecnicoExpress(estado,opcao){
 const dilema=dilemaTecnicoExpress(estado),o=dilema?.opcoes.find(x=>x.id===opcao);if(!o)return null;
 const r=rngExpress(`${estado.perfil.codigo}|${estado.ano}|dilema-tecnico|${dilema.id}|${opcao}`)();
 let soma=0,k=0;for(;k<o.resultados.length-1;k++){soma+=o.resultados[k].p??1;if(r<soma)break;}
 return {dilema,opcao:o,indice:k,resultado:o.resultados[k]};
}
