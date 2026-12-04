import test from 'node:test';
import assert from 'node:assert/strict';
import {contratoExpress,propostaRenovacaoExpress,reputacaoExpress} from '../src/jogador/express/contratos.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {CLUBES,LIGAS,POSICOES} from '../src/dados/data.js';
test('contrato e reputação persistem, e desempenho altera reconhecimento',()=>{
 const perfil={codigo:'contrato-teste',idade:22,ovr:78,reputacao:50},clube={nome:'Clube',forca:78};
 const c=contratoExpress({perfil,clube,ano:2030,oferta:{duracao:3}});
 assert.equal(c.fim,2033);assert.equal(c.duracao,3);
 assert.equal(propostaRenovacaoExpress({estado:{perfil,ano:2030,contrato:c},clube}).restantes,3);
 const boa=reputacaoExpress(perfil,{nota:8,jogos:45,titulos:[{tipo:'continental'}]});
 const ruim=reputacaoExpress(perfil,{nota:5.8,jogos:4});
 assert.ok(boa>ruim);
});
test('contrato encerrado sem renovação impede permanência e permite transferência',()=>{
 const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2026};
 let s=criarCarreiraExpress({codigo:'contrato-saida',nome:'Atleta',nac:'BRA',posicao:'ATA'},cat);
 s=avancarCarreiraExpress(s,{tipo:'clube',clube:s.ofertas[0].clube},cat);
 const outro=CLUBES.find(c=>c.nome!==s.clube&&!LIGAS[c.liga]?.naoJogavel);
 s={...s,etapa:'mercado',contrato:{...s.contrato,fim:s.ano},renovacao:{restantes:0,obrigatorio:true,renovar:false,contrato:null},ofertas:[{clube:outro.nome,duracao:2}]};
 assert.equal(avancarCarreiraExpress(s,{tipo:'clube',clube:s.clube},cat),s);
 const prox=avancarCarreiraExpress(JSON.parse(JSON.stringify(s)),{tipo:'clube',clube:outro.nome},cat);
 assert.equal(prox.clube,outro.nome);assert.equal(prox.contrato.fim,s.ano+2);
 assert.equal(prox.etapa,'decisao');assert.equal(prox.renovacao,null);
 assert.equal(prox.transferencias.at(-1).origem,s.clube);
});
