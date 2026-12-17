import React from 'react';
import {createRoot} from 'react-dom/client';
import PartidaLiga from '../../src/treinador/PartidaLiga.jsx';
import ApresentacaoOficial from '../../src/comum/ApresentacaoOficial.jsx';
import {aplicarDiamondPreview} from '../../src/comum/diamond/visualDiamond.js';
import '../../src/index.css';
import '../../src/comum/diamond/DiamondExperience.css';

const p=new URLSearchParams(location.search);
document.documentElement.dataset.visual=p.get('tema')||'diamante';
aplicarDiamondPreview(document.documentElement,'',p.get('modo')||'historia');
const ligaId=p.get('liga')||'brasileirao',status=p.get('resultado');
const dados={clube:'Flamengo',nomeLiga:ligaId,ligaId,ano:2026,proximo:{adversario:{nome:'Santos',casa:true,forca:70},rodada:1,data:1},forca:80,tabela:[],totalJogos:38};
const resultado=status?{resultado:status,casa:'Flamengo',fora:'Santos',golsCasa:status==='D'?0:2,golsFora:1,rodada:1,data:1,forcaCasa:80,forcaFora:70}:null;
createRoot(document.getElementById('root')).render(p.has('cena')?
 <ApresentacaoOficial clube={{nome:'Santos',cor:'#fff',forca:80}} nome="Diamond Gatilhos" numero={9} idade={24} posicao="ATA" contrato={{anos:3,salario:100}} cena={p.get('cena')} aparencia={{modelo:'a'}} onConcluir={()=>{}}/>:
 <PartidaLiga dados={dados} resultado={resultado} modoJogador={false} onEscolher={()=>{}} onFechar={()=>{}}/>);
