import React, {Suspense, lazy, useEffect, useMemo, useRef, useState} from 'react';
import {BotaoSom} from './comum/EstiloRapido.jsx';
import {aplicarDiamondPreview} from './comum/diamond/visualDiamond.js';
import {Gema} from './comum/Gema.jsx';
import Icone from './comum/IconeMenu.jsx';
import {consultarPersistente,resumoPersistente,prepararSlotPersistente,descarregarCarreiraPersistente,diagnosticarRecuperacao,snapshotRecuperacaoSobDemanda} from './simulacao/armazenamentoMundo.js';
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
function sincronizarMuseuMenu(chaves=chavesMuseu){
  try{
    if(!chaves.some(chave=>localStorage.getItem(chave)))return Promise.resolve(true);
  }catch{return Promise.resolve(false);}
  return import('./museu/museu.js').then(m=>m.sincronizarMuseuDosSaves(undefined,chaves)).catch(()=>false);
}
function resumoSave(chave,seletivo=false) {
  try {
    if(seletivo){const r=resumoPersistente(chave);return r?{...r,nome:r.nome||'Carreira salva'}:null;}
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

function AcessoModo({titulo, descricao, icone, salvo, onAbrir, modo}) {
  return <article className="menu-modo" data-modo={modo}>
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

export default function App({aberturaSeletiva=false}={}) {
  const [entrada, setEntrada] = useState(null);
  const [backupSolicitado,setBackupSolicitado] = useState(false);
  const [aviso,setAviso]=useState(''),[abrindo,setAbrindo]=useState(false);
  const sincronizacao=useRef(null),navegando=useRef(false),slotsAbertos=useRef([]);
  const salvos = useMemo(() => entrada ? null : Object.fromEntries(
    Object.entries(CHAVES).map(([modo, chave]) => [modo, resumoSave(chave,aberturaSeletiva)]),
  ), [entrada,aberturaSeletiva]);
  useEffect(() => {
    if (!entrada&&!aberturaSeletiva) sincronizacao.current??=sincronizarMuseuMenu();
    else sincronizacao.current=null;
    window.scrollTo(0, 0);
  }, [entrada,aberturaSeletiva]);

  const sair = async () => {
    if(aberturaSeletiva){
      try{await sincronizarMuseuMenu(slotsAbertos.current);for(const chave of slotsAbertos.current)await descarregarCarreiraPersistente(chave);}
      catch(e){setAviso('Não foi possível liberar a memória da carreira. '+e.message);}
      slotsAbertos.current=[];
    }
    aplicarDiamondPreview(document.documentElement,location.search);
    navegando.current=false;setEntrada(null);
  };
  const abrir = async (modo, nova = false) => {
    if(navegando.current)return;
    if (nova && salvos?.[modo] && !window.confirm('Criar uma nova carreira? O save deste modo será substituído ao concluir a criação.')) return;
    navegando.current=true;
    setAviso('');setAbrindo(true);
    try{
      if(aberturaSeletiva){
        const chaves=CHAVES[modo]?[CHAVES[modo]]:modo==='museu'?[]:modo==='carreira'?[]:modo==='hallExpress'?[SAVE_EXPRESS_ANUAL]:modo==='desafios'?['ajoia_desafios_v1']:[];
        // Órfão não pode ser tratado como slot vazio de uma carreira nova.
        if(CHAVES[modo]&&diagnosticarRecuperacao().some(r=>r.chave===CHAVES[modo]&&localStorage.getItem(r.chave)===null))
          throw Error('Existe uma cópia sem marcador neste modo. Abra a recuperação para exportá-la antes de iniciar outra carreira.');
        slotsAbertos.current=chaves;
        for(const chave of chaves)if(localStorage.getItem(chave))await prepararSlotPersistente(chave);
        await sincronizarMuseuMenu(chaves);
      }else await (sincronizacao.current??=sincronizarMuseuMenu());
      // Antes de montar o modo (inclusive portais); não altera a abertura nem os saves.
      aplicarDiamondPreview(document.documentElement,location.search,modo);
      setEntrada({modo,nova});
    }catch(e){
      for(const chave of slotsAbertos.current){try{await descarregarCarreiraPersistente(chave);}catch{}}
      slotsAbertos.current=[];navegando.current=false;setAviso('Não foi possível abrir a carreira. Seus saves foram preservados. '+e.message);
    }finally{setAbrindo(false);}
  };

  // Exportação explícita: não restaura o marcador nem inicia a carreira.
  const exportarOrfao=async(chave)=>{
    if(navegando.current)return;
    navegando.current=true;setAbrindo(true);setAviso('');
    try{
      const snapshot=await snapshotRecuperacaoSobDemanda(chave,'indexeddb');
      const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot)],{type:'application/json'}));
      const a=document.createElement('a');a.href=url;a.download=chave+'-indexeddb-recuperacao.json';document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      setAviso('Exportação solicitada. A carreira original permanece preservada.');
    }catch(e){setAviso('Não foi possível exportar a carreira. '+e.message);}
    finally{try{await descarregarCarreiraPersistente(chave);}catch{}navegando.current=false;setAbrindo(false);}
  };

  if (entrada) {
    const {modo, nova} = entrada;
    return <Suspense fallback={<div className="menu-carregando" role="status"><Gema size={48} />Carregando…</div>}>
      {modo === 'desafios' && <DesafiosHistoricos onVoltar={sair} />}
      {modo === 'museu' && <Museu onVoltar={sair} aberturaSeletiva={aberturaSeletiva} />}
      {modo === 'hallExpress' && <HallExpress onVoltar={sair} />}
      {modo === 'carreira' && <AJoiaGame onSair={sair} aberturaSeletiva={aberturaSeletiva} />}
      {modo === 'express' && <ModoExpressAnual onSair={sair} nova={nova} />}
      {modo === 'expressLegado' && <ModoExpress onSair={sair} nova={false} />}
      {(modo === 'historia' || modo === 'treinador') && <ModoRapido onSair={sair} ritmoInicial="intenso" nova={nova} treinadorDireto={modo === 'treinador'} />}
    </Suspense>;
  }

  const historia = salvos.historia;
  const orfaos=aberturaSeletiva?diagnosticarRecuperacao().filter(r=>['pendente','orfao'].includes(r.status)&&localStorage.getItem(r.chave)===null):[];
  return <div className="menu-carreiras">
    <img src={tunel} className="menu-foto" alt="" fetchPriority="high" />
    <div className="menu-luz" aria-hidden="true" />
    <header className="menu-cabecalho">
      <div className="menu-marca"><Gema size={34} /><span>A JOIA</span></div>
      <nav aria-label="Acervo do jogo">
        <button onClick={() => abrir('desafios')}>Desafios históricos</button>
        <button onClick={() => abrir('museu')} data-dx-area="museu">Meu museu</button>
        <button onClick={() => abrir('hallExpress')}>Hall da Fama</button>
        <BotaoSom compacto />
      </nav>
    </header>
    <main className="menu-conteudo">
      {abrindo&&<p role="status">Carregando carreira selecionada…</p>}
      {aviso&&<p role="alert">{aviso} <button onClick={()=>{const u=new URL(location.href);u.searchParams.delete("aberturaSeletiva");location.href=u.href;}}>Abrir recuperação no modo convencional</button></p>}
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
          <AcessoModo modo="express" titulo="Modo Express" descricao="Jogador ou treinador, uma decisão por temporada." icone="⚡" salvo={salvos.express} onAbrir={nova => abrir('express', nova)} />

          <AcessoModo modo="treinador" titulo="Modo Treinador" descricao="Treinador História · gestão e carreira independente." icone="📋" salvo={salvos.treinador} onAbrir={nova => abrir('treinador', nova)} />
        </div>
      </section>
    </main>
    <footer className="menu-rodape">
      <button onClick={() => abrir('carreira')} data-dx-area="completo">Modo Carreira completo</button>
      <button onClick={() => window.atualizarAJoia?.()}>Atualizar jogo · manter saves</button>
      {orfaos.length>0&&<details className="menu-recuperacao"><summary>Exportar carreiras sem marcador</summary><p>As cópias continuam no banco. Exportar não ativa nem substitui uma carreira.</p>{orfaos.map(r=><button key={r.chave} disabled={abrindo} onClick={()=>exportarOrfao(r.chave)}>Exportar · {r.chave}</button>)}</details>}
      <details onToggle={e=>{if(e.currentTarget.open)setBackupSolicitado(true);}}><summary>Importar backup de treinador História</summary>{backupSolicitado&&<Suspense fallback={<p role="status">Carregando…</p>}><ImportarBackupHistoria/></Suspense>}</details>
      {salvos.expressLegado && <details className="menu-recuperacao"><summary>Recuperar carreira anterior</summary><p>Seu save anterior do Express está preservado. Abra somente para consultar ou continuar essa carreira no formato antigo.</p><button onClick={()=>abrir('expressLegado')}>Abrir carreira arquivada · {salvos.expressLegado.nome}</button></details>}
      <details>
        <summary>Créditos e versão</summary>
        <p>Clubes, competições e atletas reais aparecem para identificação na simulação. Ícones de game-icons.net (CC BY 3.0) e bandeiras de flag-icons (MIT). Fotos dos prêmios individuais: Tkotw12, ACFlo e CarlosVdeHabsburgo, via Wikimedia Commons (CC BY-SA 4.0 e CC0), recortadas na exibição.</p>
        <p>Revisão <span data-testid="ajoia-revisao">{import.meta.env.VITE_AJOIA_REVISAO || 'local'}</span></p>
      </details>
    </footer>
  </div>;
}
