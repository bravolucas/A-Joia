import React from 'react';
import './Insignias.css';
const c={fill:'currentColor'};
const DESENHOS={
 mundo:<><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3.2 2.6 3.2 14.4 0 17M12 3.5c-3.2 2.6-3.2 14.4 0 17"/></>,
 bola:<path {...c} d="M12 3.5l2.5 5.3 5.8.7-4.3 4 1.1 5.8-5.1-2.9-5.1 2.9L8 13.5l-4.3-4 5.8-.7z"/>,
 europa:<><path d="M4 17.5 3 7.5l5 4 4-7 4 7 5-4-1 10z"/><path d="M5 21h14"/></>,
 america:<><path {...c} d="M7 3h10v6a5 5 0 0 1-10 0z"/><path d="M7 5H3.5c0 4 1.5 5.5 4 5.5M17 5h3.5c0 4-1.5 5.5-4 5.5M12 14v4M8 20.5h8"/></>,
 triplice:<><circle cx="12" cy="7.5" r="4"/><circle cx="7.5" cy="15.5" r="4"/><circle cx="16.5" cy="15.5" r="4"/></>,
 idolo:<path {...c} d="M12 20.5C5 15.5 3 12 3 8.7A4.7 4.7 0 0 1 12 6.8a4.7 4.7 0 0 1 9 1.9c0 3.3-2 6.8-9 11.8z"/>,
 um:<><path d="M12 3l8 2.5v6c0 5-3.5 8-8 9.7-4.5-1.7-8-4.7-8-9.7v-6z"/><path d="M10.3 9.5 12.5 8v8"/></>,
 gols:<><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.3"/><circle cx="12" cy="12" r=".8" {...c}/></>,
 muralha:<path d="M3 5h18v14H3zM3 9.7h18M3 14.3h18M9 5v4.7M15 9.7v4.6M9 14.3V19"/>,
 viajante:<><circle cx="12" cy="12" r="8.5"/><path {...c} d="M15.8 8.2l-2.3 5.3-5.3 2.3 2.3-5.3z"/></>,
 precoce:<><path d="M7 4h10l4 5.5L12 20.5 3 9.5z"/><path d="M3 9.5h18M9 9.5l3 11 3-11"/></>,
 ferro:<path {...c} d="M13.5 2.5 5 13.5h6l-1 8 8.5-11.5h-6z"/>,
 banco:<><circle cx="9" cy="14" r="5.5"/><path d="M9 8.5h12v4h-6.7M9 14h.01M12 3v2.5M16.5 3.5 15 5.5"/></>
};
/** Só aparecem as conquistadas; sem nenhuma, a faixa nem ocupa espaço. */
export function FaixaInsignias({itens,nomes=false}){
 if(!itens.length)return null;
 return <ul className="pa-insignias" data-nomes={nomes} aria-label="Insígnias">{itens.map(i=><li key={i.id} title={i.nome+': '+i.feito}><span className="pa-insignia" role="img" aria-label={i.nome+': '+i.feito}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{DESENHOS[i.id]}</svg></span>{nomes&&<b aria-hidden="true">{i.nome}</b>}</li>)}</ul>;
}
