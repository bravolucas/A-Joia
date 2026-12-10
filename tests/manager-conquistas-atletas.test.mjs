import test from 'node:test';
import assert from 'node:assert/strict';
import {compactarLances,chaveLances} from '../src/simulacao/lancesMundo.js';
import {resumoConquistas} from '../src/simulacao/historicoConquistas.js';
import {criarJogador} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarCarreiraTecnico,iniciarNoClubeIdolo,prepararElencoTecnico,simularAnoCompletoTecnico} from '../src/treinador/tecnico.js';
const linha=(ano,clube)=>[ano,clube,5,0,0,null,null,[],null,0,[['Brasileirão',5,0,0],['Copa do Brasil',2,0,0]]];
function edicao(ano,nome,campeao,ids,adversarios=[],minutos){
 const jogo={casa:campeao,fora:'Rival',golsCasa:1,golsFora:0,rodada:1};
 return {ano,nome,tipo:nome==='Brasileirão'?'liga':'copa',campeao,jogos:[jogo],lancesAtletas:compactarLances([[chaveLances(jogo),[{ids,gols:[],...(minutos?{minutos}: {})},{ids:adversarios,gols:[]}]]])};
}
test('save antigo: recupera dois títulos comprovados, mesmo após transferência ou aposentadoria',()=>{
 const u={atletas:{'7':{historico:[linha(2027,'Outro'),linha(2028,'Outro')],conquistas:[]},'8':{historico:[linha(2027,'Rival')]}},edicoes:[
  edicao(2027,'Brasileirão','Campeão',['7'],['8']),
  edicao(2028,'Copa do Brasil','Campeão',['7']),
  edicao(2027,'Copa do Brasil','Campeão',['7'],[],[0]),
  {...edicao(2028,'Brasileirão','Campeão',['7']),historicoIncompleto:true}
 ]};
 const c={tecnico:{universo:u},mundo:{jogadores:[]}},antes=JSON.stringify(c);
 const r=resumoConquistas(c,7);assert.equal(r.titulos.length,2);
 assert.deepEqual(r.titulos.map(t=>[t.ano,t.nome,t.clube]),[[2028,'Copa do Brasil','Campeão'],[2027,'Brasileirão','Campeão']]);
 assert.equal(resumoConquistas(c,8).titulos.length,0);
 assert.equal(JSON.stringify(c),antes);
 assert.deepEqual(resumoConquistas(JSON.parse(antes),7),r);
 u.atletas['7'].conquistas=[[2027,'titulo','Brasileirão','Campeão','liga']];
 assert.equal(resumoConquistas(c,7).titulos.length,2);
});
test('save sem comprovação nominal não recebe título por associação ao clube',()=>{
 const c={tecnico:{universo:{atletas:{'1':{historico:[linha(2027,'Campeão')]}},edicoes:[{ano:2027,nome:'Brasileirão',tipo:'liga',campeao:'Campeão',jogos:[]}]}}};
 assert.equal(resumoConquistas(c,1).titulos.length,0);
});
for(const origem of ['direta','legado'])test('Manager '+origem+' credita títulos no motor real e conserva na recarga',()=>{
 const base=criarJogador({nome:'Auditoria de títulos',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'TIT-MGR-'+origem});
 const perfil={...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null};
 let c=origem==='legado'?iniciarCarreiraTecnico({...perfil,aposentado:true,temporadas:[{ano:perfil.ano-1,clube:'Corinthians',titulos:[]}],legado:{pontos:600}}):iniciarCarreiraTecnicoDireta(perfil,'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
 const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);
 const ano=c.tecnico.ano;c=simularAnoCompletoTecnico(prepararElencoTecnico(c));
 assert.equal(c.tecnico.ano,ano+1);
 const u=c.tecnico.universo||c.universo;
 const p=c.mundo.jogadores.find(p=>p.titulosConquistados?.some(t=>t[1]===ano));
 assert.ok(p,'Nenhum atleta recebeu título no fechamento real');
 const titulos=p.titulosConquistados.filter(t=>t[1]===ano);
 for(const [,a,tipo,nome,clube] of titulos)assert.ok(c.historiaFutebol.titulos.some(t=>t.ano===a&&t.nome===nome&&t.clube===clube));
 assert.ok(u.atletas[String(p.id)].conquistas.some(t=>t[0]===ano&&t[1]==='titulo'));
 const lido=resumoConquistas(c,p.id);assert.ok(lido.titulos.length>0);
 const recarregado=JSON.parse(JSON.stringify(c));assert.deepEqual(resumoConquistas(recarregado,p.id),lido);
 console.log(JSON.stringify({origem,ano,atleta:p.nome,titulos:lido.titulos.length,atletasPremiados:c.mundo.jogadores.filter(p=>p.titulosConquistados?.some(t=>t[1]===ano)).length}));
});
