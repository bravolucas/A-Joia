// Serialização experimental de arquivos históricos compostos por dados JSON.
// Divide apenas contêineres simples até dois níveis. Subárvores restantes
// continuam usando JSON.stringify nativo, sem alterar a ordem das propriedades.
function simples(v){
 if(!v||typeof v!=='object'||typeof v.toJSON==='function')return false;
 const p=Object.getPrototypeOf(v);
 return Array.isArray(v)?p===Array.prototype:p===Object.prototype||p===null;
}
function membro(k,v){
 const json=JSON.stringify({[k]:v});
 return json==='{}'?null:json.slice(1,-1);
}
function* escrever(v,nivel,chave=''){
 if(nivel===0||!simples(v)){
  const m=membro(chave,v);
  if(m===null){yield 'null';return;}
  yield m.slice(JSON.stringify(chave).length+1);return;
 }
 if(Array.isArray(v)){
  yield '[';const n=v.length;
  for(let i=0;i<n;i++){
   if(i)yield ',';
   yield* escrever(v[i],nivel-1,String(i));
  }
  yield ']';return;
 }
 yield '{';let primeiro=true;
 for(const k of Object.keys(v)){
  const item=v[k];
  // A serialização nativa omite propriedades sem representação JSON.
  if(nivel>1&&simples(item)){
   if(!primeiro)yield ',';primeiro=false;
   yield JSON.stringify(k)+':';yield* escrever(item,nivel-1,k);
  }else{
   const m=membro(k,item);if(m===null)continue;
   if(!primeiro)yield ',';primeiro=false;yield m;
  }
 }
 yield '}';
}
export function blobJsonHistoricoIncremental(universo,{alvo=256*1024}={}){
 if(!Number.isSafeInteger(alvo)||alvo<1)throw Error('Tamanho de bloco inválido.');
 // Dados históricos são snapshots JSON, sem mutação durante a serialização.
 // O caminho não plano conserva o comportamento do serializador nativo.
 if(!simples(universo)){const json=JSON.stringify(universo);return {blob:new Blob([json]),caracteres:json.length};}
 const partes=[];let buffer='',caracteres=0;
 for(const fragmento of escrever(universo,2)){
  caracteres+=fragmento.length;
  if(buffer&&buffer.length+fragmento.length>alvo){partes.push(buffer);buffer='';}
  if(fragmento.length>=alvo)partes.push(fragmento);else buffer+=fragmento;
 }
 if(buffer)partes.push(buffer);
 return {blob:new Blob(partes,{type:'application/json'}),caracteres};
}

/** Fluxo experimental de UTF-8 com contrapressão. Não guarda a lista de blocos
 * nem monta um Blob JSON completo. Um fragmento nativo individual pode ser
 * maior que o alvo; o limite não é uma promessa de memória máxima.
 * Somente snapshots JSON imutáveis; chamadas toJSON exóticas não são contrato.
 */
export function fluxoJsonHistorico(universo,{alvo=256*1024}={}){
 if(!Number.isSafeInteger(alvo)||alvo<1)throw Error('Tamanho de bloco inválido.');
 function* blocos(){
  const iter=simples(universo)?escrever(universo,2):[JSON.stringify(universo)];
  let buffer='';
  for(const f of iter){
   if(buffer&&buffer.length+f.length>alvo){yield buffer;buffer='';}
   if(f.length>=alvo)yield f;else buffer+=f;
  }
  if(buffer)yield buffer;
 }
 const it=blocos(),encoder=new TextEncoder(),medidas={bytes:0,caracteres:0,concluido:false};
 const fluxo=new ReadableStream({
  pull(controller){
   try{
    const {done,value}=it.next();
    if(done){medidas.concluido=true;controller.close();return;}
    const dados=encoder.encode(value);medidas.bytes+=dados.byteLength;medidas.caracteres+=value.length;
    controller.enqueue(dados);
   }catch(e){controller.error(e);}
  },
  cancel(){it.return();}
 });
 return {fluxo,medidas};
}
