import React,{useMemo} from 'react';
import {centralDecisoesHistoria} from './centralDecisoesHistoria.js';
import {proximoCompromissoTecnico} from './tecnico.js';
import {janelaRecrutamentoHistoria} from './janelaRecrutamentoHistoria.js';
import {painelMedicoHistoria} from './departamentoMedicoHistoria.js';
import './CentralDecisoesHistoria.css';
export default function CentralDecisoesHistoria({t,encerrada,primeira,semClube,onDecisao,onMudar}){
 const plano=useMemo(()=>{
  if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||encerrada)return null;
  const compromisso=!primeira&&!semClube&&t.clube&&!t.demitido&&!t.desempregado&&t.fase==='calendario'?proximoCompromissoTecnico(t):null;
  const janela=janelaRecrutamentoHistoria(t);
  const g=t.gestao,elenco=g?.clube===t.clube&&g.ano===t.ano&&g.cadastroUnificado?g.elenco:null;
  const jogo=compromisso&&['liga','copa','playoff'].includes(compromisso.tipo)&&!compromisso.adversario?.folga&&!t.partidaManualHistoria&&!t.resultadoLigaPendente&&!t.copasEmJogo?.pausa;
  const desfalques=jogo&&Array.isArray(elenco)&&Number.isFinite(compromisso.data)?painelMedicoHistoria(t,elenco,{ano:t.ano,data:compromisso.data}).length:null;
  return centralDecisoesHistoria(t,{encerrada,primeira,semClube,compromisso,janela,desfalques});
 },[t,encerrada,primeira,semClube]);
 if(!plano)return null;
 const abrir=a=>a.destino==='decisao'?onDecisao():onMudar(a.destino);
 return <section className="ctm-panel ctm-decisao-historia" aria-label="Próximas decisões História">
  <div className="ctm-panel-heading"><div><span className="ctm-eyebrow">CENTRAL DE DECISÕES</span><h3>Seu próximo passo</h3></div></div>
  <div className="ctm-decisao-principal"><div><strong>{plano.principal.titulo}</strong><p>{plano.principal.descricao}</p></div><button type="button" className="ctm-decision-button" onClick={()=>abrir(plano.principal)}>Abrir decisão</button></div>
  {plano.alertas.length>0&&<ul>{plano.alertas.map(a=><li key={a.id}><div><strong>{a.titulo}</strong><p>{a.descricao}</p></div><button type="button" className="ctm-text-button" onClick={()=>abrir(a)}>Consultar</button></li>)}</ul>}
 </section>;
}
