import './JanelaSignature.css';
import React from 'react';
import {ClubDot} from '../comum/components.jsx';
import {clubeDe,formatarValor,papelDe,PAPEIS_CONTRATO,chancePedidoJanelaH8,rivalJanelaH8} from './rapido.js';
import {avaliarPromessaH5} from './historia2/conversaTecnicoH5.js';
import {efeitoJanelaIdentificacaoH11} from './historia2/identificacaoH11.js';

// H8 — janela de transferências do meio da temporada (motor História 2.0).
// Mostra só condições efetivamente oferecidas; a decisão é gravada antes de seguir.
const MODO = {
  imediata: 'Muda agora e termina a temporada no clube novo',
  'fim-temporada': 'A temporada do clube novo já terminou: acordo assinado agora, mudança no fim do ano',
};

export default function JanelaTransferenciasH8({signature=false, c, card, ocupado, onNegociar, onDecidir}) {
  const j = card?.janelaH8;
  if (!j) return null;
  const abertas = j.ofertas.filter(o => o.situacao === 'aberta');
  const retiradas = j.ofertas.filter(o => o.situacao === 'retirada');
  const sobePapel = o => {
    const i = PAPEIS_CONTRATO.findIndex(p => p.id === o.papel), m = PAPEIS_CONTRATO.findIndex(p => p.id === o.papelMaximo);
    return i >= 0 && m > i ? PAPEIS_CONTRATO[i + 1] : null;
  };
  return (
    <section className={`max-w-xl mx-auto rp-painel p-4 ${signature?"jh-sig":""}`} aria-labelledby="janela-h8-titulo">
      <small className="text-[12px] tracking-wide opacity-80">JANELA DE TRANSFERÊNCIAS · {j.data <= 1.5 ? 'JANEIRO' : 'JULHO'} {card.ano}</small>
      <h2 id="janela-h8-titulo" className="text-xl font-bold mt-1">Propostas no meio da temporada</h2>
      <p className="text-sm my-2">
        Você está no {card.clube}. Ao sair agora, você deixa as copas do clube atual: a inscrição é única, então só disputa as copas do clube novo na próxima temporada.
      </p>
      {(() => {
        const pr = c && avaliarPromessaH5(c, card);
        if (!pr || pr.situacao === 'cedo' || pr.situacao === 'cumprida') return null;
        return <p className="text-sm my-2 rounded-lg border border-[#D8B44A]/40 p-2">
          Seu contrato promete papel de <strong>{pr.rotulo.toLowerCase()}</strong> (≈{Math.round(pr.alvo * 100)}% dos jogos), mas na temporada você chegou a ≈{Math.round(pr.real * 100)}%.
          {pr.situacao === 'descumprida' ? ' Os clubes sabem que você quer sair: os pedidos têm mais chance.' : ' A promessa está em risco, e isso já pesa um pouco a seu favor na mesa.'}
        </p>;
      })()}
      {abertas.length > 0 && (() => {
        const sair = c && efeitoJanelaIdentificacaoH11(c, 'sair'), ficar = c && efeitoJanelaIdentificacaoH11(c, 'recusar');
        if (!sair) return null;
        return <p className="text-sm my-2 rounded-lg border border-white/15 p-2">
          Você é {sair.torcida <= -12 ? 'lenda' : 'ídolo'} do {sair.clube}. Sair agora custa {Math.abs(sair.torcida)} pontos de torcida; recusar as propostas rende +{ficar.torcida}.
        </p>;
      })()}
      {!abertas.length && <p className="text-sm my-3">{j.ofertas.length ? 'As propostas foram retiradas.' : 'Nenhum clube fez proposta formal nesta janela.'}</p>}
      <ul className="flex flex-col gap-3 my-3">
        {abertas.map(o => {
          const papel = papelDe(o.papel), proximo = !o.negociada && sobePapel(o), rival = !o.negociada && rivalJanelaH8(card, o);
          const chance = pedido => c ? chancePedidoJanelaH8(c, card, o, pedido) : null;
          const rotulo = (texto, pedido) => { const p = chance(pedido); return p == null ? texto : `${texto} · ${p}%`; };
          const garantido = Number.isFinite(o.salario) && Number.isInteger(o.anos) ? o.salario * o.anos + (o.luvas || 0) : null;
          return (
            <li key={o.clube} className="rounded-lg border border-white/10 p-3">
              <div className="flex items-center gap-2">
                <ClubDot club={clubeDe(o.clube)} size={signature?48:28}/>
                <div className="min-w-0">
                  {signature && <span className="jh-prazo">{o.modo==='imediata'?'Mudança imediata':'Mudança no fim do ano'}</span>}
                  <strong className="block">{o.clube}</strong>
                  <small className="opacity-80">{o.ligaNome}{o.status ? ` · nível no elenco: ${o.status}` : ''}</small>
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-[13px] mt-2">
                <dt className="opacity-75">Transferência</dt><dd>{o.preContrato && o.modo !== 'imediata' ? 'Livre no fim do contrato' : o.valor ? formatarValor(o.valor) : 'Sem custo'}</dd>
                <dt className="opacity-75">Salário anual</dt><dd>{formatarValor(o.salario)}</dd>
                <dt className="opacity-75">Contrato</dt><dd>{o.anos} {signature ? (o.anos===1?'temporada':'temporadas') : 'temporada(s)'}</dd>
                <dt className="opacity-75">Luvas</dt><dd>{o.luvas ? formatarValor(o.luvas) : '—'}</dd>
                {papel && <><dt className="opacity-75">Papel prometido</dt><dd>{papel.label} <span className="opacity-75">(≈{Math.round(papel.share * 100)}% dos jogos)</span></dd></>}
                {o.multa > 0 && <><dt className="opacity-75">Multa rescisória</dt><dd>{formatarValor(o.multa)}</dd></>}
                {o.cobriu && <><dt className="opacity-75">Concorrência</dt><dd>Igualou a proposta do {o.cobriu}</dd></>}
                {garantido != null && <><dt className="opacity-75 jh-total">Valor garantido</dt><dd>{formatarValor(garantido)}</dd></>}
              </dl>
              <p className="text-[12px] mt-2 opacity-85">{MODO[o.modo]}</p>
              <div className="jh-acoes flex flex-wrap gap-2 mt-3">
                <button type="button" className="rp-btn rp-prim display text-sm px-4" disabled={ocupado} onClick={() => onDecidir({acao: 'aceitar', clube: o.clube})}>
                  {o.modo === 'imediata' ? 'Aceitar e mudar agora' : 'Assinar acordo'}
                </button>
                {o.preContrato && <button type="button" className="rp-btn rp-ouro display text-sm px-4" disabled={ocupado} onClick={() => onDecidir({acao: 'preContrato', clube: o.clube})}>Pré-contrato (livre no fim do ano)</button>}
                {!o.negociada && <button type="button" className="rp-btn rp-sec !min-h-[44px] px-3 text-[13px]" disabled={ocupado} onClick={() => onNegociar(o.clube, 'salario')}>{rotulo('Pedir salário maior', 'salario')}</button>}
                {proximo && <button type="button" className="rp-btn rp-sec !min-h-[44px] px-3 text-[13px]" disabled={ocupado} onClick={() => onNegociar(o.clube, 'papel')}>{rotulo(`Pedir papel de ${proximo.label.toLowerCase()}`, 'papel')}</button>}
                {!o.negociada && o.multa > 0 && <button type="button" className="rp-btn rp-sec !min-h-[44px] px-3 text-[13px]" disabled={ocupado} onClick={() => onNegociar(o.clube, 'multa')}>{rotulo('Pedir multa menor', 'multa')}</button>}
                {rival && <button type="button" className="rp-btn rp-sec !min-h-[44px] px-3 text-[13px]" disabled={ocupado} onClick={() => onNegociar(o.clube, 'cobrir')}>{rotulo(`Pedir para cobrir o ${rival.clube}`, 'cobrir')}</button>}
              </div>
              {!o.negociada && <p className="text-[12px] mt-2 opacity-75">Você tem um pedido por proposta; a porcentagem é a chance com o seu empresário. Se o clube não aceitar, retira a oferta.</p>}
              {o.negociada && <p className="text-[12px] mt-2 opacity-80">{{papel: 'O clube aceitou o papel pedido', multa: 'O clube aceitou baixar a multa', cobrir: 'O clube cobriu a proposta rival'}[o.negociada] || 'Condições já renegociadas'}: esta é a proposta final.</p>}
            </li>
          );
        })}
      </ul>
      {retiradas.length > 0 && <p className="text-[12px] opacity-80">Proposta retirada depois da negociação: {retiradas.map(o => o.clube).join(', ')}.</p>}
      <button type="button" className="rp-btn rp-sec w-full mt-2" disabled={ocupado} onClick={() => onDecidir({acao: 'recusar'})}>
        {abertas.length ? `Recusar e seguir no ${card.clube}` : 'Seguir a temporada'}
      </button>
    </section>
  );
}
