// Mede quantos clubes de um mundo novo começam com folha acima do teto salarial (F0.1-H). Uso: node scripts/medir-folha-teto.mjs
import {gerarMundoJogadores} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {prepararFinancasClubesV2} from '../src/treinador/financasClubesV2.js';
import {salarioMensalEuro} from '../src/simulacao/economia.js';
import {CLUBES} from '../src/dados/data.js';
const m=gerarMundoJogadores(geradorTecnico('medir'));
const {balancos}=prepararFinancasClubesV2({mundo:m,clubes:CLUBES,ano:2026,temporada:{}});
const folha=new Map();for(const p of m.jogadores)if(!p.aposentado&&p.clubeNome)folha.set(p.clubeNome,(folha.get(p.clubeNome)||0)+(p.salario??salarioMensalEuro(p)));
const r=[];for(const [n,b] of Object.entries(balancos)){const f=folha.get(n)||0;if(!f)continue;r.push({n,liga:b.liga,f,t:b.tetoSalarial,razao:f/b.tetoSalarial});}
r.sort((a,b)=>b.razao-a.razao);
const acima=r.filter(x=>x.razao>1).length;
console.log('clubes',r.length,'folha>teto',acima,(100*acima/r.length).toFixed(0)+'%');
const med=r.map(x=>x.razao).sort((a,b)=>a-b);console.log('mediana razao',med[med.length>>1].toFixed(2),'p10',med[Math.floor(med.length*.1)].toFixed(2),'p90',med[Math.floor(med.length*.9)].toFixed(2));
for(const x of [...r.slice(0,6),...r.filter(x=>/Flamengo|Palmeiras|Real Madrid|Bahia|Ceará|Juventude/.test(x.n))])console.log(x.n,x.liga,Math.round(x.f),Math.round(x.t),x.razao.toFixed(2));
