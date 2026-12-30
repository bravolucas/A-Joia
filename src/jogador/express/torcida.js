// Legado: como a torcida de cada clube enxerga o atleta. Derivado do histórico, sem campo novo no save.
import {rngExpress} from './motorAnual.js';
const limitar=(x,a,b)=>Math.max(a,Math.min(b,x));
const PESO={liga:12,continental:16,copa:8,estadual:4,supercopa:4,mundial:12};
/** Quanto a torcida gostou (ou não) de uma temporada. */
export function carinhoTemporada(a){
 const jogos=a.jogos||0,presenca=Math.min(1,jogos/36);
 let p=presenca*4+limitar(((a.nota??6.6)-6.75)*9,-10,13)*Math.max(.35,presenca);
 for(const t of a.titulos||[])if(t.tipo!=='selecao')p+=(PESO[t.tipo]||5)*(jogos>=15?1:.4);
 for(const t of a.premios||[])p+=t.nome==='Craque da Galera'?8:t.nome==='Bola de Ouro'||t.nome==='The Best'?6:4;
 if(a.acesso==='Acesso')p+=7;
 if(a.acesso==='Rebaixamento')p-=a.nota>=7.2?5:11;
 if(jogos<8)p-=3;
 if(a.volta)p+=10;
 if(a.reencontro?.gol)p+=3;
 return p+(a.dilema?.torcida||0);
}
const FAIXAS=[
 [150,'Lenda','Tem estátua na porta do estádio.','joia'],[105,'Ídolo','Nome cantado antes do apito.','joia'],
 [70,'Xodó da torcida','Pode errar que ninguém reclama.','ouro'],[42,'Querido','Sempre aplaudido.','ouro'],
 [20,'Lembrado','Deixou boas histórias.','prata'],[8,'Bom de grupo','Cumpriu o papel dele.','prata'],
 [-1,'Esquecido','"Ele jogou aqui mesmo?"','neutro'],[-6,'Contestado','Metade vaia, metade suspira.','ruim'],
 [-10,'Perna de pau','A arquibancada pedia substituição.','ruim'],[-Infinity,'Bagre','Virou apelido de pelada.','ruim']
];
const NO_CLUBE={Lembrado:['Respeitado','Ganhou a confiança da arquibancada.'],Esquecido:['Desconhecido','A torcida ainda não decorou o nome.'],'Bom de grupo':['Promissor','Começou a agradar.']};
const especial=(nome,frase,tom)=>({status:nome,frase,tom});
function situacao(c,posicao){
 const {pontos:p,anos,atual,titulos,jogos:j}=c,n=anos.length,lesoes=anos.filter(a=>a.lesao).length;
 const ataque=['ATA','SA','PE','PD'].includes(posicao),defesa=['ZAG','VOL','LD','LE'].includes(posicao);
 // Apelidos que contam uma história valem mais que a régua, quando cabem.
 if(!atual&&c.viraCasaca&&p>=22)return especial('Vira-casaca','Saiu direto para o rival do estado.','ruim');
 if(!atual&&n===1&&p>=30)return especial('Meteoro','Um ano só, mas que ano.','ouro');
 if(n>=2&&lesoes/n>=.6&&c.jogos/n<24&&p<22)return especial('Chinelinho','Mais departamento médico que campo.','ruim');
 if(n<=2&&titulos>=n+1&&p<42)return especial('Pé-quente','Chegou e já levantou taça.','ouro');
 if(p<8&&anos.some(a=>a.acesso==='Rebaixamento'))return especial('Pé-frio','Estava lá no rebaixamento.','ruim');
 if(n>=6&&p<70&&p>=22)return especial('Carregador de piano','Anos de suor sem pedir palco.','prata');
 if(!atual&&n===1&&c.jogos<12)return especial('Turista','Passou, tirou foto e foi embora.','neutro');
 if(atual&&n===1&&anos[0].idade<=18&&p>-3&&p<42)return especial('Cria da base','A torcida quer ver mais.','prata');
 // Pelo jeito de jogar: só na faixa do meio, para não esconder um ídolo nem um bagre.
 if(p>=8&&p<70&&j>=30){
  if(ataque&&c.gols/j>=.5)return especial('Matador','Bola na área era gol.','ouro');
  if(!defesa&&c.assist/j>=.32)return especial('Garçom','Serviu o time inteiro.','ouro');
  if(posicao==='GOL'&&c.cleanSheets/j>=.4)return especial('Paredão','Noites em que nada passava.','ouro');
  if(defesa&&p>=20)return especial('Xerife','Na área dele ninguém brincava.','prata');
 }
 if(p>=8&&n<=3&&j/n<24&&titulos)return especial('Talismã','Entrava pouco e dava sorte.','prata');
 if(p<8&&ataque&&j>=22&&c.gols/j<.12)return especial('Pipoqueiro','Sumia na hora do gol.','ruim');
 const [,nome,frase,tom]=FAIXAS.find(f=>p>=f[0]),t=atual&&NO_CLUBE[nome];
 return {status:t?t[0]:nome,frase:t?t[1]:frase,tom};
}
/** @returns um registro por clube, na ordem de estreia: {nome,status,frase,tom,termometro,anos,...} */
export function legadoTorcidas(temporadas=[],{clubeAtual=null,estados={},posicao=null}={}){
 const m=new Map();
 temporadas.forEach((a,i)=>{
  if(!a.clube)return;
  const c=m.get(a.clube)||{nome:a.clube,anos:[],pontos:0,jogos:0,gols:0,assist:0,cleanSheets:0,titulos:0,viraCasaca:false};
  c.anos.push(a);for(const k of ['jogos','gols','assist','cleanSheets'])c[k]+=a[k]||0;c.titulos+=(a.titulos||[]).filter(t=>t.tipo!=='selecao').length;
  c.pontos+=carinhoTemporada(a)+(c.anos.length>4?2:0);
  // Marcar contra o ex-clube machuca, menos quando ele não comemorou.
  const ex=a.reencontro&&m.get(a.reencontro.clube);if(ex&&a.reencontro.gol&&a.reencontro.recepcao!=='aplausos')ex.pontos-=4;
  const prox=temporadas[i+1];
  if(prox&&prox.clube!==a.clube&&!a.emprestimo&&estados[a.clube]&&estados[a.clube]===estados[prox.clube])c.viraCasaca=true;
  m.set(a.clube,c);
 });
 return [...m.values()].map(c=>{const atual=c.nome===clubeAtual;return {nome:c.nome,atual,temporadas:c.anos.length,pontos:Math.round(c.pontos),termometro:Math.round(limitar(30+c.pontos*.58,3,100)),...situacao({...c,atual},posicao)};});
}
const CENAS={
 aplausos:['Foi aplaudido de pé antes do apito.','Fez o gol e não comemorou. O estádio aplaudiu mesmo assim.'],
 vaias:['Vaiado a cada toque na bola.','Vaiado o jogo inteiro. Fez o gol e o estádio calou.'],
 respeito:['Alguns aplausos tímidos na entrada.','Fez o gol e pediu desculpas com as mãos.']
};
/** Primeiro jogo na casa de um ex-clube desde a saída, com o placar real da liga. No máximo um por ano. */
export function reencontroExpress({temporadas,card,partidas=[],dono=null,legado=[],semente}){
 const liga=card.porCompeticao?.find(c=>c.nome===card.ligaNome);if(!liga||liga.jogos<12)return null;
 const ultima=nome=>temporadas.findLastIndex(t=>t.clube===nome),jaFoi=nome=>temporadas.slice(ultima(nome)+1).some(t=>t.reencontro?.clube===nome);
 const ex=legado.filter(c=>c.nome!==card.clube&&c.nome!==dono&&c.tom!=='neutro'&&partidas.some(p=>p.adversario===c.nome)&&!jaFoi(c.nome)).sort((a,b)=>Math.abs(b.pontos)-Math.abs(a.pontos))[0];
 if(!ex)return null;
 const jogo=partidas.find(p=>p.adversario===ex.nome),rng=rngExpress(`${semente}|reencontro|${ex.nome}`);
 const gol=jogo.golsPro>0&&rng()<Math.min(.75,liga.gols/liga.jogos*1.25);
 const recepcao=ex.tom==='ruim'?'vaias':['joia','ouro'].includes(ex.tom)?'aplausos':'respeito';
 return {clube:ex.nome,status:ex.status,recepcao,golsPro:jogo.golsPro,golsContra:jogo.golsContra,gol,texto:CENAS[recepcao][Number(gol)]};
}
export const STATUS_TORCIDA=[...FAIXAS.map(f=>f[1]),...Object.values(NO_CLUBE).map(x=>x[0]),'Vira-casaca','Meteoro','Chinelinho','Pé-quente','Pé-frio','Carregador de piano','Turista','Cria da base','Matador','Garçom','Paredão','Xerife','Talismã','Pipoqueiro'];
