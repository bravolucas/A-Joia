import {useEffect,useRef} from 'react';
/* F10.3: o "voltar" do celular ou do navegador retorna à área anterior em vez
   de sair do jogo. Cada área visitada é uma entrada do histórico com sua
   profundidade; ir à inicial pelo menu, ou sair da tela, desfaz todas elas. */
export function criarVoltarArea({janela,inicial,aoMudar}){
 const h=janela.history,ler=()=>h.state?.joiaArea?h.state:null;
 let atual=inicial,ignorar=false;
 const gravar=(metodo,area,n)=>h[metodo]({...h.state,joiaArea:area,joiaNivel:n},'');
 const registrar=()=>{
  const e=ler();if(ignorar||e?.joiaArea===atual)return;
  const n=e?.joiaNivel||0;
  if(atual===inicial&&n>0){ignorar=true;h.go(-n);}
  else gravar('pushState',atual,n+1);
 };
 const aoVoltar=()=>{
  if(ignorar){ignorar=false;registrar();return;}
  const e=ler();if(!e||e.joiaArea===atual)return;
  // Com uma janela aberta, voltar fecha a janela e mantém a área.
  const janelas=janela.document.querySelectorAll('dialog[open]'),aberta=janelas[janelas.length-1];
  if(aberta){
   if(aberta.dispatchEvent(new janela.Event('cancel',{cancelable:true})))aberta.close();
   gravar('pushState',atual,(e.joiaNivel||0)+1);return;
  }
  atual=e.joiaArea;aoMudar(atual);
 };
 gravar('replaceState',inicial,0);
 janela.addEventListener('popstate',aoVoltar);
 return {
  visitar(area){atual=area;registrar();},
  encerrar(){janela.removeEventListener('popstate',aoVoltar);const n=ler()?.joiaNivel||0;if(n>0&&!ignorar)h.go(-n);},
 };
}
export function useVoltarArea(area,aoMudar,inicial='geral'){
 const controle=useRef(null),mudar=useRef(aoMudar);mudar.current=aoMudar;
 useEffect(()=>{
  controle.current=criarVoltarArea({janela:window,inicial,aoMudar:a=>mudar.current(a)});
  return()=>{controle.current.encerrar();controle.current=null;};
 },[inicial]);
 useEffect(()=>{controle.current?.visitar(area);},[area]);
}
