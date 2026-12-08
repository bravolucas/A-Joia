import React from 'react';
import PerfilFormacaoHistoria from './PerfilFormacaoHistoria.jsx';
import LinkEntidade from '../historia/LinkEntidade.jsx';
export default function AcademiaClubeV2({c}){
 const t=c.tecnico,a=c.mundo?.academiasV2?.[t.clube];
 if(t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!t.clube)return null;
 if(!a)return <p className="ctm-note">A academia será organizada na próxima preparação do elenco.</p>;
 const candidatos=a.candidatos||[],promocoes=a.promocoes||[];
 return <><section className="ctm-panel" aria-label="Categoria de base"><div className="ctm-panel-heading"><div><span className="ctm-eyebrow">FORMAÇÃO DE ATLETAS</span><h3>Academia · {t.clube}</h3><p>Turma {a.ultimoAno} · estrutura {a.estrutura}/100 · {candidatos.length} jovens em formação.</p></div></div>
 <div className="ctm-table-scroll"><table className="ctm-table"><caption>Jovens ainda não promovidos</caption><thead><tr><th>Atleta</th><th>Posição</th><th>Idade</th><th>Nível atual</th><th>Projeção</th></tr></thead><tbody>{candidatos.map(p=><tr key={p.id}><td>{p.nome}</td><td>{p.posicao}</td><td>{p.idade}</td><td>{p.ovr}</td><td>{p.potencial>=82?'Destaque':p.potencial>=71?'Promissor':p.potencial>=62?'Em desenvolvimento':'Incerto'}</td></tr>)}</tbody></table></div>
 {!candidatos.length&&<p className="ctm-note">Sem candidatos nesta turma.</p>}
 <details><summary>Promoções registradas · {promocoes.length}</summary><div className="ctm-table-scroll"><table className="ctm-table"><thead><tr><th>Ano</th><th>Jogador</th><th>Posição</th><th>Nível na promoção</th></tr></thead><tbody>{[...promocoes].reverse().map(p=><tr key={p.id}><td>{p.ano}</td><td><LinkEntidade tipo="jogador" id={p.id} nome={p.nome}/></td><td>{p.posicao}</td><td>{p.ovr}</td></tr>)}</tbody></table></div></details>
 <p className="ctm-note">A projeção indica uma faixa de potencial, não uma promessa de evolução. A promoção automática cobre carências após o mercado; jovens fora do elenco não recebem estatísticas profissionais.</p></section><PerfilFormacaoHistoria c={c} atletas={candidatos}/></>;
}
