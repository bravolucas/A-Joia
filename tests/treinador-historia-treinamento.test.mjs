import test from 'node:test';
import assert from 'node:assert/strict';
import {definirPlanoTreinoHistoria,planoTreinoVigenteHistoria,projetarTreinoHistoria,aplicarTreinoProjetadoHistoria,ajustarCondicaoTreinoHistoria} from '../src/treinador/treinamentoHistoria.js';
import {registrarLesoesHistoria,indisponibilidadeMedicaHistoria,reabilitacaoHistoria} from '../src/treinador/departamentoMedicoHistoria.js';
import {regraTrocasCompeticaoHistoria} from '../src/simulacao/regrasPartidaHistoria.js';
const t={modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'A',calendarioRecentes:[{ano:2030,data:2,escalacao:{clube:'A'}}]};
const elenco=Array.from({length:22},(_,i)=>({id:String(i),nome:'Atleta '+i,ovr:75,condicaoHistoria:85}));
test('treino tem projeção determinística, limite de intervalo e escopo por clube',()=>{
 const n=definirPlanoTreinoHistoria(t,'intenso'),p=projetarTreinoHistoria(n,elenco,{data:2.4});
 assert.equal(p.dias,7);assert.equal(p.carga,8);
 assert.deepEqual(p,projetarTreinoHistoria(JSON.parse(JSON.stringify(n)),[...elenco].reverse(),{data:2.4}));
 assert.equal(projetarTreinoHistoria(n,elenco,{data:2+1/28}),null);
 assert.equal(projetarTreinoHistoria({...n,modalidade:'express'},elenco,{data:2.4}),null);
 assert.equal(planoTreinoVigenteHistoria({...n,ano:2031}).id,'equilibrado');
 assert.equal(definirPlanoTreinoHistoria({...n,partidaManualHistoria:{}},'recuperacao').planoTreinoHistoria.id,'intenso');
});
test('treino se confirma uma vez, lesão de treino entra na disponibilidade',()=>{
 const n=definirPlanoTreinoHistoria(t,'intenso'),p=projetarTreinoHistoria(n,elenco,{data:2.4});
 const treino={...p,lesoes:[{tipo:'lesao',time:'A',atleta:{id:'0',nome:'Atleta 0'},recuperacao:{gravidade:'leve',dias:4},origem:'treino'}]};
 const a=aplicarTreinoProjetadoHistoria(n,treino);
 assert.equal(indisponibilidadeMedicaHistoria(a,{data:2.4}).get('0').diasRestantes,3);
 assert.equal(indisponibilidadeMedicaHistoria(a,{data:2.4}).get('0').origem,'treino');
 assert.equal(aplicarTreinoProjetadoHistoria(a,treino),a);
 assert.equal(n.medicoHistoria,undefined);
});
test('recuperação gradual não impede escalação e não modifica OVR nominal',()=>{
 const a=registrarLesoesHistoria(t,{partidaId:'j',ano:2030,data:2,escalacao:{clube:'A'},cronologia:[{tipo:'lesao',time:'A',atleta:{id:'0',nome:'Atleta 0'},recuperacao:{gravidade:'grave',dias:14}}]});
 assert.equal(indisponibilidadeMedicaHistoria(a,{data:2.5}).size,0);
 const r=reabilitacaoHistoria(a,{data:2.5}).get('0');assert.equal(r.penalidade,20);
 const j=ajustarCondicaoTreinoHistoria(elenco[0],null,r);
 assert.equal(j.ovr,75);assert.equal(j.condicaoHistoria,65);
 assert.equal(reabilitacaoHistoria(a,{data:2.75}).size,0);
 const leve=ajustarCondicaoTreinoHistoria(elenco[0],{carga:-8,bonus:0}),intenso=ajustarCondicaoTreinoHistoria(elenco[0],{carga:8,bonus:1.4});
 assert.ok(leve.condicaoHistoria>intenso.condicaoHistoria);
});
test('troca extra depende da fase e da regra de prorrogação existente',()=>{
 const base={nome:'Copa do Brasil',tipo:'copa',ano:2030,final:true};
 assert.equal(regraTrocasCompeticaoHistoria(base).extraTrocas,0);
 const uefa={nome:'UEFA Champions League',tipo:'continental',ano:2030};
 assert.equal(regraTrocasCompeticaoHistoria({...uefa,ida:true}).extraTrocas,0);
 assert.equal(regraTrocasCompeticaoHistoria({...uefa,grupo:true}).extraTrocas,0);
 assert.equal(regraTrocasCompeticaoHistoria({...uefa,idaVolta:true}).extraTrocas,1);
 assert.equal(regraTrocasCompeticaoHistoria({nome:'Copa Libertadores',tipo:'continental',ano:2030,idaVolta:true}).extraTrocas,0);
 assert.equal(regraTrocasCompeticaoHistoria({nome:'Copa Libertadores',tipo:'continental',ano:2030,final:true}).extraTrocas,1);
});
