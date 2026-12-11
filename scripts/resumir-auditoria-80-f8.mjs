import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const raiz=process.argv[2]||'auditorias-80',saida=process.argv[3]||'resumo-80.json';
const arquivos=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?arquivos(join(dir,e.name)):[join(dir,e.name)]);
const relatorios=arquivos(raiz).filter(x=>x.endsWith('mercado-elencos.json')).map(x=>JSON.parse(readFileSync(x,'utf8')));
assert.equal(relatorios.length,8,'São esperados oito relatórios');
assert.equal(new Set(relatorios.map(r=>r.origem+':'+r.politica)).size,8,'Relatórios duplicados');
const somar=(xs,k)=>xs.reduce((s,x)=>s+(Number.isFinite(x[k])?x[k]:0),0);
const resumo=relatorios.map(r=>{
 assert.ok(r.concluido);assert.equal(r.anos,10);
 const f=r.fotografias.filter(x=>x.etapa.startsWith('fechamento'));assert.equal(f.length,10);
 const a=r.acoesGestao||[];
 const porTipo=Object.fromEntries(['renovacao','promocao-base','contratacao-livre'].map(tipo=>{
  const xs=a.filter(x=>(x.tipo||'renovacao')===tipo),aceitas=xs.filter(x=>x.aceita===true),recusadas=xs.filter(x=>x.aceita===false),motivos={};
  for(const x of recusadas){const k=x.motivo||'Não informado';motivos[k]=(motivos[k]||0)+1;}
  return [tipo,{aceitas:aceitas.length,recusadas:recusadas.length,custoInicial:somar(aceitas,'custo'),motivos}];
 }));
 const clubesIA=f.flatMap(x=>x.clubes.filter(c=>!c.controlado)),carentes=clubesIA.filter(c=>c.profissionais<22);
 const margens={semMargem:0,comMargem:0,desconhecida:0};
 const posicoes={};
 for(const c of carentes){
  margens[c.margem===null?'desconhecida':c.margem<=0?'semMargem':'comMargem']++;
  for(const [p,n] of Object.entries(c.faltantes||{}))posicoes[p]=(posicoes[p]||0)+n;
 }
 return {origem:r.origem,politica:r.politica,seed:r.seed,fechamentos:f.length,porTipo,ia:{clubesTemporada:clubesIA.length,abaixo22:carentes.length,abaixo11:clubesIA.filter(c=>c.profissionais<11).length,margens,carenciasPorPosicao:posicoes},humano:f.map(x=>{const c=x.clubes.find(c=>c.controlado);return {ano:x.ano,clube:c?.clube??null,profissionais:c?.profissionais??null,baseApta:c?.baseApta??null,margem:c?.margem??null};})};
});
resumo.sort((a,b)=>a.origem.localeCompare(b.origem)||a.politica.localeCompare(b.politica));
writeFileSync(saida,JSON.stringify({fonte:48842904110,aviso:'Comparação descritiva. Margem de fechamento não comprova motivo de falha de contratação na janela.',resumo},null,2)+'\n');
console.log(JSON.stringify(resumo,null,2));
