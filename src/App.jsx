import {CartaoLuz, LuzEstadio, RevelacaoTela, TextoRevelado} from './comum/efeitos/Movimento.jsx';
import "./comum/LayoutDesktop.css";
import Icone from "./comum/Icone.jsx";
import React, { Suspense, lazy, useState, useEffect, useMemo } from "react";
import { ARTE } from "./comum/arte.js";
// o Modo Carreira é grande: só baixa quando a pessoa entra nele
const DesafiosHistoricos = lazy(() => import("./desafios/DesafiosHistoricos.jsx"));
const Museu = lazy(() => import("./museu/Museu.jsx"));
const AJoiaGame = lazy(() => import("./completo/AJoiaGame.jsx"));
const ModoRapido = lazy(() => import("./jogador/ModoRapido.jsx"));
import { ESTILO_BASE, BotaoSom } from "./comum/EstiloRapido.jsx";
import { sincronizarMuseuDosSaves } from "./museu/museu.js";
import { Gema } from "./comum/components.jsx";
import { carregarRapido, RITMOS, ritmoDe } from "./jogador/rapido.js";

/* Porta de entrada com a cara da A JOIA: a gema, azul de diamante, e o ritmo em cartões.
   Os dois modos não compartilham estado nem save. */
export default function App() {
  const [modo, setModo] = useState(null);
  const [ritmo, setRitmo] = useState("normal");
  const [nova, setNova] = useState(false);
  // Releia a carreira ao retornar ao menu, não a cada troca de ritmo.
  const salvo = useMemo(() => modo === null ? carregarRapido() : null, [modo]);
  useEffect(() => { if (!modo) sincronizarMuseuDosSaves(); }, [modo]);
  if (modo === "desafios") return <Suspense fallback={<div>Carregando desafios…</div>}><DesafiosHistoricos onVoltar={() => setModo(null)} /></Suspense>;
  if (modo === "museu") return <Suspense fallback={<div style={{ minHeight: '100vh', background: '#0b100e', color: '#c8d4cd', padding: 32 }}>Abrindo seu museu…</div>}><Museu onVoltar={() => setModo(null)} /></Suspense>;

  if (modo === "carreira") {
    return (
      <Suspense fallback={<div className="rp flex items-center justify-center min-h-screen"><style>{ESTILO_BASE}</style><div className="flex flex-col items-center gap-4 text-[#9EB5C9]"><Gema size={72} /><span>Carregando o Modo Carreira…</span></div></div>}>
        <AJoiaGame />
      </Suspense>
    );
  }
  if (modo === "rapido") return <Suspense fallback={<div className="rp flex items-center justify-center min-h-screen" role="status"><style>{ESTILO_BASE}</style><div className="flex flex-col items-center gap-4 text-[#9EB5C9]"><Gema size={72} /><span>Carregando sua carreira…</span></div></div>}><ModoRapido onSair={() => { setModo(null); setNova(false); }} ritmoInicial={ritmo} nova={nova} /></Suspense>;

  const emAndamento = salvo && salvo.etapa !== "criacao" && salvo.etapa !== "fim";
  const comecar = (zero) => { setNova(zero); setModo("rapido"); };

  const cadencia = { intenso: 1, normal: 2, expresso: 3 };
  return (
    <div className="rp rp-inicio min-h-screen">
      <style>{ESTILO_BASE}</style>
      <RevelacaoTela as="main" identidade="inicio" className="inicio-main max-w-md mx-auto px-4 pt-6 pb-10 flex flex-col gap-5">
        <div className="flex justify-end -mb-3"><BotaoSom compacto /></div>
        {/* marca: a gema no centro, a foto ao fundo */}
        <section className="inicio-hero relative rounded-[28px] overflow-hidden border border-[#D8B44A]/25 " aria-label="A JOIA">
          <div className="absolute inset-0" style={{ background: `url(${ARTE.porDoSol}) center 55%/cover` }} aria-hidden="true" />
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(7,19,33,.35), rgba(7,19,33,.82) 60%, #071321), radial-gradient(60% 45% at 50% 38%, rgba(155,222,255,.22), transparent 70%)" }} aria-hidden="true" />
          <LuzEstadio />
          <div className="relative flex flex-col items-center text-center px-5 pt-8 pb-6">
            <span className="inicio-insignia">Futebol · Sua carreira, seu legado</span>
            <div className="relative">
              <div className="absolute left-1/2 top-1/2 w-[190px] h-[190px] rounded-full pointer-events-none" aria-hidden="true"
                style={{ background: "repeating-conic-gradient(from 0deg, rgba(188,234,255,.12) 0deg 6deg, transparent 6deg 24deg)", animation: "rpRaios 28s linear infinite", maskImage: "radial-gradient(circle, #000 30%, transparent 70%)", WebkitMaskImage: "radial-gradient(circle, #000 30%, transparent 70%)" }} />
              <Gema size={92} className="relative inicio-gema" />
            </div>
            <h1 className="display inicio-marca leading-none mt-4"><TextoRevelado texto="A JOIA" /></h1>
            <p className="text-[17px] font-semibold text-[#F2F5F3] mt-3 leading-snug">Da peneira à Bola de Ouro.</p>
            <p className="text-[15px] text-[#C9D9E8] leading-snug">Cada escolha lapida a sua carreira.</p>
            <p className="text-[11px] text-[#9EB5C9] mt-2">Revisão <span data-testid="ajoia-revisao">{import.meta.env.VITE_AJOIA_REVISAO || "local"}</span> · Azul diamante · História viva</p>
            <button className="text-[11px] text-[#B3CADB] underline underline-offset-4 mt-1" onClick={()=>window.atualizarAJoia?.()}>Atualizar jogo · manter saves</button>
          </div>
        </section>

        {/* ritmo: três cartões com a linha da carreira (◆ dourado = ano de decisão) */}
        <section className="inicio-ritmo" aria-label="Ritmo da carreira">
          <div className="flex items-baseline justify-between px-1 mb-2">
            <h2 id="inicio-ritmo-titulo" className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#9EB5C9]">Escolha o seu ritmo</h2>
            <span className="text-[12px] text-[#9EB5C9]"><span className="text-[#EBC557]">◆</span> ano de decisão</span>
          </div>
          <div className="flex flex-col gap-2" role="radiogroup" aria-labelledby="inicio-ritmo-titulo" onKeyDown={e=>{
              const radios=Array.from(e.currentTarget.querySelectorAll('[role="radio"]'));
              const indice=RITMOS.findIndex(r=>r.id===ritmo);
              const proximo=e.key==='Home'?0:e.key==='End'?RITMOS.length-1:
                ['ArrowRight','ArrowDown'].includes(e.key)?(indice+1)%RITMOS.length:
                ['ArrowLeft','ArrowUp'].includes(e.key)?(indice+RITMOS.length-1)%RITMOS.length:-1;
              if(proximo<0)return;
              e.preventDefault();setRitmo(RITMOS[proximo].id);radios[proximo]?.focus();
            }}>
            {RITMOS.map((r) => {
              const sel = ritmo === r.id;
              return (
                <CartaoLuz as="button" key={r.id} role="radio" aria-checked={sel} tabIndex={sel?0:-1} onClick={() => setRitmo(r.id)}
                  className={`rp-opcao px-3.5 py-3 flex items-center gap-3 ${sel ? "sel" : ""}`}>
                  <span className="w-11 h-11 rounded-xl flex items-center justify-center text-[22px] shrink-0 border" style={{ background: sel ? "rgba(155,222,255,.18)" : "rgba(255,255,255,.04)", borderColor: sel ? "#9BDEFF" : "rgba(255,255,255,.08)" }}><Icone e={r.icone} size={24} cor={sel ? "#9BDEFF" : "#C9D9E8"} /></span>
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[18px] font-bold text-[#F2F5F3]">{r.nome}</span>
                      <span className="flex gap-[3px] shrink-0" aria-hidden="true">
                        {Array.from({ length: 9 }, (_, k) => <span key={k} className="text-[11px] leading-none" style={{ color: k % cadencia[r.id] === 0 ? "#EBC557" : "rgba(255,255,255,.18)" }}>◆</span>)}
                      </span>
                    </span>
                    <span className="block text-[14px] text-[#9EB5C9] leading-snug">{r.desc}</span>
                  </span>
                </CartaoLuz>
              );
            })}
          </div>
        </section>

        <div className="flex flex-col gap-2">
          {salvo?.etapa === "fim" && <button onClick={() => comecar(false)} className="rp-btn rp-prim text-[17px]">Rever legado · {salvo.c.nome}</button>}
          {emAndamento ? (
            <>
              <button onClick={() => comecar(false)} className="rp-btn rp-prim text-[17px] flex items-center justify-center gap-2"><Gema size={20} /> Continuar · {salvo.c.nome}, {salvo.c.idade} anos</button>
              <button onClick={() => comecar(true)} className="rp-btn rp-sec text-[16px]">Nova carreira ({ritmoDe(ritmo).nome})</button>
            </>
          ) : (
            <button onClick={() => comecar(true)} className="rp-btn rp-ouro display text-[14px] tracking-wide flex items-center justify-center gap-2"><Gema size={22} /> Começar carreira</button>
          )}
        </div>

        <button onClick={() => setModo("desafios")} className="rp-painel inicio-destino">
          <span className="inicio-destino-icone"><Icone e="🏆" size={24} cor="#9BDEFF"/></span>
          <span className="inicio-destino-texto"><strong>Desafios históricos</strong><small>Missões de uma temporada inspiradas em campanhas marcantes</small></span>
          <span className="inicio-destino-seta" aria-hidden="true">›</span>
        </button>

        <button onClick={() => setModo("museu")} className="rp-painel inicio-destino">
          <span className="inicio-destino-icone" aria-hidden="true"><Icone e="🏛️" size={24} cor="#9BDEFF"/></span>
          <span className="inicio-destino-texto"><strong>Meu museu</strong><small>Entre nas salas e reviva sua carreira</small></span>
          <span className="inicio-destino-seta" aria-hidden="true">›</span>
        </button>

        <button onClick={() => setModo("carreira")} className="rp-painel inicio-destino">
          <span className="w-11 h-11 rounded-xl shrink-0 border border-white/10" style={{ background: `url(${ARTE.estadioNoite}) center/cover` }} aria-hidden="true" />
          <span className="inicio-destino-texto">
            <strong>Modo Carreira completo</strong>
            <small>Jogo a jogo, com treinos, partidas e mercado</small>
          </span>
          <span className="inicio-destino-seta" aria-hidden="true">›</span>
        </button>

        <p className="text-[12px] leading-snug text-center text-[#879EB4] mt-1">Nomes de clubes, competições e jogadores reais aparecem só para identificação dentro da simulação. A JOIA não é afiliado, patrocinado nem endossado por eles. Ícones: game-icons.net (CC BY 3.0) · bandeiras: flag-icons (MIT).</p>
      </RevelacaoTela>
    </div>
  );
}
