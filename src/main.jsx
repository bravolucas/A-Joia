import {prepararArmazenamento,diagnosticarRecuperacao,snapshotRecuperacaoSobDemanda,descarregarCarreiraPersistente} from './simulacao/armazenamentoMundo.js';
import {prepararArquivos} from './simulacao/arquivoPermanente.js';
import {MovimentoProvider} from './comum/efeitos/Movimento.jsx';
import {aplicarVisualSalvo} from './comum/Personalizacao.jsx';
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import LimiteDeErro from "./LimiteDeErro.jsx";
import "./index.css";
import "./comum/VisualFutebol.css";
import "./comum/FluxoResultados.css";
import "./comum/ArenaMini.css";
import "./comum/efeitos/Diamante.css";
import "./comum/diamond/DiamondExperience.css";
import {aplicarDiamondPreview} from "./comum/diamond/visualDiamond.js";

async function iniciar(){
// Piloto de navegação: só habilitado explicitamente até homologar o fluxo inteiro.
const aberturaSeletiva=new URLSearchParams(location.search).get('aberturaSeletiva')==='1';
await prepararArmazenamento({seletivo:aberturaSeletiva});
await prepararArquivos();
aplicarVisualSalvo();
aplicarDiamondPreview(document.documentElement,location.search);
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <LimiteDeErro>
      <MovimentoProvider><App aberturaSeletiva={aberturaSeletiva}/></MovimentoProvider>
    </LimiteDeErro>
  </React.StrictMode>
);

}
iniciar().catch(erro=>{
 const raiz=document.getElementById('root');raiz.textContent='';
 const aviso=document.createElement('p');aviso.setAttribute('role','alert');aviso.textContent=erro.message;
 const painel=document.createElement('main');painel.style.cssText='max-width:680px;margin:24px auto;padding:16px;overflow-wrap:anywhere;';
 const titulo=document.createElement('h1');titulo.textContent='Recuperação de carreiras';
 const orientacao=document.createElement('p');orientacao.textContent='Não apague os dados do navegador. Você pode exportar cópias legíveis; os registros originais não serão alterados.';
 const botao=document.createElement('button');botao.textContent='Tentar novamente';botao.onclick=()=>location.reload();painel.append(titulo,aviso,orientacao,botao);
 const nomes={ajoia_rapido_v1:'História',ajoia_express_v1:'Express',ajoia_express_anual_v1:'Express anual',ajoia_treinador_v1:'Treinador',ajoia_desafios_v1:'Desafios'};
 const lista=document.createElement('section');lista.setAttribute('aria-label','Diagnóstico de saves');
 for(const item of diagnosticarRecuperacao()){
  const linha=document.createElement('div');linha.style.cssText='padding:12px 0;border-bottom:1px solid #7775;';
  const h=document.createElement('h2');h.textContent=nomes[item.chave]||item.chave;h.style.fontSize='1rem';
  const p=document.createElement('p');p.textContent=item.motivo||(item.status==='legivel'?'Cópia legível para exportação.':'Arquivo indisponível.');
  linha.append(h,p);
  const fontes=item.status==='pendente'&&!item.fontes.includes('indexeddb')?[...item.fontes,'indexeddb']:item.fontes;
  for(const fonte of fontes){
   const b=document.createElement('button');b.textContent='Exportar '+(fonte==='indexeddb'?'cópia do banco':'cópia local');
   b.style.cssText='margin:4px;white-space:normal;';b.onclick=async()=>{
    b.disabled=true;const adiado=item.status==='pendente'&&fonte==='indexeddb';
    try{const snapshot=await snapshotRecuperacaoSobDemanda(item.chave,fonte),url=URL.createObjectURL(new Blob([JSON.stringify(snapshot)],{type:'application/json'}));
     const a=document.createElement('a');a.href=url;a.download=item.chave+'-'+fonte+'-recuperacao.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
     p.textContent='Exportação solicitada. Guarde o arquivo em local seguro.';
    }catch(e){p.textContent='Não foi possível exportar: '+e.message;}
    finally{if(adiado){try{await descarregarCarreiraPersistente(item.chave);}catch{}}b.disabled=false;}
   };linha.append(b);
  }
  lista.append(linha);
 }
 painel.append(lista);const importacao=document.createElement('div');painel.append(importacao);raiz.append(painel);
 import('./comum/ImportarBackupHistoria.jsx').then(({default:ImportarBackupHistoria})=>{
  ReactDOM.createRoot(importacao).render(<ImportarBackupHistoria/>);
 }).catch(()=>{importacao.textContent='Não foi possível carregar a importação de backup. Tente novamente. As opções de exportação acima continuam disponíveis.';});
});
