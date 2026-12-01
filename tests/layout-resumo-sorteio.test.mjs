import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ler=p=>readFileSync(new URL('../src/'+p,import.meta.url),'utf8');
test('participação individual antecede a cronologia da partida',()=>{
 const s=ler('comum/ResumoPartida.jsx');assert.ok(s.indexOf('aria-label="Sua participação na partida"')<s.indexOf('className="resumo-partida-lista"'));
});
test('placar e resumo vêm antes de probabilidades e cenas de resultado',()=>{
 const liga=ler('treinador/PartidaLiga.jsx'),copa=ler('treinador/CopaEscolha.jsx');
 assert.ok(liga.indexOf('<ResumoPartida jogo=')<liga.indexOf('{resultado&&<Revelacao'));
 assert.ok(copa.indexOf('<ResumoPartida jogo=')<copa.indexOf('<CenaViceFinal key='));
 assert.ok(copa.indexOf('<ResumoPartida jogo=')<copa.indexOf('{r?.revelacao&&!r.penaltisPendentes'));
});
test('controle do sorteio fica antes dos grupos e está fixado durante a rolagem',()=>{
 const s=ler('treinador/SorteioCopa.jsx');assert.ok(s.indexOf('Pular sorteio')<s.indexOf('className="sct-grupos"'));
 assert.match(ler('treinador/SorteioCopa.css'),/\.sct-acoes-topo\{position:sticky;top:0/);
});
test('liga jogo a jogo não tem atraso; principais jogos e copas têm animação',()=>{
 const liga=ler('treinador/PartidaLiga.jsx');
 assert.match(liga,/const cinematica=\(dados.simulacaoLiga==='principais'\|\|!!playoff\)&&!!resultado/);
 assert.match(liga,/useState\(\(\)=>cinematica&&!reduzir\)/);
 assert.match(ler('treinador/CopaEscolha.jsx'),/<SimulacaoCopa/);
 assert.match(ler('treinador/CopaEscolha.jsx'),/TEMPO_PRE_RESULTADO_COPA/);
});

test('placar final aparece antes da minitabela e não se repete no resultado',()=>{
 const liga=ler('treinador/PartidaLiga.jsx');
 assert.ok(liga.indexOf('aria-label="Placar final"')<liga.indexOf('<MiniClassificacao dados='));
 assert.equal((liga.match(/className="cce-placar"/g)||[]).length,1);
});
test('calendário mostra as duas opções de ritmo mesmo em saves existentes',()=>{
 const s=ler('treinador/CalendarioTemporada.jsx');
 assert.match(s,/Como simular a temporada/);assert.match(s,/Jogos importantes/);assert.match(s,/Simular jogos importantes/);assert.match(s,/modo:"ritmoLiga",ritmo:id/);
});

test('placar identifica a força de cada lado e preserva a força nos playoffs',()=>{
 const liga=ler('treinador/PartidaLiga.jsx');
 const placar=liga.slice(liga.indexOf('aria-label="Placar final"'),liga.indexOf('<MiniClassificacao dados='));
 assert.match(liga,/nome:p\.adversario,casa:p\.casa,forca:p\.forca/);
 assert.match(placar,/data-lado="casa" aria-label=\{\x60Força de \$\{mandante\}\x60\}/);
 assert.match(placar,/data-lado="fora" aria-label=\{\x60Força de \$\{visitante\}\x60\}/);
 assert.ok(placar.includes('Math.round(forcaCasa)')&&placar.includes('Math.round(forcaFora)'));
 assert.ok(liga.indexOf('aria-label="Placar final"')<liga.indexOf('className="cce-agenda"'));
});

test('liga mostra participação individual imediatamente após o placar e antes da classificação',()=>{
 const liga=ler('treinador/PartidaLiga.jsx');
 const placar=liga.indexOf('aria-label="Placar final"'), individual=liga.indexOf('<ParticipacaoJogador lances={resultado.lances}/>'), tabela=liga.indexOf('<MiniClassificacao dados=');
 assert.ok(placar>=0&&individual>placar&&tabela>individual);
 assert.match(liga,/resultado&&!animar&&modoJogador&&!playoff&&<section className="liga-participacao"/);
 assert.match(liga,/<ResumoPartida jogo=\{resultado\} usuario=\{clube\} lances=\{resultado.lances\} mostrarParticipacao=\{false\}/);
 const css=ler('treinador/PartidaLiga.css');
 assert.match(css,/grid-template-columns:52px minmax\(0,1fr\) 48px 54px/);assert.match(css,/white-space:nowrap/);
});

test('liga herda composição fotográfica e escolhas táticas das copas',()=>{
 const liga=ler('treinador/PartidaLiga.jsx'),css=ler('treinador/PartidaLiga.css');
 assert.match(liga,/import '\.\/CopaEscolha\.css'/);
 assert.match(liga,/<CenaFotografica className="cce-foto"/);
 assert.match(liga,/data-motivo=\{tema\.motivo/);assert.match(liga,/data-identidade-liga=\{tema\.motivo\}/);
 assert.doesNotMatch(liga,/<FundoLiga/);
 assert.doesNotMatch(css,/\.liga-corpo \.cce-confronto\s*\{/);
 assert.doesNotMatch(css,/\.liga-corpo \.cce-opcoes button/);
 assert.ok(liga.indexOf('<CartasEstrategia opcoes=')<liga.indexOf('className="liga-classificacao-previa"'));
 assert.ok(liga.indexOf('<ParticipacaoJogador lances={resultado.lances}/>')<liga.indexOf('<MiniClassificacao dados='));
});

test('classificação usa grade isolada dos estilos globais de table',()=>{
 const liga=ler('treinador/PartidaLiga.jsx'),css=ler('treinador/PartidaLiga.css');
 const mini=liga.slice(liga.indexOf('function MiniClassificacao'),liga.indexOf('export default function PartidaLiga'));
 assert.doesNotMatch(mini,/<table[ >]/);assert.match(mini,/role="table"/);assert.match(mini,/data-meu=\{l\.nome===minha\.nome\}/);
 assert.match(css,/grid-template-columns:39px minmax\(0,1fr\) 29px 37px/);
});

test('liga oferece classificação completa real e identidade cinematográfica',()=>{
 const liga=ler('treinador/PartidaLiga.jsx'),css=ler('treinador/PartidaLiga.css');
 assert.match(liga,/completa\?todas:linhas/);assert.match(liga,/aria-expanded=\{completa\}/);
 assert.match(liga,/liga-transmissao/);assert.match(liga,/liga-duelo/);assert.match(css,/\.liga-transmissao \.liga-corpo>\.cce-foto\{opacity:\.76/);
});

test('classificação expandida mostra estatísticas da tabela salva sem espremer colunas',()=>{
 const liga=ler('treinador/PartidaLiga.jsx'),css=ler('treinador/PartidaLiga.css');
 for(const campo of ['jogos','vitorias','empates','derrotas','golsPro','golsContra','saldoGols','pontos'])assert.ok(liga.includes("['"+campo+"'"));
 assert.match(liga,/completa\?COLUNAS_LIGA:/);assert.match(liga,/Number.isFinite\(valor\)/);
 assert.match(css,/min-width:680px/);assert.match(css,/overflow-x:auto/);
});

test('ordinal de classificação é um texto único e a leitura não depende de fontes',()=>{
 const liga=ler('treinador/PartidaLiga.jsx'),css=ler('treinador/PartidaLiga.css');
 assert.ok(liga.includes('role="cell">{`${l.posicao}º`}</span>'));
 assert.match(css,/white-space:nowrap!important/);assert.match(css,/writing-mode:horizontal-tb/);
});
