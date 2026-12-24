import React,{useRef,useState} from 'react';
import {analisarBackupHistoria,LIMITE_BACKUP_HISTORIA} from '../simulacao/validarBackupHistoria.js';
import {importarBackupHistoria,diagnosticarRecuperacao,listarPontosRecuperacaoHistoria,exportarPontoRecuperacaoHistoria} from '../simulacao/armazenamentoMundo.js';
export default function ImportarBackupHistoria(){
 const [analisado,A]=useState(null),[mensagem,M]=useState(''),[ocupado,O]=useState(false);
 const operacao=useRef(false);
 const ler=async e=>{
  const arquivo=e.target.files?.[0];if(operacao.current)return;
  A(null);M('');if(!arquivo)return;
  if(arquivo.size>LIMITE_BACKUP_HISTORIA){M('Arquivo excede 512 MiB.');return;}
  operacao.current=true;O(true);
  try{A(analisarBackupHistoria(await arquivo.text()));}
  catch(erro){M(erro.message);}
  finally{O(false);operacao.current=false;}
 };
 const pontos=listarPontosRecuperacaoHistoria();
 const exportar=async ponto=>{
  if(operacao.current)return;operacao.current=true;O(true);M('');
  try{const valor=await exportarPontoRecuperacaoHistoria(ponto.chave),url=URL.createObjectURL(new Blob([JSON.stringify(valor)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=ponto.chave+'-temporada-'+ponto.ano+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);M('Exportação solicitada. Guarde o arquivo em local seguro.');}catch(e){M(e.message);}finally{O(false);operacao.current=false;}
 };
 const resumo=analisado?.resumo,ocupadoDestino=resumo&&diagnosticarRecuperacao().some(x=>x.chave===resumo.chave);
 const confirmar=async()=>{
  if(!analisado||operacao.current||ocupadoDestino)return;operacao.current=true;O(true);M('');
  try{await importarBackupHistoria(analisado.valor);A(null);M('Backup importado. Recarregue o jogo para continuar a carreira.');}
  catch(e){M(e.message);}
  finally{O(false);operacao.current=false;}
 };
 return <section aria-label="Importação de backup História" style={{padding:'12px 0',maxWidth:640,overflowWrap:'anywhere'}}>
  <h3>Pontos de recuperação por temporada</h3><p>Uma cópia do último encerramento confirmado por modo, quando houver espaço disponível.</p>
  {pontos.length===0?<p>Nenhum ponto disponível.</p>:pontos.map(p=><div key={p.chave}><strong>{p.nome} · temporada {p.ano}</strong> <button disabled={ocupado} onClick={()=>exportar(p)}>Exportar ponto {p.ano}</button></div>)}
  <h3>Importar backup História</h3><p>Carreiras de treinador História V2 e atletas da História salvos entre temporadas. O destino deve estar vazio. Não substitui arquivos existentes, inclusive corrompidos.</p>
  <label>Arquivo JSON <input aria-label="Arquivo JSON" type="file" accept=".json,application/json" disabled={ocupado} onChange={ler}/></label>
  {resumo&&<div><p><strong>{resumo.nome}</strong> · {resumo.ano} · {resumo.temporadas} temporadas</p><p>Destino: {resumo.origem==='treinador-independente'?'Modo Treinador':resumo.origem==='historia-jogador-atleta'?'Modo História (atleta)':'Modo História'}</p>{ocupadoDestino?<p>Destino ocupado. Use outro perfil de navegador com o slot vazio.</p>:<button disabled={ocupado} onClick={confirmar}>Confirmar importação em slot vazio</button>}</div>}
  <p role="status">{ocupado?'Processando arquivo…':mensagem}</p>
  {mensagem.startsWith('Backup importado.')&&<button onClick={()=>location.reload()}>Recarregar e continuar</button>}
 </section>;
}
