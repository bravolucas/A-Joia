import test from 'node:test';
import assert from 'node:assert/strict';
import {iniciarSaudeH7,disponibilidadeH7,concluirSaudeH7,riscoLesaoH7,indisponibilidadeMensalH7,herdarSaudeH7,concluirRetornoCopaH7} from '../src/jogador/historia2/saudeLiga.js';
import {decidirParticipacaoH} from '../src/jogador/historia2/escalacaoLiga.js';
import {escolherTreinoH7,preverMicrocicloH7} from '../src/jogador/historia2/treinoCalendario.js';
import {iniciarLivroH6,registrarPartidaH6} from '../src/jogador/historia2/participacao.js';
const c={museuId:'saude',ano:2030,idade:24,historia2:{versao:1,ativo:true,motorLiga:1,motorSaude:1},flags:{}};
const rodadas=[1,1.1,1.25,1.4,1.6].map((data,i)=>({rodada:i+1,data,casa:true,adversario:'B'+i}));
const novo=()=>iniciarSaudeH7(c,iniciarLivroH6(c,{ano:2030,clube:'A',escalacaoH:{versao:1,atletaId:'saude',ano:2030,clube:'A'},ligaPropria:{liga:'L',rodadas,indice:0}},{optIn:true}));
const ctx={titular:.9,entrada:.9,carga:0,fisico:{carga:0},treino:null};
function jogar(a,i,min,rng=()=>.99){
 const r=rodadas[i];
 const k=registrarPartidaH6(a,{ano:2030,competicao:'liga',data:r.data,casa:'A',fora:r.adversario,golsCasa:1,golsFora:0,lances:{jogou:min>0,titular:min>0,minutos:min,gols:0,assist:0,...(!min?{motivoAusencia:'lesao-h7'}:{})}},'liga|L|'+r.rodada);
 return concluirSaudeH7(a,{...k,ligaPropria:{...k.ligaPropria,indice:i+1}},r,ctx,{rng});
}
test('H7 saúde exige opt-in e não duplica lesão anual',()=>{
 const a=novo();assert.equal(disponibilidadeH7(a,1).situacao,'apto');
 const {saudeH7,...legado}=a;
 assert.equal(iniciarSaudeH7({...c,historia2:{versao:1,ativo:true,motorLiga:1}},legado),legado);
 const lesionado={...legado,lesao:'lesão muscular'};assert.equal(iniciarSaudeH7(c,lesionado),lesionado);
});
test('H7 ocorrência após partida bloqueia escalação, treino e contabiliza ausência',()=>{
 const a=jogar(novo(),0,90,()=>0),s=disponibilidadeH7(a,1.1);
 assert.equal(s.situacao,'afastado');assert.equal(s.diasRestantes,4);
 const d=decidirParticipacaoH({...ctx,saude:s},()=>0);assert.equal(d.minutos,0);assert.equal(d.jogou,false);assert.equal(d.motivoAusencia,'lesao-h7');
 assert.equal(escolherTreinoH7(a,rodadas[1],'intenso'),a);
 assert.equal(preverMicrocicloH7(a,rodadas[1]).sessoes.length,0);
 const b=jogar(a,1,0);assert.equal(b.saudeH7.eventos.length,1);
 assert.equal(indisponibilidadeMensalH7(b,b.livroH6.partidas),.5);
 assert.deepEqual(disponibilidadeH7(JSON.parse(JSON.stringify(b)),1.1),s);
});
test('H7 retorno exige duas participações e limita minutos a 45 e 65',()=>{
 let a=jogar(jogar(novo(),0,90,()=>0),1,0);
 let s=disponibilidadeH7(a,1.25);assert.equal(s.situacao,'retorno');assert.equal(s.limite,45);
 assert.equal(decidirParticipacaoH({...ctx,saude:s},()=>0).minutos,45);
 a=jogar(a,2,45);
 s=disponibilidadeH7(a,1.4);assert.equal(s.limite,65);
 assert.equal(decidirParticipacaoH({...ctx,saude:s},()=>0).minutos,65);
 a=jogar(a,3,65);
 assert.equal(disponibilidadeH7(a,1.6).situacao,'apto');
 assert.equal(a.saudeH7.eventos[0].retornos.length,2);
});
test('H7 risco é limitado, determinístico, não inventa lesão em ausências',()=>{
 const a=novo(),saude=disponibilidadeH7(a,1);
 assert.equal(riscoLesaoH7(a,{...ctx,saude},0),0);
 assert.ok(riscoLesaoH7(a,{...ctx,saude,fisico:{carga:1}},90)>riscoLesaoH7(a,{...ctx,saude},90));
 assert.ok(riscoLesaoH7(a,{...ctx,saude,fisico:{carga:999}},90)<=.04);
 assert.equal(jogar(a,0,0,()=>0).saudeH7.eventos.length,0);
 assert.deepEqual(jogar(a,0,90,()=>0),jogar(JSON.parse(JSON.stringify(a)),0,90,()=>0));
});

test('H7 lesão permanece em outra edição quando o relógio comprova continuidade',()=>{
 const a=novo(),anterior={...a,saudeH7:{...a.saudeH7,eventos:[{id:'fim',nome:'Entorse',inicio:360,liberacao:381,retornos:[]}]}};
 const c2={...c,ano:2031,temporadas:[anterior]};
 const b=iniciarLivroH6(c2,{ano:2031,clube:'Novo',escalacaoH:{versao:1,atletaId:'saude',ano:2031,clube:'Novo'},ligaPropria:{liga:'L',rodadas:[{rodada:1,data:.4}],indice:0}},{optIn:true});
 const herdado=herdarSaudeH7(c2,b);assert.equal(herdado.herdadoDe,2030);
 const d=iniciarSaudeH7(c2,b);
 assert.equal(disponibilidadeH7(d,.4).situacao,'afastado');assert.equal(disponibilidadeH7(d,.4).diasRestantes,9);
 assert.equal(disponibilidadeH7(d,1).situacao,'retorno');assert.equal(disponibilidadeH7(d,1).limite,45);
 assert.equal(herdarSaudeH7({...c2,museuId:'outro'},b),null);
});
test('H7 retorno por copa requer ficha datada nova e não cria outra lesão',()=>{
 const a=jogar(novo(),0,90,()=>0);
 const data=1.25,origem='copa|retorno';
 const b=registrarPartidaH6(a,{ano:2030,competicao:'Copa',data,casa:'A',fora:'B',golsCasa:1,golsFora:0,lances:{jogou:true,titular:true,minutos:45,gols:0,assist:0,saida:45}},origem);
 const id=JSON.stringify([2030,'Copa',origem]);
 const d=concluirRetornoCopaH7(a,b,data,id);
 assert.equal(d.saudeH7.eventos.length,1);assert.equal(disponibilidadeH7(d,1.4).limite,65);
 assert.equal(concluirRetornoCopaH7(d,d,data,id),d);
 assert.equal(concluirRetornoCopaH7(a,b,null,id),b);
});
test('H7 pênaltis sem cobrador disponível não pedem escolha individual',async()=>{
 const {iniciarDisputa,avancarDisputa}=await import('../src/competicoes/disputaPenaltis.js');
 const base={seed:'saude-penaltis',usuario:'A',adversario:'B',ordem:1,primeiro:'usuario'};
 const d=avancarDisputa(iniciarDisputa({...base,semCobradorUsuario:true}));
 assert.equal(d.status,'concluida');assert.ok(d.batidas.length>0);assert.ok(d.batidas.every(b=>!b.proprio));
 assert.equal(avancarDisputa(iniciarDisputa(base)).status,'escolher-zona');
});
