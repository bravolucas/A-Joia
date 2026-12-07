import test from 'node:test';
import assert from 'node:assert/strict';
import {cartasDaCarreira} from '../src/jogador/express/cartas.js';
import {registrarAcervoExpress} from '../src/jogador/express/acervo.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
const atleta={versao:1,etapa:'fim',ano:2046,perfil:{codigo:'hall-tecnico',nome:'Lucas',nac:'BRA',posicao:'ATA',idade:40,ovr:82,pico:88},clube:'A',temporadas:[{ano:2045,idade:39,clube:'A',ovrAntes:88,ovrDepois:82,jogos:40,gols:15,titulos:[{nome:'Liga',tipo:'liga'}]}]};
test('continuar como técnico preserva as cartas do jogador inclusive Hall da Fama',()=>{
 const antes=cartasDaCarreira(atleta);assert.ok(antes.some(c=>c.id==='hall'));
 const tecnico={...atleta,etapa:'tecnico',tecnicoExpress:{fase:'clube',anoInicio:2046,temporadas:[]}};
 assert.deepEqual(cartasDaCarreira(tecnico),antes);
});
test('acervo mantém dados de atleta e técnico separados mesmo ao gravar snapshot antigo',()=>{
 const s=storage();registrarAcervoExpress(atleta,s);
 const t={...atleta,etapa:'tecnico',tecnicoExpress:{fase:'fim',anoInicio:2046,temporadas:[{ano:2046,clube:'B',jogos:34,vitorias:20,titulos:[{nome:'Liga B',tipo:'liga'}]}]}};
 const r=registrarAcervoExpress(t,s);assert.equal(r.titulos,1);assert.equal(r.tecnico.titulos,1);assert.equal(r.totais.jogos,40);assert.equal(r.tecnico.encerrada,true);
 assert.deepEqual(registrarAcervoExpress(atleta,s).tecnico,r.tecnico);
});
