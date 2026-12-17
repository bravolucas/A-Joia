import React from 'react';
import {ICONES_MENU} from './iconesMenu.js';
// Mesmo desenho e atributos do Icone geral, sem carregar o catálogo inteiro.
export default function IconeMenu({e,size,cor,className='',titulo}){
 const body=e&&ICONES_MENU[e];
 if(!body)return e?<span className={className} aria-hidden={!titulo}>{e}</span>:null;
 const dim=size||'1.15em';
 return <svg viewBox="0 0 512 512" width={dim} height={dim} className={`inline-block shrink-0 align-[-0.18em] ${className}`} style={cor?{color:cor}:undefined} role={titulo?'img':undefined} aria-label={titulo} aria-hidden={titulo?undefined:true} dangerouslySetInnerHTML={{__html:body}}/>;
}
