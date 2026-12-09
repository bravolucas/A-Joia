// Experimento pareado: coortes sintéticas de newgens, sem mercado, calendário,
// promoção seletiva, seleção de elenco ou finanças. Não é simulação mundial.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {criarJovemBaseV2,evoluirAtletaV2} from '../src/treinador/baseFormacaoV2.js';
import {evolucaoIndividualHistoria} from '../src/simulacao/desenvolvimentoAtletaHistoria.js';
import {aposentarAtletaHistoria} from '../src/treinador/transicaoAtletaHistoria.js';
const hash=s=>[...String(s)].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
const pos=['GOL','LD','LE','ZAG','VOL','MC','MEI','PD','PE','ATA'];
const configuracoes=[{id:'controle',potencial:false,crescimento:false},{id:'crescimento',potencial:false,crescimento:true},{id:'potencial',potencial:true,crescimento:false},{id:'combinado',potencial:true,crescimento:true}];
const ambientes=[{nome:'Avaí',liga:'brasileirao',forca:60,estrutura:40},{nome:'Benfica',liga:'portugal',forca:78,estrutura:65},{nome:'Barcelona',liga:'espanha',forca:88,estrutura:90}];
const seeds=['calibracao-A','calibracao-B'],n=1000,resultado=[];
function resumo(ps){
 const v=ps.map(p=>p.ovr).sort((a,b)=>a-b),tam=v.length;
 if(!tam)return {n:0};
 const q=f=>v[Math.floor((tam-1)*f)];
 return {n:tam,media:v.reduce((a,b)=>a+b,0)/tam,p10:q(.1),p50:q(.5),p90:q(.9),elite:v.filter(x=>x>=85).length,excepcionais:ps.filter(p=>p.potencial>=92).length,potencialMedio:ps.reduce((s,p)=>s+p.potencial,0)/tam,lacuna:ps.reduce((s,p)=>s+p.potencial-p.ovr,0)/tam};
}
for(const ambiente of ambientes)for(const seed of seeds){
 const amostras=new Map();
 for(const cfg of configuracoes){
  const nascidos=Array.from({length:n},(_,i)=>criarJovemBaseV2(ambiente,2026,pos[i%pos.length],'calibracao:'+i,seed,{historia:true,estrutura:ambiente.estrutura,experimentoPotencial:cfg.potencial}));
  assert.ok(nascidos.every(p=>p.ovr<=p.potencial&&p.potencial<=99));
  const raros=nascidos.filter(p=>p.potencial>=92).map(p=>p.id);
  if(cfg.id==='controle')amostras.set('raros',raros);else assert.deepEqual(raros,amostras.get('raros'),'a cauda excepcional deve permanecer idêntica');
  for(const utilizacao of [.25,.5,.8]){
   const porIdade={18:[],21:[],24:[],27:[],30:[],33:[],36:[],39:[]},picos=[],retirados=[];
   for(const inicial of nascidos){
    let p={...inicial},pico=p.ovr,ano=2026;
    while(p.idade<44){
     if(porIdade[p.idade])porIdade[p.idade].push({...p});
     p={...p,idade:p.idade+1};ano++;
     // Fase juvenil até 19: mesma regra atual da academia, não depende do
     // cenário de crescimento profissional. Aos 19 todos promovidos aqui.
     const variacao=p.idade<=p.picoIdade?0:-(hash(seed+'|'+p.id+'|'+ano)%3)-Math.max(0,Math.round((p.idade-p.picoIdade-2)*.6));
     p.ovr=p.idade<=19?evoluirAtletaV2(p,{utilizacao:.65,estrutura:ambiente.estrutura}):evolucaoIndividualHistoria(p,{ano,seed,utilizacao,estrutura:ambiente.estrutura,variacao,experimentoCrescimento:cfg.crescimento});
     assert.ok(Number.isInteger(p.ovr)&&p.ovr>=35&&p.ovr<=p.potencial);
     pico=Math.max(pico,p.ovr);
     if(aposentarAtletaHistoria(p,{ano,seed,utilizacao})){retirados.push(p.idade);break;}
    }
    picos.push({...p,ovr:pico});
   }
   const dados={cenario:cfg.id,estrutura:ambiente.estrutura,clube:ambiente.nome,seed,utilizacao,nascimento:resumo(nascidos),picos:resumo(picos),idade:Object.fromEntries(Object.entries(porIdade).map(([k,v])=>[k,resumo(v)])),aposentadoriaMedia:retirados.reduce((s,v)=>s+v,0)/Math.max(1,retirados.length),aposentados:retirados.length};
   resultado.push(dados);console.log(JSON.stringify(dados));
  }
 }
}
assert.equal(resultado.length,72);
mkdirSync('auditoria-formacao',{recursive:true});writeFileSync('auditoria-formacao/coortes.json',JSON.stringify(resultado,null,2));
const linhas=['cenario;estrutura;seed;utilizacao;potencial_nascimento;ovr_24;ovr_27;pico_medio;elite_pico;raros_nascimento;aposentadoria_media',...resultado.map(r=>[r.cenario,r.estrutura,r.seed,r.utilizacao,r.nascimento.potencialMedio,r.idade[24].media,r.idade[27].media,r.picos.media,r.picos.elite,r.nascimento.excepcionais,r.aposentadoriaMedia].join(';'))];
writeFileSync('auditoria-formacao/coortes.csv',linhas.join('\n')+'\n');
