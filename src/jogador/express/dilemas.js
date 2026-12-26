// Dilemas do Express: entram no lugar do mercado em alguns anos. Cada escolha mostra
// o que pode ganhar e perder; quando há chance, ela aparece antes e o sorteio é da carreira
// (mesma carreira e mesma escolha, mesmo resultado).
import {rngExpress} from './motorAnual.js';
// ovr: permanente · fase: só na temporada · share: participação · risco: lesão · titulo: força do time
const nada={texto:'Tudo segue igual',tom:'neutro'};
const DILEMAS=[
 {id:'nutricao',titulo:'Dieta nova',texto:'Uma nutricionista quer refazer sua alimentação do zero.',opcoes:[
  {id:'topar',nome:'Mudar tudo',resultados:[{p:.6,texto:'+3 OVR',tom:'bom',ovr:3},{p:.4,texto:'−2 OVR',tom:'ruim',ovr:-2}]},
  {id:'manter',nome:'Comer como sempre',resultados:[nada]}]},
 {id:'treino-extra',titulo:'Hora extra no CT',texto:'O preparador abre o campo para você depois do treino.',quando:c=>c.idade<=31,opcoes:[
  {id:'dobrar',nome:'Ficar até tarde',resultados:[{p:.65,texto:'Vaga de titular',tom:'bom',papel:.86,ovr:1},{p:.35,texto:'Lesão',tom:'ruim',lesao:true}]},
  {id:'descansar',nome:'Ir para casa',resultados:[{texto:'Menos minutos',tom:'ruim',share:-.12}]}]},
 {id:'retiro',titulo:'Retiro na serra',texto:'Três semanas de treino isolado, sem celular e sem folga.',opcoes:[
  {id:'subir',nome:'Encarar o retiro',resultados:[{p:.62,texto:'+4 OVR',tom:'bom',ovr:4},{p:.38,texto:'−3 OVR',tom:'ruim',ovr:-3}]},
  {id:'ficar',nome:'Pré-temporada normal',resultados:[nada]}]},
 {id:'improviso',titulo:'Fora de posição',texto:'O time perdeu um titular e o técnico quer você na vaga dele.',quando:c=>c.posicao!=='GOL',opcoes:[
  {id:'aceitar',nome:'Quebrar o galho',resultados:[{texto:'Titular no ano',extra:'−2 OVR na temporada',tom:'misto',papel:.88,fase:-2}]},
  {id:'negar',nome:'Só na minha',resultados:[{texto:'Menos minutos',tom:'ruim',share:-.15}]}]},
 {id:'concorrente',titulo:'Chegou reforço',texto:'O clube gastou alto em alguém da sua posição.',destino:true,opcoes:[
  {id:'brigar',nome:'Brigar pela vaga',resultados:[{p:.5,texto:'Titular',tom:'bom',papel:.88,ovr:1},{p:.5,texto:'Banco',tom:'ruim',papel:.3}]},
  {id:'sair',nome:'Mudar de ares',sair:true,resultados:[{texto:'Novo clube',tom:'neutro'}]}]},
 {id:'aprendiz',titulo:'O garoto da base',texto:'Um menino de 17 anos treina ao seu lado e quer aprender.',quando:c=>c.idade>=29,destino:true,opcoes:[
  {id:'ensinar',nome:'Ser o professor',resultados:[{texto:'Time mais forte',extra:'Menos minutos',tom:'misto',titulo:4,share:-.18}]},
  {id:'sair',nome:'Procurar outro lugar',sair:true,resultados:[{texto:'Novo clube',tom:'neutro'}]}]},
 {id:'crise',titulo:'Clube em crise',texto:'Salário atrasado e protesto no portão. Outro clube liga para você.',quando:c=>c.pos>8||c.rebaixado,destino:true,opcoes:[
  {id:'ficar',nome:'Ficar e segurar',resultados:[{texto:'Torcida com você',extra:'Time mais fraco',tom:'misto',titulo:-4,papel:.86}]},
  {id:'sair',nome:'Sair agora',sair:true,resultados:[{texto:'Novo clube',tom:'neutro'}]}]},
 {id:'vaias',titulo:'Vaias no estádio',texto:'A arquibancada escolheu você como culpado do ano.',quando:c=>c.nota<6.6,destino:true,opcoes:[
  {id:'ficar',nome:'Calar o estádio',resultados:[{p:.45,texto:'+3 OVR',tom:'bom',ovr:3},{p:.55,texto:'−2 OVR na temporada',tom:'ruim',fase:-2}]},
  {id:'sair',nome:'Recomeçar longe',sair:true,resultados:[{texto:'Novo clube',tom:'neutro'}]}]},
 {id:'saudade',titulo:'Saudade de casa',texto:'Sua mãe pergunta, toda ligação, quando você volta.',quando:c=>c.idade>=26&&c.fora,destino:'casa',opcoes:[
  {id:'ficar',nome:'Ainda não',resultados:[{texto:'−3 OVR na temporada',tom:'ruim',fase:-3}]},
  {id:'sair',nome:'Voltar ao país',sair:true,resultados:[{texto:'Mais perto da família',tom:'bom',ovr:1}]}]},
 {id:'faculdade',titulo:'Vestibular',texto:'Dá para estudar à noite e jogar no fim de semana?',quando:c=>c.idade<=24,opcoes:[
  {id:'estudar',nome:'Fazer a matrícula',resultados:[{texto:'+1 OVR pela maturidade',extra:'Menos minutos',tom:'misto',ovr:1,share:-.1}]},
  {id:'depois',nome:'Deixar para depois',resultados:[nada]}]},
 {id:'tatuagem',titulo:'Fechamento de braço',texto:'O tatuador do elenco tem horário na véspera do clássico.',opcoes:[
  {id:'fazer',nome:'Sentar na cadeira',resultados:[{p:.7,texto:'+2 OVR de confiança',tom:'bom',ovr:2},{p:.3,texto:'Inflamou: meses parado',tom:'ruim',lesao:true}]},
  {id:'fugir',nome:'Deixar quieto',resultados:[nada]}]},
 {id:'video',titulo:'Noites de vídeo',texto:'O analista oferece um dossiê de cada marcador do campeonato.',opcoes:[
  {id:'estudar',nome:'Virar a noite',resultados:[{p:.7,texto:'+2 OVR',tom:'bom',ovr:2},{p:.3,texto:'Cansaço: −2 na temporada',tom:'ruim',fase:-2}]},
  {id:'instinto',nome:'Jogar no instinto',resultados:[nada]}]},
 {id:'churrasco',titulo:'Churrasco do elenco',texto:'Folga na segunda, treino na terça às oito.',opcoes:[
  {id:'ir',nome:'Só uma passada',resultados:[{p:.5,texto:'Grupo unido, time forte',tom:'bom',titulo:4},{p:.5,texto:'Vazou o vídeo: banco',tom:'ruim',share:-.2}]},
  {id:'dormir',nome:'Dormir cedo',resultados:[nada]}]},
 {id:'joelho',titulo:'Joelho reclamando',texto:'Dá para jogar com infiltração ou parar e tratar direito.',quando:c=>c.idade>=27,opcoes:[
  {id:'infiltrar',nome:'Infiltrar e jogar',resultados:[{p:.55,texto:'Temporada inteira',tom:'bom',papel:.88},{p:.45,texto:'−3 OVR',tom:'ruim',ovr:-3}]},
  {id:'tratar',nome:'Tratar com calma',resultados:[{texto:'+1 OVR',extra:'Menos minutos',tom:'misto',ovr:1,share:-.22}]}]},
 {id:'faixa',titulo:'A braçadeira',texto:'O capitão se aposentou e o vestiário olha para você.',quando:c=>c.idade>=25&&c.ovr>=c.forca,opcoes:[
  {id:'vestir',nome:'Assumir a faixa',resultados:[{p:.65,texto:'Líder: time mais forte',tom:'bom',titulo:5},{p:.35,texto:'Pesou: −2 na temporada',tom:'ruim',fase:-2}]},
  {id:'passar',nome:'Indicar outro',resultados:[nada]}]},
 {id:'mundial',titulo:'Ano de Copa',texto:'A lista sai em maio. Falta uma temporada para convencer.',quando:c=>c.ano%4===2&&c.ovr>=70,opcoes:[
  {id:'tudo',nome:'Ir com tudo',resultados:[{p:.6,texto:'+3 OVR',tom:'bom',ovr:3},{p:.4,texto:'Lesão antes da lista',tom:'ruim',lesao:true}]},
  {id:'poupar',nome:'Dosar o ano',resultados:[{texto:'Menos minutos',extra:'Físico protegido',tom:'misto',share:-.1,risco:-.05}]}]}
];
export const DILEMAS_EXPRESS=DILEMAS;
/** Quando cabe, qual dilema e para qual clube. Puro: o mesmo estado dá a mesma resposta. */
export function dilemaExpress({estado,atual,nacional}){
 const {perfil,ano,temporadas}=estado,u=temporadas.at(-1);
 if(!u||!atual||perfil.idade<19||perfil.idade>37||u.dilema)return null;
 const rng=rngExpress(`${perfil.codigo}|${ano}|dilema-v1`);
 if(rng()>=.66)return null;
 const c={idade:perfil.idade,ovr:perfil.ovr,posicao:perfil.posicao,ano,forca:atual.forca,nota:u.nota??6.6,pos:u.posLiga??1,rebaixado:u.acesso==='Rebaixamento',fora:!nacional.includes(atual.liga)};
 const usados=temporadas.map(t=>t.dilema?.id).filter(Boolean),recentes=new Set(usados.slice(-5));
 const pool=DILEMAS.filter(d=>!recentes.has(d.id)&&(!d.quando||d.quando(c)));
 if(!pool.length)return null;
 // Situações ligadas ao momento da carreira pesam o dobro das avulsas.
 const pesos=pool.map(d=>(d.quando?2:1)/(1+usados.filter(id=>id===d.id).length));
 let r=rng()*pesos.reduce((a,b)=>a+b,0),i=0;while(i<pool.length-1&&r>=pesos[i])r-=pesos[i++];
 return pool[i];
}
export function resolverDilemaExpress({estado,dilema,opcao}){
 const o=dilema?.opcoes.find(x=>x.id===opcao);if(!o)return null;
 const r=rngExpress(`${estado.perfil.codigo}|${estado.ano}|dilema|${dilema.id}|${opcao}`)();
 let soma=0,k=0;for(;k<o.resultados.length-1;k++){soma+=o.resultados[k].p??1;if(r<soma)break;}
 return {opcao:o,indice:k,resultado:o.resultados[k]};
}
