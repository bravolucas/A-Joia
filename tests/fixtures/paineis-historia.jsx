import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {PainelPartidaHistoria} from '../../src/treinador/PainelPartidaHistoria.jsx';
import {PainelMedicoHistoria} from '../../src/treinador/PainelMedicoHistoria.jsx';
import {PainelPenaltisHistoria,ResultadoPenaltisHistoria} from '../../src/treinador/PainelPenaltisHistoria.jsx';
import {iniciarSessaoPartidaHistoria,avancarSessaoPartidaHistoria,decidirSessaoPartidaHistoria} from '../../src/treinador/sessaoPartidaHistoria.js';
import {PARAMETROS_DISCIPLINA_HISTORIA as D} from '../../src/simulacao/dinamicaPartidaHistoria.js';
import {registrarLesoesHistoria} from '../../src/treinador/departamentoMedicoHistoria.js';
import {definirPlanoTreinoHistoria} from '../../src/treinador/treinamentoHistoria.js';
import {prepararPenaltisHistoria,disputarPenaltisHistoria,PREFIXO_ORDEM_PENALTIS_HISTORIA} from '../../src/treinador/penaltisHistoria.js';
const sem={...D,amareloPorMinuto:0,vermelhoPorMinuto:0,lesaoPorMinuto:0};
const clube='Clube da Auditoria',adversario='Adversário da Auditoria',ano=2030,data=2;
const vagas=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA'];
const nomes=['Goleiro','Lateral','Zagueiro com sobrenome comprido','Defensor','Lateral esquerdo','Volante','Meia central','Meia de apoio','Meia ofensivo','Atacante titular','Centroavante'];
const titulares=vagas.map((vaga,i)=>({vaga,jogador:{id:String(i),nome:nomes[i],posicao:vaga,ovr:72+i,condicaoHistoria:100}}));
const banco=[{id:'r0',nome:'Atacante reserva',posicao:'ATA',ovr:85,condicaoHistoria:100},{id:'r1',nome:'Meia reserva',posicao:'MC',ovr:78,condicaoHistoria:100},{id:'r2',nome:'Goleiro reserva',posicao:'GOL',ovr:77,condicaoHistoria:100}];
const contexto={semente:'auditoria-paineis-v1',pro:clube,contra:adversario,escalacao:{clube,titulares,banco}},taxas={pro:1.5,contra:1.2};
const iniciar=()=>iniciarSessaoPartidaHistoria(taxas,contexto);
const final=avancarSessaoPartidaHistoria(iniciar(),90,sem);
const preparo=prepararPenaltisHistoria({usuario:clube,forcaUsuario:78,forcas:{[adversario]:77},resultado:{jogo:{partidaId:'auditoria-penaltis',dinamicaHistoria:final.estado}}});
if(!preparo)throw Error('Fixture sem cobradores elegíveis.');
let t={modalidade:'historia',motorTecnicoVersao:2,ano,clube,tipoEquipe:'clube'};
for(const [id,dias,offset] of [['2',4,5],['9',10,2]]){
 const j=titulares.find(x=>x.jogador.id===id).jogador;
 t=registrarLesoesHistoria(t,{partidaId:'lesao-'+id,ano,data:data-offset/28,escalacao:{clube},cronologia:[{tipo:'lesao',time:clube,atleta:{id,nome:j.nome},recuperacao:{gravidade:dias===4?'leve':'moderada',dias}}]});
}
const inicial={tecnico:t,mundo:{jogadores:[...titulares.map(x=>x.jogador),...banco].map(j=>({...j,clubeNome:clube}))}};
function App(){
 const [aba,A]=useState('partida'),[sessao,S]=useState(iniciar),[c,C]=useState(inicial),[serie,R]=useState(null);
 const agir=a=>{if(a.modo==='decidirManualHistoria')S(s=>decidirSessaoPartidaHistoria(s,a.decisao));else if(a.modo==='avancarManualHistoria')S(s=>avancarSessaoPartidaHistoria(s,Math.min(s.estado.ate+15,s.estado.limiteManual??90),sem));};
 const escolher=op=>{if(!op.startsWith(PREFIXO_ORDEM_PENALTIS_HISTORIA))throw Error('Ordem inválida');R(disputarPenaltisHistoria(preparo,JSON.parse(op.slice(PREFIXO_ORDEM_PENALTIS_HISTORIA.length)),'auditoria-paineis-v1'));};
 return <main className="ct"><nav aria-label="Painéis de auditoria"><button onClick={()=>A('partida')}>Comando</button><button onClick={()=>A('medico')}>Médico</button><button onClick={()=>A('penaltis')}>Pênaltis</button></nav>
 {aba==='partida'&&<><PainelPartidaHistoria manual={{chave:'partida',sessao}} ocupado={false} onAcao={agir}/><button onClick={()=>S(s=>JSON.parse(JSON.stringify(s)))}>Serializar sessão de teste</button></>}
 {aba==='medico'&&<PainelMedicoHistoria c={c} data={data} onPlano={plano=>C(c=>({...c,tecnico:definirPlanoTreinoHistoria(c.tecnico,plano)}))}/>}
 {aba==='penaltis'&&(serie?<ResultadoPenaltisHistoria serie={serie}/>:<PainelPenaltisHistoria preparo={preparo} ocupado={false} onEscolher={escolher}/>)}
 </main>;
}
createRoot(document.getElementById('root')).render(<App/>);
