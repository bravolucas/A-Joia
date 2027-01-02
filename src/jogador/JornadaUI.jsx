import "./JanelasSignature.css";
import {numeroSelecaoDe} from './camisasCarreira.js';
import VestiarioSignature from './VestiarioSignature.jsx';
import TextoComLinks from '../historia/TextoComLinks.jsx';
import {descreverMemoriaRival} from './narrativasContinuas.js';
import {CLUBES} from '../dados/data.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {ASSINATURAS,celebracaoMomento,contextoReencontro} from './jornadaJogador.js';
import {memoriaTorcida,legadoNarrativo} from './jornadaJogador.js';
import {IDENTIDADES_POSICAO,posicoesCompativeis,sugestaoVeterano} from './posicoesCarreira.js';
import {upsAtivosJogador,upJogadorDe,progressoAssinatura} from './lojaJogador.js';
import {ARTE,escudoDe,bandeiraDe} from '../comum/arte.js';
import PersonagemCinematico,{imagemPoseAtleta} from '../comum/PersonagemCinematico.jsx';
import {poseTransicaoCarreira} from '../comum/posesCinematicas.js';
import {CamisaPremium} from '../comum/VisualFutebol.jsx';
import {TacaCompeticao} from '../comum/trofeus.jsx';
import {agruparConquistasTecnico} from '../treinador/conquistasTecnico.js';
import {bloquearRolagem} from '../comum/bloqueioRolagem.js';
import MercadoEmpresario from './MercadoEmpresario.jsx';
import './JornadaUI.css';
import despedidas from '../../arte/jornada/despedidas.webp';
import gestos from '../../arte/jornada/gestos.webp';
import {grupoSelecao} from './elencoSelecao.js';
import {compararMarcasCopas} from './recordesHistoricos.js';
import {FONTE_MARCAS_COPAS} from '../dados/marcasCopas.js';
import {consultarRecordesUniverso} from './recordesUniverso.js';
import {formatarValor} from './rapido.js';
import {idolatria} from './progressaoRapida.js';
import {nivelMoral,papelPrometido,papelReal,proximosPassos,satisfacaoTempoDeJogo,torcidasDoJogador} from './perfilJogador.js';

const COORD_POS={GOL:[50,92],ZAG:[50,76],LD:[86,68],LE:[14,68],VOL:[50,62],ALD:[88,50],ALE:[12,50],MC:[50,48],MD:[84,40],ME:[16,40],MEI:[50,34],PD:[82,22],PE:[18,22],SA:[50,22],CA:[50,10],ATA:[50,10]};
/** Mini-campo como na ficha do FM: posição natural e funções possíveis. */
function MiniCampo({atual,alternativas=[]}){
 return <div className="jr-minicampo" role="img" aria-label={`Posição ${atual}${alternativas.length?`; também pode atuar como ${alternativas.join(', ')}`:''}`}>
  <svg viewBox="0 0 60 84" aria-hidden="true"><rect x="1" y="1" width="58" height="82" rx="3"/><line x1="1" y1="42" x2="59" y2="42"/><circle cx="30" cy="42" r="7"/><rect x="16" y="1" width="28" height="11"/><rect x="16" y="72" width="28" height="11"/></svg>
  {Object.entries(COORD_POS).map(([id,[x,y]])=>{const tipo=id===atual?'natural':alternativas.includes(id)?'possivel':null;return tipo&&<span key={id} className={`jr-pos jr-pos-${tipo}`} style={{left:`${x}%`,top:`${y}%`}}>{id}</span>;})}
 </div>;
}

export function FasesTemporada({etapa}){
 if(!etapa||['criacao','fim','tecnico'].includes(etapa))return null;
 const idx=['estadual','copasClubes','calendarioLiga','calendario','momento','copa','janelaH8'].includes(etapa)?1:['fechamento','festa','resumo','coletiva','traco'].includes(etapa)?2:0;
 return <nav className="jr-fases" aria-label="Fases da temporada">{['Preparação','Campanha','Fechamento'].map((v,i)=><span key={v} aria-current={idx===i?'step':undefined} className={i===idx?'jr-atual':i<idx?'jr-passou':''}><b>{i+1}</b>{v}{i<2&&<i aria-hidden="true">→</i>}</span>)}</nav>;
}
export const JanelasSignature=React.createContext(false);

export function Janela({titulo,onFechar,children,classe=''}){
 const signature=React.useContext(JanelasSignature);
 const ref=useRef(null);
 useEffect(()=>{const anterior=document.activeElement,el=ref.current;el.showModal();const liberar=bloquearRolagem(document.body);return()=>{el.close();liberar();anterior?.focus({preventScroll:true});};},[]);
 return createPortal(<dialog data-jornada={signature?"signature":undefined} className={`jr-modal ${classe}`} aria-label={titulo} ref={ref} onCancel={e=>{e.preventDefault();onFechar?.();}}><header><h2>{titulo}</h2>{onFechar&&<button onClick={onFechar} aria-label="Fechar jornada">×</button>}</header><div className="jr-modal-corpo">{children}</div></dialog>,document.body);
}
export function AlbumJornada({c}){
 const todos=[...Object.values(c.jornada?.primeiros||{}),...(c.jornada?.memorias||[])].filter((m,i,a)=>m?.id&&a.findIndex(v=>v?.id===m.id)===i);
 const [ids,S]=useState(()=>todos.slice(0,3).map(m=>m.id)),[aviso,V]=useState('');const ref=useRef(null);
 const exportar=async()=>{try{V('Preparando álbum…');const {toPng}=await import('html-to-image');const url=await toPng(ref.current,{pixelRatio:2,cacheBust:false,backgroundColor:'#10241a'});const a=document.createElement('a');a.href=url;a.download='a-joia-meus-momentos.png';a.click();V('Álbum pronto.');}catch{V('Não foi possível exportar. Tente novamente.');}};
 return <section className="jr-album"><p>Escolha até três momentos reais para guardar em uma imagem.</p><div className="jr-selecionar">{todos.map(m=><label key={m.id}><input type="checkbox" checked={ids.includes(m.id)} disabled={!ids.includes(m.id)&&ids.length>=3} onChange={()=>S(v=>v.includes(m.id)?v.filter(x=>x!==m.id):[...v,m.id])}/><span><TextoComLinks>{m.titulo}</TextoComLinks><small>{m.ano} · <LinkEntidade tipo="clube" nome={m.clube}/></small></span></label>)}</div><div ref={ref} className="jr-poster"><span>A JOIA · ÁLBUM DE CARREIRA</span><h2>{c.nome}</h2><p>{legadoNarrativo(c).map(x=>x.nome).join(' · ')}</p>{todos.filter(m=>ids.includes(m.id)).map(m=><article key={m.id}><b>{m.ano}</b><img src={escudoDe(m.clube)||bandeiraDe(c.nac)} alt=""/><div><h3><TextoComLinks>{m.titulo}</TextoComLinks></h3><p><TextoComLinks>{m.clube}</TextoComLinks> · {m.texto}</p></div></article>)}</div><button className="jr-acao" disabled={!ids.length} onClick={exportar}>Salvar meus três momentos</button><p role="status">{aviso}</p></section>;
}
export function PainelJornada({c,onAcao,caminho,interesses=[],onAbrirLoja}){
 const [modal,M]=useState(null),[aviso,V]=useState(''),[aba,setAba]=useState('contrato');
 const mercadoRef=useRef(null),abasRef=useRef(null);
 const j=c.jornada||{},pos=IDENTIDADES_POSICAO[c.posicao]||IDENTIDADES_POSICAO.MC,possiveis=posicoesCompativeis(c),sug=sugestaoVeterano(c),adap=j.adaptacao,ups=upsAtivosJogador(c);
 const agir=(tipo,valor)=>{try{onAcao(tipo,valor);V('Seu novo caminho foi salvo.');M(null);}catch(e){V(e.message);}};
 const clubeAtual=c.emprestimo?.destino||c.clubeNome,k=c.contrato?.clube===clubeAtual?c.contrato:null;
 const sat=satisfacaoTempoDeJogo(c),prometido=papelPrometido(c),real=papelReal(c),moral=nivelMoral(c.moral),torcidas=torcidasDoJogador(c);
 const afeto=idolatria(c.torcida?.[clubeAtual]??0),passos=proximosPassos(c,{caminho,possiveis});
 const executar=a=>{if(!a)return;if(a.loja){onAbrirLoja?.();return;}if(a.mercado){const d=mercadoRef.current;if(d){d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'});}}else if(a.aba){setAba(a.aba);abasRef.current?.scrollIntoView({behavior:'smooth',block:'nearest'});}else if(a.modal)M(a.modal);};
 const capitao=j.capitao?.clube===clubeAtual;
 const ABAS=[['contrato','Contrato'],['desenvolvimento','Desenvolvimento'],['relacoes','Relações'],['legado','Legado']];
 return <section className="jr-painel" aria-label="Caminhos da carreira"><details><summary><span><b>{c.posicao} · {pos.nome}</b><small>{capitao?'Capitão · ':''}{j.transicao?.restantes>0?`Nova função · ${j.transicao.restantes} temporada(s) de adaptação`:adap?.restantes>0?`Adaptação ao clube · ${adap.restantes} temporada(s)`:'Perfil do jogador · contrato, posição, torcida e próximos passos'}</small></span>{passos.some(p=>p.tom==='alerta')&&<em className="jr-sinal" aria-label="Há alertas na carreira">!</em>}<i>+</i></summary>
 <div className="jr-perfil">
  <MiniCampo atual={c.posicao} alternativas={possiveis.map(p=>p.destino)}/>
  <dl className="jr-fichas">
   <div><dt>Papel no elenco</dt><dd className={`jr-sat-${sat?.nivel||'neutro'}`}>{real?.label||prometido?.label||'A definir'}</dd><small>{prometido?`Prometido: ${prometido.label}`:'Sem papel garantido'}{real?` · ${Math.round(real.share*100)}% dos jogos`:''}</small></div>
   <div><dt>Moral</dt><dd className={`jr-moral-${moral.valor>=70?'alta':moral.valor>=40?'media':'baixa'}`}>{moral.nome}</dd><span className="jr-escala" aria-hidden="true"><i style={{width:`${moral.valor}%`}}/></span></div>
   <div><dt>Torcida</dt><dd>{afeto.atual}</dd><small>{afeto.proximo?`${afeto.faltam} pts para ${afeto.proximo}`:'Topo da idolatria'}</small></div>
   <div><dt>Contrato</dt><dd>{k?`${k.restantes} temporada(s)`:c.emprestimo?'Emprestado':'—'}</dd><small><TextoComLinks>{k?`${formatarValor(k.salario)}/ano`:c.emprestimo?`Retorno ao ${c.clubeNome}`:''}</TextoComLinks></small></div>
  </dl>
 </div>
 {passos.length>0&&<div className="jr-passos" aria-label="Próximos passos"><h3>Próximos passos</h3><ul>{passos.map(p=><li key={p.titulo} className={`jr-passo jr-passo-${p.tom}`}><span><strong>{p.titulo}</strong><small>{p.texto}</small></span>{p.acao?.rotulo&&(!p.acao.loja||onAbrirLoja)&&<button type="button" onClick={()=>executar(p.acao)}>{p.acao.rotulo}</button>}</li>)}</ul></div>}
 <div ref={abasRef} className="jr-abas" role="tablist" aria-label="Seções do perfil">{ABAS.map(([id,n])=><button key={id} type="button" role="tab" id={`jr-aba-${id}`} aria-selected={aba===id} aria-controls={`jr-conteudo-${id}`} onClick={()=>setAba(id)}>{n}</button>)}</div>
 <div className="jr-aba-conteudo" role="tabpanel" id={`jr-conteudo-${aba}`} aria-labelledby={`jr-aba-${aba}`}>
 {aba==='contrato'&&<>
  {k?<dl className="jr-contrato"><div><dt>Clube</dt><dd><LinkEntidade tipo="clube" nome={k.clube}/></dd></div><div><dt>Salário</dt><dd>{formatarValor(k.salario)}/ano</dd></div><div><dt>Restam</dt><dd>{k.restantes} de {k.anos} temporada(s)</dd></div><div><dt>Cláusula</dt><dd>{formatarValor(k.multa)}</dd></div>{k.bonusGol>0&&<div><dt>Bônus por gol</dt><dd>{formatarValor(k.bonusGol)}</dd></div>}<div><dt>Papel prometido</dt><dd>{prometido?.label||'Sem garantia'}</dd></div>{k.clausulaTempoJogo&&<div><dt>Cláusula de tempo de jogo</dt><dd>Ativa · multa cai para 40% se o papel não for cumprido</dd></div>}</dl>:<p><TextoComLinks>{c.emprestimo?`Emprestado ao ${c.emprestimo.destino}. O vínculo principal segue com o ${c.clubeNome}.`:'Sem contrato ativo no momento.'}</TextoComLinks></p>}
  {sat&&<p className={`jr-sat jr-sat-${sat.nivel}`}>{sat.nivel==='satisfeito'?'Tempo de jogo dentro do prometido.':sat.nivel==='incomodado'?'Você jogou um pouco menos do que o combinado.':'Você está jogando bem menos do que foi prometido.'}</p>}
  <h3>Seu empresário</h3><p>{({iniciante:'Vantagem: baixo custo. Limite: alcance curto de mercado.',agressivo:'Vantagem: mais propostas e alcance. Limite: comissão maior e desgaste com o clube.',cauteloso:'Vantagem: contratos mais longos. Limite: menos propostas e multas maiores.',midiatico:'Vantagem: exposição e patrocínios. Limite: comissão maior e pressão de imagem.'})[c.empresario]||'Consulte o perfil do seu empresário.'}</p>
  <h3>Prioridade nas próximas ofertas</h3><div className="jr-prioridades">{[['jogar','Ter espaço'],['titulos','Disputar títulos'],['salario','Ganhar mais']].map(([id,n])=><button key={id} aria-pressed={(j.preferencia||'jogar')===id} onClick={()=>agir('preferencia',id)}>{n}</button>)}</div>
  <div className="jr-botoes"><button type="button" onClick={()=>executar({mercado:true})}>Abrir mercado de clubes</button>{c.idade>=30&&c.primeiroClube!==c.clubeNome&&!c.emprestimo&&<button onClick={()=>agir('retorno')}>Sondar volta ao clube formador</button>}</div>
 </>}
 {aba==='desenvolvimento'&&<>
  <p>{pos.descricao}</p>
  {adap?.restantes>0&&<p>Adaptação: −0,08 na nota e −2,5 p.p. na participação durante {adap.restantes} temporada(s). Idioma: {adap.idioma}.{adap.reuniao?` ${adap.reuniao} ajuda no entrosamento.`:''}</p>}
  {sug&&<p className="jr-conselho">O treinador vê um caminho em <strong><TextoComLinks>{sug.destino}</TextoComLinks></strong>: {sug.motivo}</p>}
  <div className="jr-botoes"><button onClick={()=>M('posicao')} disabled={!possiveis.length||c.lojaAnoEmCurso===c.ano}>Mudar de posição</button>{c.idade>=30&&<button onClick={()=>M('veterano')}>Reinventar meu jogo</button>}<button onClick={()=>M('assinatura')}>Assinatura técnica</button></div>
  {j.assinaturaAtiva&&<p className="jr-lembranca">Assinatura ativa: <strong>{ASSINATURAS.find(s=>s.id===j.assinaturaAtiva)?.nome}</strong></p>}
  {caminho&&<div className="jr-selecao"><h3>Caminho para a seleção</h3>{j.elencoSelecao&&<button className="jr-consultar" onClick={()=>M('selecao')}>Ver os 26 convocados e estatísticas →</button>}<p>{caminho.elegivel?caminho.rotulo:'A convocação exige elegibilidade e pelo menos 18 anos.'}</p><meter min="40" max="99" low={caminho.corte-4} high={caminho.corte} optimum="99" value={caminho.ovr}/><small>Seu OVR {caminho.ovr} · referência {caminho.corte}. {caminho.aviso}</small>{j.geracao?.length>0&&<p>Sua geração na seleção: {j.geracao.filter(p=>c.ano-p.nascimento<=37).map(p=>`${p.nome} · ${p.posicao||'Jogador'} (${c.ano-p.nascimento})`).join(' / ')}<small>Vínculos da sua geração. O elenco tem escalações e estatísticas separadas para Copas do Mundo e torneios continentais da seleção.</small></p>}</div>}
 </>}
 {aba==='relacoes'&&<>
  <p className="jr-lembranca">{memoriaTorcida(c)}</p>
  {torcidas.length>0&&<ul className="jr-torcidas" aria-label="Afeição das torcidas">{torcidas.slice(0,5).map(t=><li key={t.clube}><img src={escudoDe(t.clube)} alt=""/><span><LinkEntidade tipo="clube" nome={t.clube}/><small>{t.nivel}{t.clube===clubeAtual?' · clube atual':''}</small></span><span className="jr-escala" aria-hidden="true"><i style={{width:`${t.pontos}%`}}/></span><b>{t.pontos}</b></li>)}</ul>}
  {capitao&&<p className="jr-conselho">Você usa a braçadeira de capitão no {clubeAtual}.</p>}
  {!!j.duplas?.length&&<div className="jr-vinculos"><h3>Duplas que ficam na memória</h3>{j.duplas.map(d=><p key={d.id}><strong>{d.nome}</strong> · {d.aposentado?'Aposentado':<LinkEntidade tipo="clube" nome={d.clube}/> }<small>{d.temporadas} temporada(s) juntos · {d.reencontros} reencontro(s) · personagem fictício{d.clube===clubeAtual&&d.conexao>=2?' · até +0,06 na nota por entrosamento':''}</small></p>)}<div className="jr-botoes"><button onClick={()=>M('duplas')}>História das duplas</button></div></div>}
  {j.mentor&&<p className="jr-lembranca">Primeiro orientador: {j.mentor.nome} · <LinkEntidade tipo="clube" nome={j.mentor.clube}/> · personagem fictício</p>}
  {!!j.rivalMemorias?.length&&<details><summary>Seu rival tem história</summary>{j.rivalMemorias.slice(-3).map((m,i)=><p key={i}>{descreverMemoriaRival(m)}</p>)}</details>}
  {!torcidas.length&&!j.duplas?.length&&!j.mentor&&!j.rivalMemorias?.length&&<p>As relações com torcidas, parceiros e rivais aparecem ao longo das temporadas.</p>}
 </>}
 {aba==='legado'&&<>
  <p>Momentos, marcas e recordes que contam a sua história.</p>
  <div className="jr-botoes"><button onClick={()=>M('album')}>Meu álbum</button><button onClick={()=>M('marcas')}>Marcas em Copas</button>{j.recordesUniverso&&<button onClick={()=>M('recordes')}>Recordes desta carreira</button>}</div>
  {!!j.relatoriosEmprestimo?.length&&<details><summary>Como foram seus empréstimos</summary>{j.relatoriosEmprestimo.map((r,i)=><p key={i}><LinkEntidade tipo="clube" nome={r.clube}/>: {r.jogos} jogos em {r.temporadas} temporada(s){r.esperados?` · projeção ${r.esperados.join('–')}`:''}. Retorno ao <LinkEntidade tipo="clube" nome={r.origem}/>.</p>)}</details>}
 </>}
 </div>
 </details>
 <div className="jr-mercado-envoltura">
  <details ref={mercadoRef} className="jr-mercado-aba">
   <summary><span><b>Mercado de clubes · seu empresário</b><small>Explore países e ligas, escolha um destino e acompanhe as negociações</small></span><i>+</i></summary>
   <MercadoEmpresario c={c} onAcao={onAcao} interesses={interesses}/>
  </details>
 </div>
 {!!ups.length&&<div className="jr-ups" aria-label="Impulsos ativos na temporada">{ups.map(u=><span key={u.id}><b>{upJogadorDe(u.id)?.nome||u.id}</b>{Math.max(0,u.fim-c.ano)} temporada(s) restante(s)<small>{upJogadorDe(u.id)?.desc}</small></span>)}</div>}
 {aviso&&<p role="status">{aviso}</p>}
 {modal==='posicao'&&<Janela titulo="Mudar de posição de verdade" onFechar={()=>M(null)}><p>Pesos de OVR, produção e desafios passam a seguir a nova função. Os valores abaixo são referências com seus atributos atuais; idade, fase e treino ainda influenciam.</p>{possiveis.map(p=><button className="jr-escolha" key={p.destino} onClick={()=>agir('posicao',p.destino)}><strong>{p.origem} → {p.destino} · {p.nome}</strong><p>{p.motivo}</p><span>OVR agora {p.ovrAntes} → {p.ovrInicio} na adaptação</span><small>−{p.penalidade} OVR temporários por {p.duracao} temporada(s). Referência após adaptação: {p.ovrAdaptado}. Com 20 jogos no período, até +1 {p.ganho}, respeitando o teto.</small><b>Assumir esta função →</b></button>)}</Janela>}
 {modal==='veterano'&&<Janela titulo="Um veterano pode se reinventar" onFechar={()=>M(null)}><p>Troca permanente, disponível a partir dos 30 anos. Novo ajuste só após três temporadas; ganhos respeitam seu potencial.</p>{[['leitura','Leitura e passe','−2 velocidade · até +2 passe'],['posicionamento','Chegar antes pela leitura','−2 velocidade · até +2 defesa'],['mentor','Orientar o grupo','−2 velocidade · até +1 passe e +1 defesa · pequena influência no grupo']].filter(([id])=>c.posicao!=='GOL'||id!=='mentor').map(([id,n,d])=><button className="jr-escolha" key={id} onClick={()=>agir('veterano',id)}><strong>{n}</strong><p><TextoComLinks>{d}</TextoComLinks></p><b>Adotar este estilo →</b></button>)}</Janela>}
 {modal==='assinatura'&&<Janela titulo="Sua assinatura técnica" onFechar={()=>M(null)}><p>Conquiste repetindo comportamentos em temporadas distintas. Somente uma fica ativa.</p>{ASSINATURAS.map(s=>{const n=progressoAssinatura(j.assinaturas?.[s.id]);return <button className="jr-escolha" key={s.id} disabled={n<s.meta||c.lojaAnoEmCurso===c.ano} onClick={()=>agir('assinatura',s.id)}><strong>{s.nome} {j.assinaturaAtiva===s.id?'· Ativa':''}</strong><p>{s.descricao}</p><span>{Math.min(n,s.meta)}/{s.meta} temporadas · {s.efeito}</span><b>{n<s.meta?'Em desenvolvimento':'Ativar assinatura →'}</b></button>;})}</Janela>}
 {modal==='recordes'&&<Janela titulo="Recordes do universo observado" onFechar={()=>M(null)}><RecordesUniverso c={c}/></Janela>}
 {modal==='marcas'&&<Janela titulo="Marcas históricas em Copas" onFechar={()=>M(null)}><MarcasCopas c={c}/></Janela>}
 {modal==='selecao'&&<Janela titulo="Elenco da seleção" onFechar={()=>M(null)}><ElencoSelecao elenco={j.elencoSelecao}/></Janela>}
 {modal==='duplas'&&<Janela titulo="Quem dividiu o caminho" onFechar={()=>M(null)}><p>Parceiros fictícios com trajetória própria. O reencontro dá +5 moral e +3 torcida uma vez por chegada registrada; o entrosamento tem teto de +0,06 na nota.</p>{j.duplas.map(d=><article className="jr-parceiro" key={d.id}><header><span className="jr-parceiro-numero">{d.temporadas}</span><div><h3>{d.nome}</h3><p>{d.aposentado?'Aposentado':<LinkEntidade tipo="clube" nome={d.clube}/>} · {d.reencontros} reencontro(s)</p></div></header><meter aria-label={`Conexão com ${d.nome}`} min="0" max="4" value={d.conexao}/><small>Conexão {d.conexao}/4 · {d.temporadas} temporada(s) juntos</small><ol>{d.rota.map((r,i)=><li key={i}><b>{r.ano}</b> <TextoComLinks>{r.clube}</TextoComLinks></li>)}</ol>{(j.memorias||[]).filter(m=>m.tipo==='dupla'&&m.texto?.includes(d.nome)).slice(-4).map(m=><p className="jr-lembranca" key={m.id}>{m.ano} · {m.texto}</p>)}</article>)}</Janela>}
 {modal==='album'&&<Janela titulo="Seu álbum de momentos" onFechar={()=>M(null)}><AlbumJornada c={c}/></Janela>}
 </section>;
}
export function EcosDaTemporada({card,compacto=false}){
 const j=card?.jornada;if(!j)return null;
 const mensagem=j.mensagens?.[0],memoria=j.memorias?.[0],eco=j.noticias?.find(n=>['eco','reencontro','dupla','recorde','rival'].includes(n.tipo));
 if(!mensagem&&!memoria&&!eco)return null;
 return <aside className={`jr-ecos ${compacto?'jr-ecos-compacto':''}`} aria-label="A história desta temporada">{mensagem&&<p><small>DE {mensagem.de}{mensagem.ficticio?' · personagem fictício':''}</small>“<TextoComLinks>{mensagem.texto}</TextoComLinks>”</p>}{(!compacto||!mensagem)&&(memoria||eco)&&<article><strong><TextoComLinks pessoas={memoria?undefined:eco.pessoas}>{memoria?.titulo||eco.titulo}</TextoComLinks></strong><span><TextoComLinks pessoas={memoria?undefined:eco.pessoas}>{memoria?.texto||eco.detalhe}</TextoComLinks></span></article>}</aside>;
}
export function ProjetoOferta({c,nome,projeto}){
 if(!projeto)return null;
 return <div className="jr-projeto"><b>{projeto.papel}</b>{projeto.contexto&&<span>{projeto.contexto.nome} · ciclo até {projeto.contexto.fim}</span>}<span>{projeto.jogos.join('–')} jogos projetados · clube força {Math.round(projeto.forca)}{projeto.forcaLiga?` · nível da liga ${Math.round(projeto.forcaLiga)}`:''}</span>{projeto.salario!=null&&<span>€ {projeto.salario>=1000?`${(projeto.salario/1000).toLocaleString('pt-BR',{maximumFractionDigits:1})} mi`:`${projeto.salario} mil`}/ano{projeto.anos?` · ${projeto.anos} temporada(s)`:''}</span>}{projeto.retorno&&<small>{projeto.retorno}</small>}<small>{projeto.beneficio} {projeto.custo}</small>{projeto.contexto&&<small>{projeto.contexto.vantagem} {projeto.contexto.limite}</small>}{projeto.reputacao&&<em>O projeto reconhece sua reputação: {projeto.reputacao}.</em>}<small>{projeto.mensagem}</small>{c?.jornada?.duplas?.some(d=>d.clube===nome&&!d.aposentado)&&<em>Você reencontra uma dupla conhecida neste clube.</em>}</div>;
}
export function CenasClube(props){
 if(props.mudanca?.somentePrimeiroDia)return <VestiarioSignature c={props.c} mudanca={props.mudanca} onFim={props.onFim}/>;
 return <CenasClubeLegado {...props}/>;
}
function CenasClubeLegado({c,mudanca,onFim,children}){
 const historia=React.useContext(JanelasSignature);
 const raiz=useRef(null);
 const [fase,F]=useState(mudanca?.somentePrimeiroDia?2:mudanca?.cena?0:1);
 const [ato,A]=useState(0);
 useEffect(()=>{A(0);if(fase===1)return;const media=window.matchMedia('(prefers-reduced-motion: reduce)');if(media.matches){A(2);return;}const a=setTimeout(()=>A(1),850),b=setTimeout(()=>A(2),2100);return()=>{clearTimeout(a);clearTimeout(b);};},[fase]);
 const sairDaCena=()=>mudanca?.encerramento?onFim():F(1);
 useEffect(()=>{if(fase===1)return;const btn=raiz.current?.querySelector('button');btn?.focus({preventScroll:true});const teclado=e=>{if(e.key==='Escape'){e.preventDefault();fase===2?onFim():sairDaCena();}if(e.key==='Tab'){e.preventDefault();btn?.focus();}};document.addEventListener('keydown',teclado);return()=>document.removeEventListener('keydown',teclado);},[fase]);
 useEffect(()=>fase!==1?bloquearRolagem(document.body):undefined,[fase]);
 useEffect(()=>{if(fase===1)return;const r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;const t=setTimeout(()=>fase===0?sairDaCena():onFim(),r?450:3800);return()=>clearTimeout(t);},[fase,onFim]);
 if(fase===1)return children(()=>F(2));
 const cena=mudanca?.cena,primeiroDia=fase===2,nome=primeiroDia?mudanca?.para:cena?.clube;
 const pose=poseTransicaoCarreira({primeiroDia,tipo:cena?.tipo});
 const recorte=pose&&imagemPoseAtleta(pose,c.nome,c.aparencia);
 const tile=primeiroDia?4:({base:0,estadio:1,homenagem:1,ruptura:2,imprensa:3,vestiario:4,emprestimo:5,retornoEmprestimo:5,aposentadoria:1,ascensao:5})[cena?.tipo]??4;
 return createPortal(<div ref={raiz} data-ato={ato} data-arte={recorte?'recorte':'legado'} data-gesto={fase===0?gestoDaCena(mudanca?.cena?.tipo):undefined} className={`${historia?'hist ':''}jr-cinema jr-atlas jr-cena-${primeiroDia?'vestiario':cena?.tipo||'vestiario'}`} role="dialog" aria-modal="true" aria-label={primeiroDia?'Primeiro dia no clube':'Despedida do clube'}><div className="jr-cinema-arte"><img src={despedidas} alt="" style={{left:`-${tile%3*100}%`,top:`-${Math.floor(tile/3)*100}%`}}/></div>{recorte?<PersonagemCinematico pose={pose} semente={c.nome} numero={c.numero} aparencia={c.aparencia} idade={c.idade} clube={CLUBES.find(x=>x.nome===nome)} className="jr-personagem-modular" permitirLegado={false}/>:fase===0&&<AtorDespedida tipo={mudanca?.cena?.tipo}/>} <AtmosferaDespedida tipo={primeiroDia?'chegada':cena?.tipo} ato={ato} reencontro={primeiroDia?mudanca?.reencontro:null}/><div className="jr-cinema-conteudo"><span>{primeiroDia?'UM NOVO CAPÍTULO':`FIM DE UM CICLO · ${mudanca?.ano}`}</span>{escudoDe(nome)&&<img src={escudoDe(nome)} alt=""/>}<h2>{primeiroDia?mudanca?.tipo==='casa'?'De volta a casa':mudanca?.tipo==='retornoEmprestimo'?'De volta do empréstimo':'Seu primeiro dia':cena?.titulo}</h2><h3>{nome}</h3><p>{primeiroDia?`O armário já tem seu nome. Camisa ${c.numero||10} · ${mudanca?.primeiroDia?.objetivo||'Conquistar seu espaço'}.`:cena?.texto}</p>{!primeiroDia&&cena?.titulos?.length>0&&<div className="jr-cinema-tacas">{agruparConquistasTecnico(cena.titulos).slice(0,8).map(t=><span key={t.id} aria-label={`${t.nome}: ${t.quantidade} títulos`}><TacaCompeticao nome={t.nome} tipo={t.tipo} size={42}/><strong>×{t.quantidade}</strong><small>{t.conquistas.map(x=>x.ano).join(' · ')}</small></span>)}<b>{cena.titulos.length} títulos nesta passagem</b></div>}{primeiroDia&&mudanca?.reencontro&&<aside className="jr-reuniao" aria-label="Reencontro da dupla"><span>DE NOVO, NO MESMO LADO</span><strong>{mudanca.reencontro.nome} espera por você</strong><p>{mudanca.reencontro.temporadas} temporada(s) juntos · +5 moral · +3 torcida</p></aside>}{primeiroDia&&<div className="jr-cinema-camisa"><CamisaPremium nome={nome} cor={CLUBES.find(x=>x.nome===nome)?.cor} numero={c.numero||10} sobrenome={c.nome.toUpperCase().split(' ').at(-1)}/></div>}{primeiroDia&&<div className="jr-resumo-mudanca" aria-label="Resumo da mudança"><span>De<strong>{mudanca.de||'Base do clube'}</strong></span><span>Para<strong>{nome}</strong></span><span>Papel<strong>{mudanca.projeto?.papel||'Buscar a estreia'}</strong></span><span>Contrato<strong>{mudanca.anos||c.contrato?.anos||1} temporada(s) · € {Math.round(c.contrato?.salario||0)} mil/ano</strong></span></div>}<button onClick={()=>primeiroDia?onFim():sairDaCena()}>{primeiroDia?'Entrar na temporada':mudanca?.encerramento?'Ver meu legado':'Seguir para o novo clube'} →</button><small>A cena avança sozinha. Você pode seguir agora.</small></div></div>,document.body);
}

export function PrimeiraSelecao({c,estreia,onFim}){
 const ref=useRef(null),historia=React.useContext(JanelasSignature);
 useEffect(()=>{const liberar=bloquearRolagem(document.body);ref.current?.focus();const tempo=window.matchMedia('(prefers-reduced-motion: reduce)').matches?500:2400;const t=setTimeout(onFim,tempo);return()=>{clearTimeout(t);liberar();};},[onFim]);
 const cor=({BRA:'#ecd34c',ARG:'#96cce0',ENG:'#f0f0e6',ALE:'#e8e8e3',POR:'#a62932',FRA:'#244cb2',ESP:'#b52d38',ITA:'#275aae'})[c.nac]||'#266b4a';
 return createPortal(<div className={`${historia?'hist ':''}jr-cinema jr-internacional`} role="dialog" aria-modal="true" aria-label="Sua primeira convocação"><div className="jr-cinema-arte"/><div className="jr-cinema-conteudo"><span>A CAMISA DO SEU PAÍS</span><img src={bandeiraDe(c.nac)} alt={c.nac}/><h2>{estreia?'Convocação e estreia internacional':'Sua primeira convocação'}</h2><p>O nome da família na camisa. Uma memória que fica na carreira e no museu.</p><div className="jr-selecao-camisa"><CamisaPremium cor={cor} sobrenome={c.nome.toUpperCase().split(' ').at(-1)} numero={numeroSelecaoDe(c)}/></div><button ref={ref} onClick={onFim}>Seguir minha história →</button><small>A apresentação avança sozinha.</small></div></div>,document.body);
}


function AtmosferaDespedida({tipo,ato,reencontro}){
 const festa=['estadio','homenagem','aposentadoria'].includes(tipo),chuva=tipo==='ruptura',flash=tipo==='imprensa';
 const legenda=({base:['O CT onde tudo começou','Quem acreditou primeiro','O abraço fica na memória'],estadio:['O estádio reconhece você','As taças contam a passagem','Uma última volta para agradecer'],homenagem:['Anos no mesmo escudo','Os companheiros se levantam','A casa guarda seu nome'],aposentadoria:['O último apito','A arquibancada agradece','O legado continua'],ruptura:['Uma saída em silêncio','Longe dos holofotes','Um capítulo para reconstruir'],imprensa:['Os microfones esperam','As últimas palavras','Uma nova página'],emprestimo:['A mala está pronta','Espaço para crescer','Até breve'],retornoEmprestimo:['De volta à casa','Aprendizado na bagagem','Um novo espaço para conquistar'],ascensao:['O sonho ganhou endereço','O próximo desafio é maior','Leve sua origem com você'],chegada:reencontro?['Um novo armário','Um rosto conhecido','A dupla está de volta']:['Um novo armário','Seu nome, sua camisa','O primeiro treino espera'],vestiario:['A última visita ao armário','Obrigado a quem dividiu o campo','O caminho continua']})[tipo]||['Um capítulo termina','As lembranças ficam','O caminho continua'];
 return <><div className={`jr-atmosfera ${festa?'jr-aplausos':chuva?'jr-chuva':flash?'jr-flashes':tipo==='base'?'jr-memoria-calor':'jr-luzes-ct'}`} aria-hidden="true">{Array.from({length:festa?24:chuva?30:8},(_,i)=><i key={i} style={{'--i':i,'--x':`${(i*47+11)%100}%`,'--atraso':`${i*.11}s`}}/>)}</div><div className="jr-roteiro" aria-live="off"><span>{String(ato+1).padStart(2,'0')} / 03</span><strong key={ato}>{legenda[ato]}</strong><div aria-hidden="true">{[0,1,2].map(i=><i key={i} className={i<=ato?'jr-ato-ativo':''}/>)}</div></div></>;
}
export function CelebracaoLance({c,momento}){
 const festa=celebracaoMomento(c,momento);
 return <span className={`jr-festa-lance jr-festa-${festa.tipo}`} data-celebracao={festa.tipo} aria-label={festa.texto}><span className="jr-emblema-festa" aria-hidden="true"><i/><i/><i/><b>{({titulo:'★',estreia:'1',reencontro:'↔',parceria:'··',defesa:'✓',decisao:'★'})[festa.tipo]}</b></span><strong>{festa.titulo}</strong></span>;
}
export function ReacaoAntigoClube({c,momento,onReacao}){
 const contexto=contextoReencontro(c,momento);if(!contexto)return null;
 return <details className="jr-reacao"><summary>Reencontro · <LinkEntidade tipo="clube" nome={contexto.clube}/> <small>{contexto.temporadas} temporada(s) · reação opcional</small></summary><p>{contexto.lembranca}</p>{contexto.reacao?<p role="status">{contexto.reacao.texto}</p>:<div><button onClick={()=>onReacao?.('respeito')}>Reconhecer a torcida <small>+2 carinho no antigo clube</small></button><button onClick={()=>onReacao?.('foco')}>Focar no time atual <small>+2 moral</small></button></div>}<small>Uma reação por adversário na temporada. Pode jogar sem escolher.</small></details>;
}


function gestoDaCena(tipo){return tipo==='base'?'abraco':['estadio','homenagem','aposentadoria'].includes(tipo)?'aplauso':['ruptura','emprestimo','retornoEmprestimo','ascensao','vestiario'].includes(tipo)?'caminhada':undefined;}
function AtorDespedida({tipo}){
 const gesto=gestoDaCena(tipo);if(!gesto)return null;
 return <div className={`jr-ator jr-ator-${gesto}`} aria-hidden="true" style={{backgroundImage:`url(${gestos})`}}/>;
}
export function ElencoSelecao({elenco}){
 const [grupo,G]=useState('Todos'),[escopo,S]=useState(elenco?.ultimoTorneio?.tipo||'copaMundo');if(!elenco)return <p>O elenco aparecerá na sua próxima Copa do Mundo. Campanhas antigas sem esses dados são preservadas.</p>;
 const estat=p=>escopo==='amistosos'?p.estatisticasAmistosos||{jogos:0,minutos:0,gols:0,assist:0,semSofrer:0}:escopo==='continentalSelecao'?p.estatisticasContinentais||{jogos:0,minutos:0,gols:0,assist:0,semSofrer:0}:p.estatisticas;
 const todos=[elenco.usuario,...elenco.jogadores].filter(Boolean),visiveis=todos.filter(p=>grupo==='Todos'||grupoSelecao(p.posicao)===grupo);
 return <section className="jr-elenco"><p>26 convocados · {elenco.ano} · companheiros fictícios. Estatísticas das partidas internacionais simuladas a partir desta atualização. Cobranças de desempate não contam como gols.</p><div className="jr-filtros" aria-label="Escolher competição"><button aria-pressed={escopo==='copaMundo'} onClick={()=>S('copaMundo')}>Copas do Mundo</button><button aria-pressed={escopo==='continentalSelecao'} onClick={()=>S('continentalSelecao')}>Continentais</button><button aria-pressed={escopo==='amistosos'} onClick={()=>S('amistosos')}>Amistosos</button></div><div className="jr-filtros" aria-label="Filtrar elenco por função">{['Todos','GOL','DEF','MEI','ATA'].map(g=><button key={g} aria-pressed={grupo===g} onClick={()=>G(g)}>{g}</button>)}</div><div className="jr-tabela-elenco"><table><caption>{escopo==='copaMundo'?'Carreira em Copas do Mundo':escopo==='amistosos'?'Amistosos pela seleção':'Carreira em torneios continentais'}</caption><thead><tr><th scope="col">Jogador</th><th scope="col">OVR</th><th scope="col"><abbr title="Jogos">J</abbr></th><th scope="col"><abbr title="Gols">G</abbr></th><th scope="col"><abbr title="Assistências">A</abbr></th></tr></thead><tbody>{visiveis.map(p=><tr key={p.id} className={p.id==='usuario'?'jr-eu':''}><th scope="row">{p.nome}{p.id==='usuario'?' · Você':''}<small>#{p.numero} · {p.posicao} · {elenco.ano-p.nascimento} anos · {estat(p).minutos} min{p.posicao==='GOL'?` · ${estat(p).semSofrer} sem sofrer`:''}</small></th><td>{p.ovr}</td><td>{estat(p).jogos}</td><td>{estat(p).gols}</td><td>{estat(p).assist}</td></tr>)}</tbody></table></div><small>Os melhores por função formam o time. A renovação preserva os jogadores elegíveis e substitui quem ultrapassa 37 anos. A força do grupo altera a seleção em no máximo 1,5 ponto. Para goleiros, “sem sofrer” exige pelo menos 60 minutos em um jogo sem gols contra.</small></section>;
}

export function ConsultaElencoCopa({elenco}){
 const [aberto,A]=useState(false);return <><button className="jr-consultar" onClick={()=>A(true)}>Elenco e estatísticas da Copa →</button>{aberto&&<Janela titulo="Elenco da seleção" onFechar={()=>A(false)}><ElencoSelecao elenco={elenco}/></Janela>}</>;
}
export function MarcasCopas({c}){
 return <section className="jr-marcas"><p>Compare sua carreira com marcas documentadas de Copas masculinas. Os recordes foram revisados após a Copa de <strong>2026</strong>. Eles não são atualizados automaticamente pela internet.</p>{compararMarcasCopas(c).map(m=><article key={m.id}><span>{m.nome}</span><h3>{m.atleta}{m.ano?` · ${m.ano}`:''}</h3><div><strong>{m.atual}</strong><span>seus {m.unidade} / referência {m.valor}</span></div><meter min="0" max={m.valor} value={Math.min(m.atual,m.valor)} aria-label={`Progresso: ${m.nome}`}/><small>{m.periodo?`Recorte ${m.periodo} · `:''}{m.incompleto?'Contagem parcial: temporadas antigas sem jogos registrados. ':''}{m.estado}{m.faltam?` · faltam ${m.faltam} para igualar`:''}{m.anoSuperou?` · superada em ${m.anoSuperou}`:m.anoIgualou?` · igualada em ${m.anoIgualou}`:''}</small>{m.fonte&&<a href={m.fonte} target="_blank" rel="noreferrer">Consultar recorde na FIFA</a>}</article>)}<footer><p>Base estatística original até 2022: Fjelstul World Cup Database (CC-BY-SA 4.0). Recordes de 2026 conferidos nas publicações oficiais da FIFA.</p><a href={FONTE_MARCAS_COPAS.url} target="_blank" rel="noreferrer">{FONTE_MARCAS_COPAS.copyright} · Fonte</a><a href={FONTE_MARCAS_COPAS.licencaUrl} target="_blank" rel="noreferrer">{FONTE_MARCAS_COPAS.licenca}</a></footer></section>;
}

export function RecordesUniverso({c}){
 const dados=consultarRecordesUniverso(c),[escopo,S]=useState('clube');if(!dados)return null;
 const grupo=dados[escopo];return <section className="jr-marcas"><p>Melhores temporadas entre os resultados disponíveis nesta carreira, desde {dados.desde}. As marcas da liga consideram a temporada completa de quem jogou por um clube dela, não apenas jogos da liga.</p><p><strong>São resultados simulados, não recordes históricos reais.</strong> Rivais passam a ser acompanhados nesta atualização; o histórico antigo disponível é o do seu atleta.</p><div className="jr-filtros">{[['clube','Clube'],['liga','Liga'],['universo','Universo']].map(([id,n])=><button key={id} aria-pressed={escopo===id} onClick={()=>S(id)}>{n}</button>)}</div><h3>{grupo.nome}</h3>{Object.entries(grupo.marcas).map(([m,r])=><article key={m}><span>{({gols:'Gols na temporada',assist:'Assistências na temporada',nota:'Nota média · mínimo 10 jogos'})[m]}</span><div><strong>{r.valor}</strong><span>{r.atleta}{r.voce?' · Você':''}<br/><TextoComLinks>{r.clube}</TextoComLinks> · {r.ano}</span></div></article>)}</section>;
}
