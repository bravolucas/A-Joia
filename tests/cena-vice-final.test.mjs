import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {deveMostrarViceFinal,temaViceFinal} from '../src/treinador/cenaViceFinal.js';
const c={nome:'Champions League',tipo:'continental',usuario:'Real Madrid',campeao:'Manchester City',vice:'Real Madrid',fase:'fim',resultado:{final:true,jogo:{golsCasa:1,golsFora:2}}};
test('somente vice confirmado do jogador após a decisão completa',()=>{
 assert.equal(deveMostrarViceFinal(c),true);
 assert.equal(deveMostrarViceFinal({...c,resultado:{...c.resultado,jogo:{penaltis:true}}}),true);
 for(const x of [{...c,campeao:c.usuario},{...c,vice:'Outro'},{...c,fase:'mata'},{...c,resultado:null},{...c,resultado:{jogoIda:true}},{...c,resultado:{penaltisPendentes:true}},{...c,campeao:null}])assert.equal(deveMostrarViceFinal(x),false);
 assert.equal(deveMostrarViceFinal(c,false),false);
});
test('competições possuem identidade e composição independentes',()=>{
 const nomes=['Champions League','Libertadores','Copa do Brasil','Europa League','Conference League','FA Cup','Copa do Rei','Copa do Mundo','Copa América','Eurocopa','Campeonato Paulista','Campeonato Carioca'];
 const t=nomes.map(nome=>temaViceFinal({nome,tipo:nome.startsWith('Campeonato')?'estadual':'continental'}));
 assert.equal(new Set(t.map(x=>x.identidade)).size,nomes.length);
 assert.equal(new Set(t.map(x=>[x.cena,x.cor,x.variante,x.angulo,x.foco,x.passo].join('|'))).size,nomes.length);
 assert.notEqual(t[0].cena,t[1].cena);
 assert.equal(t[7].id,'copa-mundo');
 assert.deepEqual(t[0],temaViceFinal({nome:nomes[0],tipo:'continental'}));
});
function gifInfo(name){
 const b=readFileSync(new URL('../arte/jornada/'+name,import.meta.url));
 assert.equal(b.toString('ascii',0,6),'GIF89a');
 assert.equal(b.readUInt16LE(6),443);assert.equal(b.readUInt16LE(8),443);
 let i=13+((b[10]&128)?3*(1<<((b[10]&7)+1)):0),frames=0,loop=false,transparente=true,controle=null;
 const blocos=()=>{while(b[i]){i+=1+b[i];assert.ok(i<b.length);}i++;};
 while(i<b.length){const tag=b[i++];if(tag===0x3b)break;if(tag===0x21){const tipo=b[i++];if(tipo===0xff&&b.toString('ascii',i+1,i+12)==='NETSCAPE2.0')loop=true;if(tipo===0xf9)controle=b[i+1];blocos();continue;}assert.equal(tag,0x2c);assert.equal(b.readUInt16LE(i+4),443);assert.equal(b.readUInt16LE(i+6),443);const p=b[i+8];i+=9;if(p&128)i+=3*(1<<((p&7)+1));i++;blocos();frames++;transparente&&=!!(controle&1);controle=null;}
 return {frames,loop,transparente};
}
test('GIF aprovado contém oito quadros transparentes sem repetição e alternativa estática',()=>{
 assert.deepEqual(gifInfo('vice-final.gif'),{frames:8,loop:false,transparente:true});
 assert.deepEqual(gifInfo('vice-final-estatico.gif'),{frames:1,loop:false,transparente:true});
});
