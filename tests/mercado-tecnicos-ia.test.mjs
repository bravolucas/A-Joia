import test from 'node:test';
import assert from 'node:assert/strict';
import {criarMercadoTecnicosIA,avancarMercadoTecnicosIA,vagasMercadoTecnicosIA,trocarClubeMercadoIA,fecharJanelaMercadoIA,rankingMercadoIA} from '../src/treinador/mercadoTecnicosIA.js';
import {selecionarProjetosTecnico} from '../src/treinador/mercadoProfissionalV2.js';
const clubes=Array.from({length:8},(_,i)=>({nome:'Clube '+i,forca:90-i*5,liga:'franca'}));
const ranking={franca:clubes.map(c=>c.nome).reverse()};
function integridade(m){
 const ids=Object.values(m.postos).map(p=>p.tecnicoId).filter(Boolean);
 assert.equal(new Set(ids).size,ids.length);
 for(const [nome,p] of Object.entries(m.postos))if(p.tecnicoId&&p.tecnicoId!=='usuario')assert.equal(m.tecnicos[p.tecnicoId].clube,nome);
 for(const t of Object.values(m.tecnicos))if(t.clube)assert.equal(m.postos[t.clube].tecnicoId,t.id);
}
test('campanha ruim gera vaga efetiva, idempotência e sem mutação do save',()=>{
 const m=criarMercadoTecnicosIA({clubes,ano:2030,seed:'teste',clubeUsuario:'Clube 7'}),antes=JSON.stringify(m);
 const n=avancarMercadoTecnicosIA({mercado:m,clubes,ranking,ano:2030,seed:'teste',clubeUsuario:'Clube 7'});
 assert.equal(JSON.stringify(m),antes);integridade(n);
 assert.ok(n.eventos.some(e=>e.tipo==='demissao-desempenho'&&e.clube==='Clube 0'));
 assert.ok(vagasMercadoTecnicosIA(n).size>0);
 assert.equal(avancarMercadoTecnicosIA({mercado:n,clubes,ranking,ano:2030}),n);
 const vagas=vagasMercadoTecnicosIA(n),ofertas=selecionarProjetosTecnico({tecnico:{reputacao:80,clube:'Clube 7'},clubes,vagas,rng:()=>.5});assert.ok(ofertas.every(c=>vagas.has(c.nome)));
});
test('troca de emprego mantém um técnico por clube e fecha vagas restantes',()=>{
 const m=criarMercadoTecnicosIA({clubes,ano:2030,seed:'teste',janelaInicial:true});
 const vaga=[...vagasMercadoTecnicosIA(m)][0];assert.ok(vaga);
 const n=trocarClubeMercadoIA(m,clubes,vaga,2030);assert.equal(n.postos[vaga].tecnicoId,'usuario');integridade(n);
 const fechado=fecharJanelaMercadoIA(n,clubes,2030);assert.equal(vagasMercadoTecnicosIA(fechado).size,0);integridade(fechado);
 const ocupado=clubes.find(c=>c.nome!==vaga).nome;assert.equal(trocarClubeMercadoIA(fechado,clubes,ocupado,2030),fechado);
});
test('20 temporadas preservam vínculos únicos, envelhecimento e passagens',()=>{
 let m=criarMercadoTecnicosIA({clubes,ano:2030,seed:'teste'});
 for(let ano=2030;ano<2050;ano++){m=avancarMercadoTecnicosIA({mercado:JSON.parse(JSON.stringify(m)),clubes,ranking,ano,seed:'teste'});integridade(m);}
 assert.equal(m.ultimoAno,2049);assert.ok(Object.values(m.tecnicos).some(t=>t.aposentado));assert.ok(Object.values(m.tecnicos).some(t=>t.passagens.length>1||t.temporadas>2));assert.ok(m.eventos.length<=180);
});
test('tabela usa os registros existentes e não cria classificação ausente',()=>{
 assert.deepEqual(rankingMercadoIA({franca:{classificacao:[{nome:'A'},{nome:'B'}]}}),{franca:['A','B']});
 const m=criarMercadoTecnicosIA({clubes,ano:2030});const n=avancarMercadoTecnicosIA({mercado:m,clubes,ano:2030});
 assert.ok(Object.values(n.tecnicos).every(t=>t.temporadas===0));
});
