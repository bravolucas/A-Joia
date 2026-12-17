import test from 'node:test';
import assert from 'node:assert/strict';
import {taxasPartidaTecnico,placarMotorTecnico,probabilidadesMotorTecnico,atualizarFormaTecnico} from '../src/simulacao/motorPartidaTecnico.js';
import {rngExpress,simularLigaExpress} from '../src/jogador/express/motorAnual.js';
const a={forca:80},b={forca:60};
test('probabilidades normalizadas, simétricas e vantagem de mando',()=>{
 const x=probabilidadesMotorTecnico(a,b),y=probabilidadesMotorTecnico(b,a);
 assert.ok(Math.abs(x.vitoria+x.empate+x.derrota-1)<1e-12);
 assert.ok(Math.abs(x.vitoria-y.derrota)<1e-12);
 assert.ok(x.vitoria>x.derrota&&x.derrota>.01);
 assert.ok(probabilidadesMotorTecnico(a,b,.13).vitoria>x.vitoria);
});
test('estilos mudam ritmo sem aumentar força nominal e defesa reduz gols rivais',()=>{
 const neutro=taxasPartidaTecnico(a,b),of=taxasPartidaTecnico({...a,estilo:'ofensivo'},b),def=taxasPartidaTecnico({...a,estilo:'defensivo'},b);
 assert.ok(of.pro>neutro.pro&&of.contra>neutro.contra);
 assert.ok(def.pro<neutro.pro&&def.contra<neutro.contra);
 assert.ok(taxasPartidaTecnico({...a,defesa:90},b).contra<neutro.contra);
});
test('distribuição simulada acompanha probabilidades e admite goleadas e zebras',()=>{
 const rng=rngExpress('calibracao-10000'),p=probabilidadesMotorTecnico(a,b),cont={V:0,E:0,D:0};let gols=0,goleadas=0;
 for(let i=0;i<10000;i++){const j=placarMotorTecnico(a,b,0,rng);cont[j.resultado]++;gols+=j.pro+j.contra;if(Math.max(j.pro,j.contra)>=5)goleadas++;}
 assert.ok(Math.abs(cont.V/10000-p.vitoria)<.025);assert.ok(Math.abs(cont.E/10000-p.empate)<.025);assert.ok(Math.abs(cont.D/10000-p.derrota)<.025);
 assert.ok(gols/10000>2&&gols/10000<4);assert.ok(goleadas>0&&cont.D>0);
});
test('forma limitada e reversível; liga técnica reproduzível e sem mutar catálogo',()=>{
 let forma=0;for(let i=0;i<30;i++)forma=atualizarFormaTecnico(forma,1,0);assert.ok(forma<=2);
 for(let i=0;i<30;i++)forma=atualizarFormaTecnico(forma,0,0);assert.ok(Math.abs(forma)<.001);
 const clubes=[{nome:'A',forca:85},{nome:'B',forca:75},{nome:'C',forca:65},{nome:'D',forca:55}].map(c=>({...c,motorTecnico:2})),antes=JSON.stringify(clubes);
 const r=simularLigaExpress({clubes,semente:'liga'});assert.deepEqual(r,simularLigaExpress({clubes,semente:'liga'}));assert.equal(JSON.stringify(clubes),antes);
 assert.equal(r.classificacao.reduce((s,c)=>s+c.golsPro-c.golsContra,0),0);
 for(const c of r.classificacao){assert.equal(c.jogos,6);assert.equal(c.pontos,3*c.vitorias+c.empates);}
});
