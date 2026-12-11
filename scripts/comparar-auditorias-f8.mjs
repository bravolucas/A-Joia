import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const chaves=['abaixo22','abaixo11','abaixo7','aptosAbaixo11','vagasNumericas','vagasPosicionais','semMargem'];
const fechamentos=r=>r.fotografias.filter(x=>x.etapa==='fechamento'||x.etapa==='fechamento-desempregado');
const resumo=(f,tipo)=>f.porControle?.[tipo]??null;
const delta=(a,b)=>a&&b?Object.fromEntries(chaves.map(k=>[k,Number.isFinite(a[k])&&Number.isFinite(b[k])?b[k]-a[k]:null])):null;
export function compararAuditoriasF8(controle,gestao){
 assert.equal(controle.politica,'sem-acoes');assert.ok(['renovar-vencimentos','renovar-e-formar','gestao-completa'].includes(gestao.politica),'Política de gestão inválida');
 for(const k of ['origem','seed','anos'])assert.equal(controle[k],gestao[k],k+' incompatível');
 assert.ok(controle.concluido&&gestao.concluido,'Auditorias incompletas');
 const a=fechamentos(controle),b=fechamentos(gestao);
 assert.equal(a.length,controle.anos);assert.equal(b.length,gestao.anos);
 assert.equal(new Set(a.map(f=>f.ano)).size,a.length,'Ano duplicado');
 assert.deepEqual(a.map(f=>f.ano),b.map(f=>f.ano),'Fechamentos não alinhados');
 const temporadas=a.map((x,i)=>{const y=b[i];return {ano:x.ano,clubeControle:x.clubeTreinador,clubeGestao:y.clubeTreinador,mesmoClube:!!x.clubeTreinador&&x.clubeTreinador===y.clubeTreinador,ia:{controle:resumo(x,'ia'),gestao:resumo(y,'ia'),delta:delta(resumo(x,'ia'),resumo(y,'ia'))},humano:{controle:resumo(x,'humano'),gestao:resumo(y,'humano'),delta:delta(resumo(x,'humano'),resumo(y,'humano'))}};});
 const todas=gestao.acoesGestao??[],ac=todas.filter(x=>!x.tipo||x.tipo==='renovacao'),aceitas=ac.filter(x=>x.aceita===true),recusadas=ac.filter(x=>x.aceita===false);
 const porTipo=Object.fromEntries(['renovacao','promocao-base','contratacao-livre'].map(tipo=>{const xs=todas.filter(x=>(x.tipo??'renovacao')===tipo);return [tipo,{aceitas:xs.filter(x=>x.aceita===true).length,recusadas:xs.filter(x=>x.aceita===false).length,custoInicial:xs.filter(x=>x.aceita===true).reduce((n,x)=>n+(Number.isFinite(x.custo)?x.custo:0),0)}];}));
 const motivos={};for(const r of recusadas){const k=r.motivo||'Não informado';motivos[k]=(motivos[k]||0)+1;}
 return {origem:controle.origem,seed:controle.seed,anos:controle.anos,politica:gestao.politica,temporadas,porTipo,renovacoes:{aceitas:aceitas.length,recusadas:recusadas.length,custoInicial:aceitas.reduce((n,x)=>n+(Number.isFinite(x.custo)?x.custo:0),0),motivos},aviso:'Delta = gestão menos controle. As carreiras podem divergir em clubes, resultados e orçamento; comparação descritiva, não atribuição causal isolada.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [a,b,saida]=process.argv.slice(2);
 if(!a||!b||!saida)throw Error('Uso: node scripts/comparar-auditorias-f8.mjs controle.json gestao.json comparacao.json');
 const resultado=compararAuditoriasF8(JSON.parse(readFileSync(a,'utf8')),JSON.parse(readFileSync(b,'utf8')));
 writeFileSync(saida,JSON.stringify(resultado,null,2)+'\n');
 console.log(JSON.stringify({origem:resultado.origem,anos:resultado.anos,renovacoes:resultado.renovacoes,ultimo:resultado.temporadas.at(-1)},null,2));
}
