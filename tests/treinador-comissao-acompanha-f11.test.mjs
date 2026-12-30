import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJogador} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico,simularAnoCompletoTecnico,proximaTemporadaTecnico,aceitarPropostaTecnico} from '../src/treinador/tecnico.js';
import {CLUBES_CONVITES_TECNICO} from '../src/treinador/tecnico.js';
import {criarMercadoTecnicosIA} from '../src/treinador/mercadoTecnicosIA.js';
import {consultarComissaoNominalHistoria,negociarElencoTecnico,planejarComissaoConfiancaF7} from '../src/treinador/mercadoTecnico.js';
test('F11.5: temporada real, troca de clube e a comissão de confiança vai junto',()=>{
 const base=criarJogador({nome:'Comissão F11',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'F11-COMISSAO'});
 let c=iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
 const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);c=prepararElencoTecnico(c);
 const ano=c.tecnico.ano,origem=c.tecnico.clube,id='ex-atleta:f11';
 // Entrou no mercado há quatro anos: sem a confiança do treinador, sairia nesta virada.
 c.tecnico.mercadoTecnicosIA={...(c.tecnico.mercadoTecnicosIA?.postos?c.tecnico.mercadoTecnicosIA:criarMercadoTecnicosIA({clubes:CLUBES_CONVITES_TECNICO,ano,seed:'f11',clubeUsuario:origem})),candidatosComissaoHistoria:[{id,atletaId:'f11',nome:'Auxiliar Fiel',cargo:'auxiliar',idade:45,reputacao:20,anoEntrada:ano-4}]};
 c.tecnico.gestao={...c.tecnico.gestao,saldo:1e6,tetoSalarial:1e6};
 c=negociarElencoTecnico(c,'comissao-nominal-historia',id,{cotacao:consultarComissaoNominalHistoria(c,id)});assert.equal(c.tecnico.avisoGestao.erro,false,c.tecnico.avisoGestao.texto);
 c=negociarElencoTecnico(c,'comissao-pessoal-f7',id,{clube:origem,ano,manter:true});assert.equal(c.tecnico.avisoGestao.erro,false);
 c=simularAnoCompletoTecnico(c);
 const donos=Object.entries(c.mundo.gestoesClubes).filter(([,g])=>(g.comissao||[]).some(p=>p.ano===ano+1&&p.profissionalId===id));assert.deepEqual(donos,[],'nenhum clube da IA levou o auxiliar');
 const destino=c.tecnico.propostas.find(p=>p.tipo!=='selecao'&&p.nome!==origem);assert.ok(destino,'sem proposta de outro clube');
 c=prepararElencoTecnico(proximaTemporadaTecnico(aceitarPropostaTecnico(c,destino.nome)));
 assert.equal(c.tecnico.clube,destino.nome);assert.equal(c.tecnico.ano,ano+1);
 const g=c.tecnico.gestao;c={...c,tecnico:{...c.tecnico,gestao:{...g,saldo:1e6,tetoSalarial:1e6}}};
 const plano=planejarComissaoConfiancaF7(c);assert.deepEqual(plano.itens.map(q=>q.id),[id],JSON.stringify(plano.fora));
 const r=negociarElencoTecnico(c,'trazer-comissao-pessoal-f7','lista',{clube:destino.nome,ano:ano+1,custo:plano.custo,ids:[id]});
 assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);assert.equal(r.tecnico.gestao.comissao.at(-1).profissionalId,id);
 assert.equal(r.tecnico.gestao.saldo,1e6-plano.custo);
});
