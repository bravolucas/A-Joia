import React, { useState } from "react";
import { tocar, somLigado, alternarSom } from "./som.js";

export const ESTILO_BASE = `
.rp-pen-cena { position:relative; overflow:hidden; border-radius:14px; transform-origin:center 55%; }
.rp-pen-acao { animation: rpPenImpacto 700ms cubic-bezier(.2,.7,.2,1) both; }
.rp-pen-flash { animation: rpPenFlash 850ms ease-out both; }
@keyframes rpPenImpacto { 0% { transform:scale(1); } 28% { transform:scale(1.025); } 100% { transform:scale(1); } }
@keyframes rpPenFlash { 0% { opacity:0; } 28% { opacity:1; } 100% { opacity:0; } }
@media (prefers-reduced-motion:reduce) { .rp-pen-acao, .rp-pen-flash { animation:none; } }


.rp{min-height:100vh;background:#071321;color:#E1E6E3;font-family:'Inter',ui-sans-serif,system-ui,sans-serif;}
.rp .display{font-family:'Oswald',sans-serif;}
.rp .font-stat{font-family:'bebas-neue','Oswald',sans-serif;letter-spacing:.02em;font-synthesis:none;}
.font-sport{font-family:'Inter',sans-serif;}
.rp-painel{background:rgba(16,35,55,0.72);border:1px solid rgba(255,255,255,0.08);border-radius:18px;box-shadow:0 8px 30px rgba(0,0,0,0.35);}
.rp-btn{transition:transform .2s ease,box-shadow .2s ease,background .2s ease;border-radius:14px;font-weight:700;min-height:52px;}
.rp-btn:hover{transform:translateY(-1px);} .rp-btn:active{transform:scale(.98);}
.rp-btn:disabled{opacity:.4;transform:none;cursor:not-allowed;}
.rp-prim{background:#9BDEFF;color:#082036;} .rp-prim:hover{background:#BCEAFF;box-shadow:0 0 18px rgba(155,222,255,.45);}
.rp-ouro{background:linear-gradient(90deg,#D8B44A,#F5D77A);color:#1A1405;} .rp-ouro:hover{box-shadow:0 0 22px rgba(216,180,74,.5);}
.rp-sec{background:rgba(16,35,55,.8);border:1px solid #30475D;color:#F2F5F3;} .rp-sec:hover{border-color:#9BDEFF;}
.rp-opcao{background:rgba(16,35,55,.8);border:1px solid #30475D;border-radius:16px;text-align:left;transition:all .2s ease;}
.rp-opcao:hover{border-color:#9BDEFF;background:rgba(155,222,255,.08);transform:translateY(-1px);}
.rp-opcao.sel{border-color:#9BDEFF;background:rgba(155,222,255,.14);box-shadow:0 0 0 1px #9BDEFF inset;}
.rp-chip{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:3px 8px;border-radius:999px;}
.rp-entra{animation:rpEntra .35s ease-out both;}
.rp-sobe{animation:rpSobe .6s cubic-bezier(.2,.8,.2,1) both;}
@keyframes rpEntra{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes rpSobe{from{opacity:0;transform:translateY(40px) scale(.85)}to{opacity:1;transform:none}}
@keyframes rpBrilho{0%,100%{box-shadow:0 0 18px rgba(216,180,74,.25)}50%{box-shadow:0 0 42px rgba(216,180,74,.6)}}
@keyframes rpRaios{from{transform:translate(-50%,-50%) rotate(0deg)}to{transform:translate(-50%,-50%) rotate(360deg)}}
@keyframes rpPulso{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
.rp-carta{animation:rpBrilho 3s ease-in-out infinite;}
.rp-goleiro{transition:transform .45s cubic-bezier(.2,.8,.2,1);}
.rp-bracos{transition:opacity .2s ease;}
@keyframes rpRede{0%{transform:scale(.3);opacity:0}35%{transform:scale(1.15);opacity:1}100%{transform:scale(1);opacity:.85}}
.rp-rede{animation:rpRede .6s .45s both;transform-box:fill-box;transform-origin:center;}
@keyframes rpFaisca{0%{transform:scale(.2);opacity:1}100%{transform:scale(1.6);opacity:0}}
.rp-faisca{animation:rpFaisca .5s .4s both;transform-box:fill-box;transform-origin:center;}
.rp-bola{transition:transform .5s cubic-bezier(.2,.8,.2,1);}
.glass{background:rgba(16,35,55,0.92);border:1px solid rgba(255,255,255,0.08);box-shadow:0 8px 30px rgba(0,0,0,0.35);}
.hud-btn{transition:all .3s ease;width:100%;} .btn-gold{background:linear-gradient(90deg,#D8B44A,#F5D77A);color:#1A1405;}
@keyframes confettiFall{0%{transform:translateY(-20px) rotate(0deg);opacity:1}100%{transform:translateY(420px) rotate(360deg);opacity:0}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes popIn{0%{opacity:0;transform:scale(0.95) translateY(8px)}100%{opacity:1;transform:scale(1) translateY(0)}}
@keyframes floatY{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes jerseyRise{0%{opacity:0;transform:translateY(60px) scale(0.7);filter:brightness(0.5)}70%{filter:brightness(1.3)}100%{opacity:1;transform:translateY(0) scale(1);filter:brightness(1)}}
@keyframes spotlightPulse{0%,100%{opacity:0.35;transform:scale(0.9)}50%{opacity:0.7;transform:scale(1.15)}}
@keyframes cameraFlashRandom{0%,100%{opacity:0}10%{opacity:1}20%{opacity:0}}
@keyframes ceremonyGlow{0%,100%{box-shadow:0 0 10px rgba(216,180,74,0.35)}50%{box-shadow:0 0 22px rgba(216,180,74,0.75)}}
@keyframes flipOut{from{transform:scaleX(1)}to{transform:scaleX(0)}}
@keyframes flipIn{from{transform:scaleX(0)}to{transform:scaleX(1)}}
/* visual neutro estilo Copero: Inter, cinza-grafite, pílulas */
.cp{font-family:'Inter',system-ui,sans-serif;font-feature-settings:'tnum' 1;letter-spacing:-0.01em;}
.cp-card{background:#161618;border:1px solid #2A2A2E;border-radius:20px;}
.cp-pill{border-radius:999px;font-weight:700;min-height:52px;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 22px;transition:transform .15s ease,background .15s ease;font-family:'Inter',system-ui,sans-serif;}
.cp-pill:active{transform:scale(.98);}
.cp-branca{background:#FFFFFF;color:#0B0B0C;} .cp-branca:hover{background:#E9E9EB;}
.cp-contorno{background:transparent;color:#F4F4F5;border:1px solid #3F3F46;} .cp-contorno:hover{border-color:#71717A;}
.cp-seg{display:flex;gap:6px;background:#161618;border:1px solid #2A2A2E;border-radius:999px;padding:4px;}
.cp-seg button{flex:1;border-radius:999px;min-height:40px;font-weight:700;font-size:15px;color:#A1A1AA;transition:all .15s ease;}
.cp-seg button[aria-pressed=true]{background:#F4F4F5;color:#0B0B0C;}
.cp-ovr{background:linear-gradient(160deg,#FB923C,#EA580C);color:#fff;}
@keyframes cpFundo{0%{opacity:0}12%{opacity:1}72%{opacity:1}100%{opacity:0}}
.cp-fundo{position:fixed;inset:0;background:rgba(5,5,6,.6);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);z-index:58;}
.cp-fundo-voo{animation:cpFundo 2.2s ease both;pointer-events:none;}
@keyframes cpToast{0%{opacity:0;transform:translate(-50%,-14px)}10%{opacity:1;transform:translate(-50%,0)}88%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-10px)}}
.cp-toast{position:fixed;left:50%;top:96px;width:min(92vw,520px);z-index:57;animation:cpToast 3.4s ease both;}
@keyframes cpSurge{from{opacity:0;transform:translateY(16px) scale(.96)}to{opacity:1;transform:none}}
.cp-surge{animation:cpSurge .35s cubic-bezier(.2,.8,.2,1) both;}
/* painel de carreira (estilo Copero) */
@keyframes rpDelta{0%{opacity:0;transform:translate(-50%,6px) scale(.7)}20%{opacity:1;transform:translate(-50%,-6px) scale(1.15)}80%{opacity:1;transform:translate(-50%,-22px) scale(1)}100%{opacity:0;transform:translate(-50%,-34px) scale(.9)}}
.rp-delta{position:absolute;left:50%;top:-6px;animation:rpDelta 1.6s ease-out both;pointer-events:none;}
@keyframes rpOvrBrilho{0%{box-shadow:0 0 0 0 var(--brilho)}30%{box-shadow:0 0 0 6px var(--brilho),0 0 30px var(--brilho)}100%{box-shadow:0 0 0 0 transparent}}
.rp-ovr-brilho{animation:rpOvrBrilho 1.4s ease-out;}
@keyframes rpLinhaNova{from{background:rgba(216,180,74,.22)}to{background:transparent}}
.rp-linha-nova{animation:rpLinhaNova 2.2s ease-out;}
/* taça voando até o contador */
@keyframes rpTacaVoa{0%{opacity:0;transform:translate(-50%,-50%) scale(.3)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.1)}24%{transform:translate(-50%,-50%) scale(1)}70%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:.4;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(.14)}}
.rp-taca-voa{position:fixed;left:50%;top:46%;animation:rpTacaVoa 2.2s cubic-bezier(.5,0,.3,1) both;z-index:60;pointer-events:none;}
@keyframes rpLegenda{0%,10%{opacity:0;transform:translateY(8px)}20%,66%{opacity:1;transform:none}80%,100%{opacity:0}}
.rp-legenda{animation:rpLegenda 2.2s ease both;}
@keyframes rpContador{0%,100%{transform:scale(1)}40%{transform:scale(1.35)}}
.rp-contador{animation:rpContador .5s ease-out;}
@keyframes rpFogo{0%{transform:translate(-50%,-50%) scale(.3);opacity:1}100%{transform:translate(calc(-50% + var(--fx)),calc(-50% + var(--fy))) scale(1);opacity:0}}
.rp-fogo{position:absolute;left:50%;top:50%;width:6px;height:6px;border-radius:99px;animation:rpFogo .9s ease-out both;}
@keyframes rpBarra{from{width:0}to{width:100%}}
.rp-barra{animation:rpBarra var(--dur) linear both;}
@keyframes rpSelo{0%{opacity:0;transform:translate(-50%,10px) scale(.8)}15%{opacity:1;transform:translate(-50%,0) scale(1.08)}80%{opacity:1;transform:translate(-50%,0) scale(1)}100%{opacity:0;transform:translate(-50%,-10px)}}
.rp-selo{position:fixed;left:50%;top:120px;animation:rpSelo 2.4s ease-out both;z-index:55;pointer-events:none;}
/* cartas da pré-temporada viradas e reveladas */
.rp-flip{perspective:900px;}
.rp-flip-in{transform-style:preserve-3d;transition:transform .7s cubic-bezier(.2,.8,.2,1);position:relative;}
.rp-flip-in.virada{transform:rotateY(180deg);}
/* apresentação no clube grande */
@keyframes apSobe{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
@keyframes apCamisa{0%{opacity:0;transform:translateY(36px) scale(.75) rotate(-8deg)}70%{opacity:1;transform:translateY(-6px) scale(1.04) rotate(1deg)}100%{opacity:1;transform:none}}
@keyframes apTexto{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes apFlash{0%,100%{opacity:0}6%{opacity:.95}14%{opacity:0}}
.ap-sobe{animation:apSobe .7s cubic-bezier(.2,.8,.2,1) both;}
.ap-camisa{animation:apCamisa .9s cubic-bezier(.2,.8,.2,1) both;transform-box:fill-box;transform-origin:50% 100%;}
.ap-texto{animation:apTexto .5s ease-out both;}
@keyframes apHolofote{0%,100%{opacity:.55}50%{opacity:.9}}
.ap-holofote{background:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,0) 70%);clip-path:polygon(42% 0,58% 0,100% 100%,0 100%);mix-blend-mode:screen;animation:apHolofote 3.2s ease-in-out infinite;pointer-events:none;}
@keyframes apBrilho{0%{transform:translateX(-120%)}60%,100%{transform:translateX(120%)}}
.ap-brilho{background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.14) 50%,transparent 65%);animation:apBrilho 4.5s ease-in-out 1s infinite;pointer-events:none;}
.ap-flash{position:absolute;width:70px;height:70px;border-radius:999px;background:radial-gradient(circle,#fff 0%,rgba(255,255,255,.5) 30%,transparent 70%);animation:apFlash 2.6s ease-out infinite;pointer-events:none;}
.rp-face{backface-visibility:hidden;-webkit-backface-visibility:hidden;}
.rp-verso{position:absolute;inset:0;transform:rotateY(180deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;}
/* pop-ups de tela cheia (fim de temporada, resultado, desafio) */
@keyframes cpPop{0%{opacity:0;transform:scale(.6)}60%{opacity:1;transform:scale(1.12)}100%{transform:scale(1)}}
.cp-pop{animation:cpPop .5s cubic-bezier(.2,.8,.2,1) both;}
@keyframes cpBrilhoRes{0%,100%{filter:drop-shadow(0 0 0 transparent)}50%{filter:drop-shadow(0 0 22px var(--brilho))}}
.cp-brilho-res{animation:cpBrilhoRes 1.6s ease-in-out 2;}
/* galeria do fim de carreira (estilo Copero no computador) */
.cp-galeria{display:grid;gap:10px;grid-template-columns:repeat(2,minmax(0,1fr));}
@media(min-width:640px){.cp-galeria{grid-template-columns:repeat(3,minmax(0,1fr));}}
@media(min-width:1024px){.cp-galeria{grid-template-columns:repeat(var(--cols),minmax(0,1fr));}}
.cp-topo-fim{display:grid;gap:10px;grid-template-columns:minmax(0,1fr);}
@media(min-width:900px){.cp-topo-fim{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr) minmax(0,1fr);}}
`;

export function BotaoSom({ compacto = false }) {
  const [on, setOn] = useState(somLigado());
  const trocar = () => { const n = alternarSom(); setOn(n); if (n) tocar("confirma", 0.4); };
  if (compacto) return <button onClick={trocar} className="w-10 h-10 rounded-full flex items-center justify-center bg-white/5 border border-white/10 text-[18px]" aria-label={on ? "Desligar sons" : "Ligar sons"} aria-pressed={on}>{on ? "🔊" : "🔇"}</button>;
  return <button onClick={trocar} className="rp-btn rp-sec text-[15px]" aria-pressed={on}>{on ? "🔊 Sons ligados" : "🔇 Sons desligados"}</button>;
}
