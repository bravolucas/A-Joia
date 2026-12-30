import test from 'node:test';
import assert from 'node:assert/strict';
import {criarVoltarArea} from '../src/historia/voltarArea.js';
// Histórico do navegador em miniatura: go() é assíncrono, como no real.
function navegador(){
 let itens=[null],i=0,ouvintes=[];const fila=[];
 const history={get state(){return itens[i];},pushState(s){itens=[...itens.slice(0,i+1),s];i++;},replaceState(s){itens[i]=s;},
  go(n){fila.push(()=>{const alvo=i+n;if(alvo<0||alvo>=itens.length)return;i=alvo;for(const f of [...ouvintes])f({state:itens[i]});});}};
 const janela={history,Event,document:{dialogos:[],querySelectorAll(){return this.dialogos;}},addEventListener:(_,f)=>ouvintes.push(f),removeEventListener:(_,f)=>{ouvintes=ouvintes.filter(x=>x!==f);}};
 return {janela,assentar(){while(fila.length)fila.shift()();},voltar(){history.go(-1);this.assentar();},avancar(){history.go(1);this.assentar();},posicao:()=>i};
}
const montar=n=>{const areas=[];const c=criarVoltarArea({janela:n.janela,inicial:'geral',aoMudar:a=>{areas.push(a);c.visitar(a);}});return {c,areas};};
test('voltar percorre as áreas visitadas e avançar refaz o caminho',()=>{
 const n=navegador(),{c,areas}=montar(n);
 c.visitar('elenco');c.visitar('clube');c.visitar('clube');assert.equal(n.posicao(),2);
 n.voltar();n.voltar();n.avancar();
 assert.deepEqual(areas,['elenco','geral','elenco']);
});
test('ir à visão geral pelo menu não deixa voltas sobrando',()=>{
 const n=navegador(),{c,areas}=montar(n);
 c.visitar('elenco');c.visitar('clube');c.visitar('geral');n.assentar();
 assert.equal(n.posicao(),0);assert.deepEqual(areas,[]);
 // Clique em outra área antes de o navegador terminar de desfazer.
 c.visitar('elenco');c.visitar('geral');c.visitar('clube');n.assentar();
 assert.equal(n.posicao(),1);assert.equal(n.janela.history.state.joiaArea,'clube');
 n.voltar();assert.deepEqual(areas,['geral']);
});
test('com uma janela aberta, voltar fecha a janela e mantém a área',()=>{
 const n=navegador(),{c,areas}=montar(n);c.visitar('elenco');
 let fechou=0;n.janela.document.dialogos=[{dispatchEvent:()=>true,close(){fechou++;n.janela.document.dialogos=[];}}];
 n.voltar();assert.equal(fechou,1);assert.deepEqual(areas,[]);assert.equal(n.janela.history.state.joiaArea,'elenco');
 n.voltar();assert.deepEqual(areas,['geral']);
});
test('sair da tela desfaz as entradas e preserva o estado de terceiros',()=>{
 const n=navegador();n.janela.history.replaceState({outro:1});
 const {c,areas}=montar(n);c.visitar('elenco');c.visitar('clube');c.encerrar();n.assentar();
 assert.equal(n.posicao(),0);assert.equal(n.janela.history.state.outro,1);assert.deepEqual(areas,[]);
});
