import React,{useEffect,useRef,useState} from 'react';
/** Botão que transforma o fim da carreira em imagem: prévia, compartilhar pelo aparelho ou baixar. */
export default function Compartilhar({montar,nome}){
 const [aberto,setAberto]=useState(false),[imagem,setImagem]=useState(null),[erro,setErro]=useState(''),ref=useRef(null);
 const arquivo='a-joia-'+(nome||'carreira').normalize('NFD').replace(/[^a-zA-Z0-9]+/g,'-').toLowerCase()+'.png';
 useEffect(()=>{
  if(!aberto)return;
  ref.current?.showModal?.();let vivo=true,url=null;setErro('');setImagem(null);
  (async()=>{try{const {desenharCartao}=await import('./cartaoCarreira.js');const blob=await desenharCartao(montar());if(!vivo)return;url=URL.createObjectURL(blob);const file=new File([blob],arquivo,{type:'image/png'});setImagem({url,file,podeEnviar:!!navigator.canShare?.({files:[file]})});}catch(e){if(vivo)setErro('Não foi possível gerar a imagem: '+e.message);}})();
  return()=>{vivo=false;if(url)URL.revokeObjectURL(url);};
 },[aberto]);
 const enviar=async()=>{try{await navigator.share({files:[imagem.file],title:'A JOIA',text:'A carreira de '+nome+' no A JOIA'});}catch(e){if(e.name!=='AbortError')setErro('O aparelho não abriu o compartilhamento. Baixe a imagem.');}};
 return <><button type="button" className="pa-botao" onClick={()=>setAberto(true)}>Compartilhar carreira</button>
  {aberto&&<dialog ref={ref} className="pa-cartao" aria-label="Cartão da carreira" onClose={()=>setAberto(false)}><h2>Cartão da carreira</h2>
   {imagem?<img src={imagem.url} alt={'Cartão com o resumo da carreira de '+nome}/>:!erro&&<p role="status">Montando a imagem…</p>}{erro&&<p role="alert">{erro}</p>}
   <div>{imagem?.podeEnviar&&<button type="button" className="pa-botao pa-botao-claro" onClick={enviar}>Compartilhar</button>}{imagem&&<a className={'pa-botao'+(imagem.podeEnviar?'':' pa-botao-claro')} href={imagem.url} download={arquivo}>Baixar imagem</a>}<button type="button" className="pa-botao" onClick={()=>ref.current?.close()}>Fechar</button></div></dialog>}</>;
}
