import React from 'react';
import {perfilAtletaHistoria,potencialObservadoHistoria} from './perfilAtletaHistoria.js';
import {atributosExpandidosHistoria,NOMES_ATRIBUTOS_EXPANDIDOS} from './atributosExpandidosHistoria.js';
import {normalizarPosicao} from './profundidadeElenco.js';
import './FichaAtributosHistoria.css';
const pontos={GOL:[50,89],LD:[85,72],LE:[15,72],ZAG:[50,72],VOL:[50,56],MC:[50,43],MEI:[50,30],PD:[85,20],PE:[15,20],ATA:[50,9]};
const nivel=v=>v===100?'Apto':v>=80?'Adaptado':v>=60?'Competente':v>=40?'Em adaptação':v>=20?'Pouco familiarizado':'Sem aptidão comprovada';
const faixa=v=>v>=16?'alto':v>=11?'medio':v>=6?'baixo':'minimo';
const grupos={tecnico:'Técnicos',mental:'Mentais',fisico:'Físicos'};
export function atletaPerfilFichaHistoria(c,p,bruto){
 if(c?.tecnico?.modalidade!=='historia'||c.tecnico.motorTecnicoVersao!==2||p?.voce||p?.aposentado)return null;
 // Sem atleta vivo no cadastro não reconstruímos atributos a partir de uma
 // temporada antiga: a ficha é de capacidade atual, não de pico histórico.
 if(!bruto||bruto.aposentado)return null;
 const atleta={...bruto,id:bruto.mundoId??bruto.id??p.id,posicao:normalizarPosicao(bruto.posicao??p.posicao),ovr:bruto.ovr??bruto.qualidade};
 const perfil=perfilAtletaHistoria(atleta);
 return perfil?{atleta,perfil}:null;
}
function Campo({familiaridade}){
 return <svg className="fah-campo" viewBox="0 0 300 310" role="img" aria-label="Mapa de familiaridade posicional">
  <rect x="5" y="5" width="290" height="300" rx="8" fill="#163e34"/>
  <g fill="none" stroke="#9fc5b4" strokeWidth="1.2"><rect x="13" y="13" width="274" height="284"/><path d="M13 155H287M82 13V55H218V13M115 13V29H185V13M82 297V255H218V297M115 297V281H185V297"/><circle cx="150" cy="155" r="29"/></g>
  {Object.entries(pontos).map(([pos,[x,y]])=>{const v=familiaridade[pos]??0;return <g key={pos} transform={'translate('+x*3+' '+y*3.1+')'}><title>{pos+': '+v+'/100 · '+nivel(v)}</title><circle r="17" fill={v>=80?'#147d52':v>=60?'#697c29':v>=40?'#a36a20':v>=20?'#874624':'#3d4852'} stroke={v===100?'#fff':'#9db4b9'} strokeWidth={v===100?2:1}/><text y="-1" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">{pos}</text><text y="10" textAnchor="middle" fill="#fff" fontSize="9">{v}</text></g>;})}
 </svg>;
}
export default function FichaAtributosHistoria({dados}){
 if(!dados)return null;
 const {atleta,perfil}=dados,r=atributosExpandidosHistoria(atleta,perfil),p=perfil.posicional;
 const altura=Number.isFinite(atleta.alturaCm)&&atleta.alturaCm>=140&&atleta.alturaCm<=230?atleta.alturaCm:null;
 return <section className="fah" aria-label="Atributos e posições">
  <div className="fah-top"><div><h4>Perfil técnico</h4><p>Dados simulados de jogo · escala de 1 a 20. Atributos adicionais são projeções; não são medições reais.</p></div><div className="fah-over"><small>OVER</small><strong>{perfil.capacidade.atual}</strong><span>Potencial observado: {potencialObservadoHistoria(atleta)}</span></div></div>
  <div className="fah-posicional"><div><h4>Mapa de posições</h4><Campo familiaridade={p.familiaridade}/><p>100 = posição natural ou secundária apta. Zero indica ausência de aptidão comprovada, não impossibilidade de improviso.</p></div>
  <div><h4>Características individuais</h4><dl className="fah-dados"><div><dt>Posição natural</dt><dd>{p.natural}</dd></div><div><dt>Pé dominante</dt><dd>{p.pe||'Não informado'}</dd></div><div><dt>Origem do pé</dt><dd>{p.origemPe==='cadastro'?'Cadastro':p.origemPe==='simulado'?'Simulado':'Desconhecido'}</dd></div><div><dt>Pé esquerdo</dt><dd>{p.esquerdo??'—'}</dd></div><div><dt>Pé direito</dt><dd>{p.direito??'—'}</dd></div><div><dt>Versatilidade simulada</dt><dd>{p.versatilidade}/100</dd></div><div><dt>Altura</dt><dd>{altura===null?'Não informada':altura+' cm'}</dd></div></dl></div></div>
  <div className="fah-grupos">{Object.entries(r.grupos).map(([grupo,keys])=><section key={grupo}><h4>{grupo==='tecnico'&&r.goleiro?'Goleiro':grupos[grupo]}</h4>{keys.map(k=><div key={k} className="fah-linha"><span>{NOMES_ATRIBUTOS_EXPANDIDOS[k]}</span><meter min={1} max={20} value={r.atributos[k]} aria-label={NOMES_ATRIBUTOS_EXPANDIDOS[k]}/><b className={'fah-'+faixa(r.atributos[k])}>{r.atributos[k]}</b></div>)}</section>)}</div>
 </section>;
}
