import React from 'react';
/** Chave "Você decide / a pessoa da comissão decide". Sem ninguém no cargo, a segunda opção fica travada. */
export function Decisor({rotulo,pessoa,delegado,travado,onDelegar,onRetomar}){
 return <div className="cl-decisor" role="group" aria-label={rotulo}><button type="button" aria-pressed={!delegado} disabled={travado} onClick={()=>delegado&&onRetomar()}>Você</button><button type="button" aria-pressed={!!delegado} disabled={travado||!pessoa} onClick={()=>!delegado&&onDelegar()}>{pessoa||'Comissão'}</button></div>;
}
