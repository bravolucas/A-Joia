import React,{useId} from 'react';
import cena from '../../arte/criacao/base-signature.webp';

// A fotografia e a estampa usam o mesmo sistema de coordenadas.
// A luz do próprio tecido modula a tinta, enquanto o relevo deforma apenas a impressão.
export default function CamisaSignature({nome,numero}){
 const id=useId().replace(/:/g,'');
 const texto=(nome.trim()||'SEU NOME').toLocaleUpperCase('pt-BR');
 const tamanho=Math.min(56,350/Math.max(texto.length*.61,1));
 return <div className="cc-cena-base">
   <svg viewBox="0 0 1122 1402" preserveAspectRatio="xMidYMid slice" className="cc-uniforme cc-estampa-foto" role="img" aria-label={`Camisa de formação com ${texto}, número ${numero||10}`}>
     <defs>
       <filter id={`tinta-${id}`} x="0" y="0" width="1122" height="1402" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
         <feImage href={cena} x="0" y="0" width="1122" height="1402" preserveAspectRatio="none" result="tecido"/>
         <feColorMatrix in="tecido" type="matrix" values=".28 .52 .20 0 0  .28 .52 .20 0 0  .28 .52 .20 0 0  0 0 0 1 0" result="luz"/>
         <feGaussianBlur in="luz" stdDeviation="7" result="luzSuave"/>
         <feComponentTransfer in="luzSuave" result="relevo"><feFuncR type="linear" slope="2.5" intercept=".12"/><feFuncG type="linear" slope="2.5" intercept=".12"/><feFuncB type="linear" slope="2.5" intercept=".12"/></feComponentTransfer>
         <feDisplacementMap in="SourceGraphic" in2="relevo" scale="7" xChannelSelector="R" yChannelSelector="G" result="forma"/>
         <feComponentTransfer in="luz" result="sombra"><feFuncR type="linear" slope="2.5" intercept=".44"/><feFuncG type="linear" slope="2.5" intercept=".44"/><feFuncB type="linear" slope="2.5" intercept=".44"/></feComponentTransfer>
         <feComposite in="sombra" in2="forma" operator="in" result="sombraDaTinta"/>
         <feBlend in="forma" in2="sombraDaTinta" mode="multiply"/>
       </filter>
     </defs>
     <image href={cena} width="1122" height="1402" preserveAspectRatio="none"/>
     <g filter={`url(#tinta-${id})`} textAnchor="middle" fill="#f1ece0" className="cc-estampa-tinta">
       <text x="564" y="460" fontFamily="Oswald, sans-serif" fontSize={tamanho} fontWeight="600" letterSpacing="2" {...(texto.length>13?{textLength:350,lengthAdjust:"spacingAndGlyphs"}:{})}>{texto}</text>
       <text x="567" y="840" fontFamily="Anton, Oswald, sans-serif" fontSize="332" fontWeight="400" letterSpacing="-10">{numero||10}</text>
     </g>
   </svg>
 </div>;
}
