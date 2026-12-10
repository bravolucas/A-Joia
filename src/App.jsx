import React, {Suspense, lazy, useEffect, useMemo, useRef, useState} from 'react';
import {BotaoSom} from './comum/EstiloRapido.jsx';
import {Gema} from './comum/Gema.jsx';
import Icone from './comum/Icone.jsx';
import {consultarPersistente} from './simulacao/armazenamentoMundo.js';
import {SAVE_HISTORIA, SAVE_EXPRESS, SAVE_EXPRESS_ANUAL, SAVE_TREINADOR, SAVES_DE_CARREIRA} from './simulacao/chavesCarreira.js';
import {carreiraTecnicoEncerrada} from './treinador/longevidadeTecnico.js';
import tunel from '../arte/inicio/tunel-a-joia.webp';
import './comum/LayoutDesktop.css';
import './comum/MenuCarreiras.css';

const DesafiosHistoricos = lazy(() => import('./desafios/DesafiosHistoricos.jsx'));
const Museu = lazy(() => import('./museu/Museu.jsx'));
const AJoiaGame = lazy(() => import('./completo/AJoiaGame.jsx'));
const ModoRapido = lazy(() => import('./jogador/ModoRapido.jsx'));
const ModoExpress = lazy(() => import('./jogador/ModoExpress.jsx'));

const ImportarBackupHistoria = lazy(() => import('./comum/ImportarBackupHistoria.jsx'));
const HallExpress = lazy(() => import('./jogador/express/HallExpress.jsx'));
const ModoExpressAnual = lazy(() => import('./jogador/ModoExpressAnual.jsx'));
const CHAVES = {historia: SAVE_HISTORIA, express: SAVE_EXPRESS_ANUAL, expressLegado: SAVE_EXPRESS, treinador: SAVE_TREINADOR};

// Sem carreira marcada, não há conquistas novas para recuperar no menu.
const chavesMuseu=[...SAVES_DE_CARREIRA,...['auto','1','2','3','4','5'].map(s=>`ajoia_save_${s}`)];
function sincronizarMuseuMenu(){
  try{
    if(!chavesMuseu.some(chave=>localStorage.getItem(chave)))return Promise.resolve(true);
  }catch{return Promise.resolve(false);}
  return import('./museu/museu.js').then(m=>m.sincronizarMuseuDosSaves()).catch(()=>false);
}
function resumoSave(chave) {
  try {
    const salvo = consultarPersistente(chave);
    const nome = chave===SAVE_EXPRESS_ANUAL?salvo?.perfil?.nome:salvo?.c?.nome;
    const encerrada = chave === SAVE_TREINADOR
      ? carreiraTecnicoEncerrada(salvo?.c?.tecnico, salvo?.c?.idade)
      : salvo?.etapa === 'fim';
    return nome ? {nome, encerrada} : null;
  } catch {
    return null;
  }
}

function AcessoModo({titulo, descricao, icone, salvo, onAbrir}) {
  return <article className="menu-modo">
    <button className="menu-modo-entrada" onClick={() => onAbrir(!salvo)}>
      <span className="menu-modo-icone" aria-hidden="true"><Icone e={icone} size={24} cor="#b9deff" /></span>
      <span className="menu-modo-texto">
        <strong>{titulo}</strong>
        <small>{salvo ? `${salvo.encerrada ? 'Rever legado' : 'Continuar'} · ${salvo.nome}` : descricao}</small>
      </span>
      <span className="menu-seta" aria-hidden="true">→</span>
    </button>
    {salvo && <button className="menu-nova" onClick={() => onAbrir(true)}>Nova carreira · {titulo}</button>}
  </article>;
}

export default function App() {
  const [entrada, setEntrada] = useState(null);
  const [backupSolicitado,setBackupSolicitado] = useState(false);
  const sincronizacao=useRef(null),navegando=useRef(false);
  const salvos = useMemo(() => entrada ? null : Object.fromEntries(
    Object.entries(CHAVES).map(([modo, chave]) => [modo, resumoSave(chave)]),
  ), [entrada]);
  useEffect(() => {
    if (!entrada) sincronizacao.current??=sincronizarMuseuMenu();
    else sincronizacao.current=null;
    window.scrollTo(0, 0);
  }, [entrada]);

  const sair = () => {navegando.current=false;setEntrada(null);};
  const abrir = async (modo, nova = false) => {
    if(navegando.current)return;
    if (nova && salvos?.[modo] && !window.confirm('Criar uma nova carreira? O save deste modo será substituído ao concluir a criação.')) return;
    navegando.current=true;
    // Aguarda a sincronização antes de abrir um modo que possa substituir o save.
    await (sincronizacao.current??=sincronizarMuseuMenu());
    setEntrada({modo, nova});
  };

  if (entrada) {
    const {modo, nova} = entrada;
    return <Suspense fallback={<div className="menu-carregando" role="status"><Gema size={48} />Carregando…</div>}>
      {modo === 'desafios' && <DesafiosHistoricos onVoltar={sair} />}
      {modo === 'museu' && <Museu onVoltar={sair} />}
      {modo === 'hallExpress' && <HallExpress onVoltar={sair} />}
      {modo === 'carreira' && <AJoiaGame onSair={sair} />}
      {modo === 'express' && <ModoExpressAnual onSair={sair} nova={nova} />}
      {modo === 'expressLegado' && <ModoExpress onSair={sair} nova={false} />}
      {(modo === 'historia' || modo === 'treinador') && <ModoRapido onSair={sair} ritmoInicial="intenso" nova={nova} treinadorDireto={modo === 'treinador'} />}
    </Suspense>;
  }

  const historia = salvos.historia;
  return <div className="menu-carreiras">
    <img src={tunel} className="menu-foto" alt="" fetchPriority="high" />
    <div className="menu-luz" aria-hidden="true" />
    <header className="menu-cabecalho">
      <div className="menu-marca"><Gema size={34} /><span>A JOIA</span></div>
      <nav aria-label="Acervo do jogo">
        <button onClick={() => abrir('desafios')}>Desafios históricos</button>
        <button onClick={() => abrir('museu')}>Meu museu</button>
        <button onClick={() => abrir('hallExpress')}>Hall da Fama</button>
        <BotaoSom compacto />
      </nav>
    </header>
    <main className="menu-conteudo">
      <section className="menu-historia" aria-labelledby="menu-titulo">
        <p className="menu-kicker">Carreira de jogador</p>
        <h1 id="menu-titulo">Modo <em>História</em></h1>
        <p className="menu-chamada">Da peneira à Bola de Ouro.</p>
        <p className="menu-descricao">Construa sua carreira temporada a temporada. Dispute as rodadas jogo a jogo ou decida só nos confrontos principais.</p>
        <div className="menu-acoes">
          <button className="menu-primario" onClick={() => abrir('historia', !historia)}>
            {historia ? `${historia.encerrada ? 'Rever legado' : 'Continuar'} · ${historia.nome}` : 'Começar carreira'}
            <span aria-hidden="true">→</span>
          </button>
          {historia && <button className="menu-secundario" onClick={() => abrir('historia', true)}>Nova carreira</button>}
        </div>
      </section>
      <section className="menu-outros" aria-labelledby="menu-outros-titulo">
        <h2 id="menu-outros-titulo">Outras carreiras</h2>
        <div className="menu-grade">
          <AcessoModo titulo="Modo Express" descricao="Uma decisão por temporada." icone="⚡" salvo={salvos.express} onAbrir={nova => abrir('express', nova)} />

          <AcessoModo titulo="Modo Treinador" descricao="Treinador História · gestão e carreira independente." icone="📋" salvo={salvos.treinador} onAbrir={nova => abrir('treinador', nova)} />
        </div>
      </section>
    </main>
    <footer className="menu-rodape">
      <button onClick={() => abrir('carreira')}>Modo Carreira completo</button>
      <button onClick={() => window.atualizarAJoia?.()}>Atualizar jogo · manter saves</button>
      <details onToggle={e=>{if(e.currentTarget.open)setBackupSolicitado(true);}}><summary>Importar backup de treinador História</summary>{backupSolicitado&&<Suspense fallback={<p role="status">Carregando…</p>}><ImportarBackupHistoria/></Suspense>}</details>
      {salvos.expressLegado && <details className="menu-recuperacao"><summary>Recuperar carreira anterior</summary><p>Seu save anterior do Express está preservado. Abra somente para consultar ou continuar essa carreira no formato antigo.</p><button onClick={()=>abrir('expressLegado')}>Abrir carreira arquivada · {salvos.expressLegado.nome}</button></details>}
      <details>
        <summary>Créditos e versão</summary>
        <p>Clubes, competições e atletas reais aparecem para identificação na simulação. Ícones de game-icons.net (CC BY 3.0) e bandeiras de flag-icons (MIT).</p>
        <p>Revisão <span data-testid="ajoia-revisao">{import.meta.env.VITE_AJOIA_REVISAO || 'local'}</span></p>
      </details>
    </footer>
  </div>;
}
