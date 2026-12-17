import React from 'react';
import PersonagemCinematico,{modelosCinematicos,imagemPose} from './PersonagemCinematico.jsx';
import {TONS_PELE,CORES_CABELO,normalizarAparencia} from './aparenciaCinematica.js';
export default function SeletorAparencia({valor,onChange,somenteTomOriginal=false}){
 const visual=normalizarAparencia(somenteTomOriginal?{...valor,tom:'original'}:valor),modelos=modelosCinematicos();
 return <details className="mt-3 rounded-lg border border-blue-400/30 bg-slate-900 p-3">
  <summary className="cursor-pointer text-sm font-semibold text-blue-200">Personalizar aparência</summary>
  {modelos.length>1&&<div role="group" aria-label="Galeria de identidades" className="mt-3 min-w-0">
   <p className="mb-2 text-xs font-semibold text-blue-200">Escolha o rosto do seu jogador</p>
   <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
    {modelos.map(m=><button key={m.id} type="button" data-identidade={m.id} aria-label={'Escolher '+m.nome} aria-pressed={visual.modelo===m.id} onClick={()=>onChange(normalizarAparencia({...visual,modelo:m.id}))} className={'min-w-0 overflow-hidden rounded-lg border p-1 text-center '+(visual.modelo===m.id?'border-blue-300 bg-blue-950 ring-1 ring-blue-300':'border-slate-700 bg-slate-950')}>
      <img src={imagemPose('neutro','seletor',m.id)} alt="" loading="lazy" decoding="async" className="mx-auto block aspect-square w-full max-w-[100px] object-contain object-bottom"/>
      <span className="block break-words text-[10px] leading-tight text-slate-200">{m.nome}</span>
    </button>)}
   </div>
   <p className="mt-2 text-[10px] text-slate-400">O mesmo rosto acompanha todas as etapas da carreira.</p>
  </div>}
  <div className="grid grid-cols-[minmax(72px,1fr)_minmax(0,2fr)] gap-2 items-center mt-2">
   <PersonagemCinematico pose="neutro" aparencia={visual} className="retrato-aparencia-completo" style={{width:'100%',height:148}}/>
   <fieldset className="min-w-0">{modelos.length>1&&<label className="block text-xs mb-3 text-slate-300">Identidade do atleta<select aria-label="Identidade do atleta" className="block w-full rounded border border-slate-600 bg-slate-950 p-1 mt-1 text-xs" value={visual.modelo} onChange={e=>onChange(normalizarAparencia({...visual,modelo:e.target.value}))}>{modelos.map(m=><option key={m.id} value={m.id}>{m.nome}</option>)}</select></label>}{!somenteTomOriginal&&<><legend className="text-xs mb-2 text-slate-300">Tom de pele</legend>
    <div className="grid grid-cols-2 gap-1">{TONS_PELE.map(t=><button type="button" key={t.id} aria-pressed={visual.tom===t.id} onClick={()=>onChange(normalizarAparencia({...visual,tom:t.id}))} className={'rounded-md border p-1 text-[10px] flex flex-col items-center gap-1 '+(visual.tom===t.id?'border-blue-300 bg-blue-950':'border-slate-700 bg-slate-950')}><i aria-hidden="true" style={{background:t.cor,width:20,height:20,borderRadius:'50%'}}/>{t.nome}</button>)}</div></>}
    {somenteTomOriginal&&<p className="text-xs text-slate-300">Tom original da identidade selecionada.</p>}
    <label className="block text-xs mt-3 text-slate-300">Cor do cabelo<select aria-label="Cor do cabelo" className="block w-full rounded border border-slate-600 bg-slate-950 p-1 mt-1 text-xs" value={visual.cabelo||'original'} onChange={e=>onChange(normalizarAparencia({...visual,cabelo:e.target.value}))}>{CORES_CABELO.map(t=><option key={t.id} value={t.id}>{t.nome}</option>)}</select></label>
    <p className="text-[10px] text-slate-400 mt-2">Aparência sem efeito nos atributos ou no potencial.</p>
   </fieldset>
  </div>
 </details>;
}
