import React,{useId} from 'react';
import terno from '../../../arte/criacao/treinador-terno.webp';
import jaqueta from '../../../arte/criacao/treinador-jaqueta.webp';
import agasalho from '../../../arte/criacao/treinador-agasalho.webp';
import {uniformeSelecao} from '../../dados/uniformesSelecoes.js';
import {luz,PalcoRoupa} from './CamisaCriacao.jsx';

const LADO=1080;
// `detalhe` contorna, na foto, a parte que recebe a segunda cor: gravata, zíper e punhos, faixas.
const ROUPAS={
 terno:{nome:'Terno',foto:terno,detalhe:'M528 121 517 127 497 152 497 155 504 162 515 158 521 164 524 176 506 240 502 316 498 330 497 353 502 358 504 385 532 476 542 484 550 476 574 390 577 347 581 343 581 330 577 326 572 244 565 215 551 175 554 164 561 156 572 160 579 151 570 140 570 137 556 124 550 121 543 123Z'},
 jaqueta:{nome:'Jaqueta',foto:jaqueta,detalhe:'M331 963 333 998 341 1007 349 1011 399 1022 450 1027 467 1027 470 1024 470 982 475 978 475 971 471 968 450 967 446 969 424 961 417 965 403 964 394 967 386 964 364 964 351 960 334 960ZM749 961 747 959 730 959 716 964 700 965 694 963 685 966 672 963 665 965 657 960 640 967 633 964 629 966 609 966 605 970 605 978 610 985 610 1024 613 1027 669 1023 700 1019 731 1011 739 1007 749 995ZM192 911 197 936 197 965 201 972 221 974 267 972 272 968 274 929 278 917 278 911 272 905 260 905 258 907 238 905 234 910 223 907 214 909 208 905 202 905ZM802 910 807 942 807 965 811 971 821 973 874 973 882 969 884 927 888 911 881 905 871 905 866 909 859 906 845 909 840 905 833 908 829 905 821 907 818 904 808 904ZM512 42 470 45 453 51 446 58 454 72 465 83 481 92 497 96 522 94 524 96 524 107 529 114 529 127 531 129 531 1031 548 1032 549 128 551 111 557 105 561 94 590 95 612 85 628 70 633 62 633 56 629 52 611 45 570 42Z'},
 agasalho:{nome:'Agasalho',foto:agasalho,detalhe:'M652 134 649 145 667 157 776 194 799 206 824 230 843 267 857 339 869 454 873 553 885 627 903 827 906 885 914 937 911 954 913 956 925 956 929 952 931 944 930 911 903 618 872 386 860 317 849 272 834 235 820 216 806 203 778 187ZM427 134 301 187 277 200 260 215 245 235 230 273 222 304 207 388 180 588 148 925 148 945 154 957 168 954 165 936 173 884 186 708 194 630 203 583 203 565 207 547 206 518 209 468 224 327 236 272 252 235 260 224 278 208 306 193 409 158 431 144Z'},
};
function coresDaRoupa(tipo,{base,secundaria}){
 // O terno mantém o azul da foto; a gravata usa a cor mais escura quando a principal some na camisa branca.
 if(tipo==='terno')return ['#ffffff',luz(base)>215&&luz(secundaria)<luz(base)?secundaria:base];
 return tipo==='jaqueta'?[secundaria,base]:[base,secundaria];
}
function Roupa({tipo,nac}){
 const id='roupa-'+useId().replace(/:/g,''),{foto,detalhe}=ROUPAS[tipo],[tecido,cor]=coresDaRoupa(tipo,uniformeSelecao(nac));
 return <svg className="pa-camisa pa-roupa" viewBox={`0 0 ${LADO} ${LADO}`} aria-hidden="true">
  <defs><mask id={id} style={{maskType:'alpha'}}><image href={foto} width={LADO} height={LADO}/></mask></defs>
  <g style={{isolation:'isolate'}}>
   <g mask={`url(#${id})`}><path d={`M0 0H${LADO}V${LADO}H0Z`} fill={tecido}/><path d={detalhe} fill={cor}/></g>
   <image href={foto} width={LADO} height={LADO} style={{mixBlendMode:'multiply'}}/>
  </g>
 </svg>;
}

/** O que o treinador veste no banco, nas cores da seleção escolhida. */
export default function VestimentaTecnico({nac,valor,onChange}){
 const u=uniformeSelecao(nac);
 return <div className="pa-vestimenta">
  <PalcoRoupa forma={ROUPAS[valor].foto} cor={u.base} troca={nac+valor}><div key={valor} className="pa-roupa-troca"><Roupa tipo={valor} nac={nac}/></div></PalcoRoupa>
  <div className="pa-vestimenta-opcoes" role="group" aria-label="Vestimenta do treinador">{Object.entries(ROUPAS).map(([id,{nome}])=><button key={id} type="button" aria-pressed={valor===id} onClick={()=>onChange(id)}><Roupa tipo={id} nac={nac}/><span>{nome}</span></button>)}</div>
 </div>;
}
