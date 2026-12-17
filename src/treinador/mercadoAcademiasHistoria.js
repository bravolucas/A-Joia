// F8: pesquisa e empréstimos voluntários de jovens ainda na academia.
import {CLUBES} from '../dados/data.js';
import {janelaRecrutamentoHistoria} from './janelaRecrutamentoHistoria.js';
import {contextoFinanceiroOfertasHistoria} from './financasOfertasHistoria.js';
import {cotarCessaoAcademiaHistoria,profissionalCedidoAcademiaHistoria} from './emprestimosAcademiaHistoria.js';
import {atualizarProjecaoGestao,metadadosGestao} from '../simulacao/elencoUnificado.js';
import {registroCentral,podarCentral} from '../simulacao/transferenciasMundo.js';
import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
import {dividirSalarioEmprestimo} from './emprestimoHistoria.js';
import {planejarElencoHistoria} from './planejamentoElencoHistoria.js';
const chave=p=>String(p?.id);
const candidatos=a=>Array.isArray(a?.candidatos)?a.candidatos.filter(p=>p?.id!=null):[];
const normalizar=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const clubes=new Map(CLUBES.map(c=>[c.nome,c]));
const negar=(status,motivo)=>({status,motivo});
export function pesquisarAcademiasHistoria(c,{busca='',posicao='',clube='',idadeMax=20,ordenar='nome'}={}){
 const t=c?.tecnico,j=janelaRecrutamentoHistoria(t);if(!j)return [];
 const plano=ordenar==='necessidade'?planejarElencoHistoria(t,t.gestao?.elenco):null;
 const prioridades=new Map((plano?.reposicoes||[]).map((p,i)=>[p.posicao,i]));
 const m=c.mundo||{},ids=new Set((m.jogadores||[]).map(chave)),contagem=new Map(),r=[];
 for(const a of Object.values(m.academiasV2||{}))for(const p of candidatos(a))contagem.set(chave(p),(contagem.get(chave(p))||0)+1);
 for(const [nome,a] of Object.entries(m.academiasV2||{})){
  if(nome===t.clube||!clubes.has(nome)||a?.ultimoAno!==t.ano||(clube&&clube!==nome))continue;
  for(const p of candidatos(a)){
   if(p.id==null||p.clubeNome!==nome||p.daBase!==true||p.aposentado||p.voce||p.emprestimo||ids.has(chave(p))||contagem.get(chave(p))!==1||!Number.isInteger(p.idade)||p.idade<18||p.idade>Math.min(20,idadeMax)||!Number.isInteger(p.contrato)||p.contrato<2||!normalizarPosicao(p.posicao))continue;
   if(posicao&&normalizarPosicao(p.posicao)!==posicao)continue;
   if(busca&&!normalizar(p.nome+' '+nome).includes(normalizar(busca)))continue;
   r.push({id:chave(p),nome:p.nome,clube:nome,liga:clubes.get(nome).liga,nac:p.nac,posicao:normalizarPosicao(p.posicao),idade:p.idade,contrato:p.contrato,...(ordenar==='necessidade'?{necessidade:plano?.reposicoes?.find(x=>x.posicao===normalizarPosicao(p.posicao))??null}:{})});
  }
 }
 return r.sort((a,b)=>(ordenar==='necessidade'?(prioridades.get(a.posicao)??99)-(prioridades.get(b.posicao)??99):ordenar==='idade'?a.idade-b.idade:ordenar==='contrato'?b.contrato-a.contrato:0)||String(a.nome??'').localeCompare(String(b.nome??''),'pt-BR')||a.id.localeCompare(b.id));
}
function localizar(c,id){
 const achados=[];
 for(const [nome,a] of Object.entries(c.mundo?.academiasV2||{}))for(const p of candidatos(a))if(chave(p)===String(id))achados.push({nome,a,p});
 return achados.length===1?achados[0]:null;
}
export function consultarCessaoAcademiaUsuarioHistoria(c,id,percentual=100){
 const t=c?.tecnico,j=janelaRecrutamentoHistoria(t),g=t?.gestao,m=c?.mundo;
 if(!j?.aberta||!j.gestaoPronta)return negar('janela','Empréstimos da base disponíveis na pré-temporada, antes dos jogos.');
 const alvo=localizar(c,id),destino=clubes.get(t.clube),origem=clubes.get(alvo?.nome);
 if(!alvo||!origem||!destino||origem.nome===destino.nome||alvo.a.ultimoAno!==t.ano||m.jogadores.some(p=>chave(p)===String(id)))return negar('indisponivel','Jovem indisponível ou identidade já cadastrada.');
 if(g.elenco.length>=30)return negar('elenco','Limite de 30 profissionais atingido.');
 if(candidatos(alvo.a).length<=3)return negar('vendedor','O proprietário prefere preservar os últimos três jovens da academia.');
 const ctx=contextoFinanceiroOfertasHistoria(c),d=ctx.disponivel(destino.nome),o=ctx.disponivel(origem.nome);
 if(!d||!o)return negar('financas','Orçamento de um dos clubes ainda não verificável.');
 // Reservar também a parcela ainda paga pelos receptores de cessões anteriores.
 const reserva=m.jogadores.filter(p=>!p.aposentado&&p.emprestimo?.origemAcademia&&p.emprestimo.dono===origem.nome).reduce((s,p)=>s+dividirSalarioEmprestimo(p.salario,p.emprestimo.percentual).cessionario,0);
 const q=cotarCessaoAcademiaHistoria(alvo.p,origem,destino,{ano:t.ano,temporada:m.temporada||0,margemDono:o.folha-reserva,margemDestino:d.folha,percentual});
 return {...q,motivo:q.status==='negociavel'?'Cessão sem taxa; retorno ao profissional do proprietário no fim da temporada.':q.motivo};
}
export function confirmarCessaoAcademiaUsuarioHistoria(c,id,{cotacao,percentual=100}={}){
 const q=consultarCessaoAcademiaUsuarioHistoria(c,id,percentual);
 if(q.status!=='negociavel')throw Error(q.motivo);
 if(!cotacao||cotacao.status!=='negociavel'||['id','origem','destino','ano','temporada','contrato','salario','percentual','ateTemporada','ovr'].some(k=>cotacao[k]!==q[k]))throw Error('Cotação alterada. Consulte novamente.');
 const t=c.tecnico,g=t.gestao,m=c.mundo,{a,p}=localizar(c,id),origem=clubes.get(q.origem),destino=clubes.get(q.destino);
 const atleta=profissionalCedidoAcademiaHistoria(p,origem,destino,q);
 atleta.anoEntradaProfissionalAcademia=t.ano;
 atleta.movimentos=atleta.movimentos.map((x,i)=>i===atleta.movimentos.length-1?{...x,temporada:q.temporada+1}:x);
 const academia={...a,candidatos:a.candidatos.filter(x=>chave(x)!==q.id)};
 const movimento={tipo:'emprestimo-entrada',jogador:p.id,mundoId:p.id,nome:p.nome,ano:t.ano,valor:0,moeda:'EUR',origemAcademia:true,percentualSalario:percentual};
 const gestao={...g,movimentos:[...g.movimentos,movimento]};
 const registro={...registroCentral({ano:t.ano,temporada:q.temporada+1,p:atleta,de:q.origem,para:q.destino,valor:0,tipo:'emprestimo'}),origemAcademia:true,percentualSalario:percentual};
 const mundo={...m,jogadores:[...m.jogadores,atleta],academiasV2:{...m.academiasV2,[q.origem]:academia},transferencias:podarCentral([...(m.transferencias||[]),registro],q.temporada+1)};
 const novo=atualizarProjecaoGestao({...c,mundo,tecnico:{...t,gestao}});
 return {...novo,mundo:{...novo.mundo,gestoesClubes:{...novo.mundo.gestoesClubes,[t.clube]:metadadosGestao(novo.tecnico.gestao)}}};
}
