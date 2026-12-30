// Contratação autônoma de ex-atletas para a próxima edição, sem criar
// jogadores, alterar cargos de treinador ou cobrar duas vezes o contrato.
import {salarioComissaoNominalHistoria} from './comissaoNominalHistoria.js';
import {perfilInstitucionalClube} from './perfilInstitucional.js';
import {folhasSalariaisHistoria} from './emprestimoHistoria.js';
import {salarioMensalEuro,VERSAO_ECONOMIA} from '../simulacao/economia.js';
const hash=s=>{let n=2166136261;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;};
export function contratarComissoesIAHistoria({mundo,mercado,clubes,ano,clubeControlado,clubeGestao,seed='mundo',reservados=[]}){
 if(!mundo?.jogadores||!Number.isInteger(ano)||mundo.comissaoIAHistoriaAno>=ano)return mundo;
 const caixa={...mundo.caixaClubes},financas={...mundo.financasClubesV2},gestoes={...mundo.gestoesClubes};
 const folhas=folhasSalariaisHistoria(mundo.jogadores,p=>p.salario??salarioMensalEuro(p)),ocupados=new Set(),atletasComissao=new Set(),atletasTecnicos=new Set(Object.values(mercado?.tecnicos||{}).filter(p=>p.atletaId!=null).map(p=>String(p.atletaId)));
 for(const g of Object.values(gestoes))for(const p of g.comissao||[])if(p.ano===ano){if(p.profissionalId!=null)ocupados.add(String(p.profissionalId));if(p.atletaId!=null)atletasComissao.add(String(p.atletaId));}
 const candidatos=(mercado?.candidatosComissaoHistoria||[]).filter(p=>p?.id!=null&&p.atletaId!=null&&p.nome&&p.anoEntrada<=ano&&p.anoEntrada>=ano-4&&!atletasTecnicos.has(String(p.atletaId))).slice().sort((a,b)=>hash(seed+'|'+ano+'|'+a.id)-hash(seed+'|'+ano+'|'+b.id)||String(a.id).localeCompare(String(b.id)));
 const cs=[...new Map((clubes||[]).filter(c=>c.nome&&c.nome!==clubeControlado&&c.nome!==clubeGestao&&!['fora-piramide','serieD'].includes(c.liga)).map(c=>[c.nome,c])).values()];
 const usados=new Set(),aguardam=new Set(reservados);
 for(const p of candidatos){
 // Quem fechou a temporada na equipe do usuário espera por ele nesta janela.
 if(aguardam.has(String(p.id)))continue;
 // Novos cargos consultivos ainda não orientam decisões da IA.
  if(ocupados.has(String(p.id))||atletasComissao.has(String(p.atletaId))||['analista-desempenho','diretor-base','diretor-esportivo','especialista-bolas-paradas'].includes(p.cargo))continue;
  const opcoes=[];
  for(const c of cs){
   if(usados.has(c.nome))continue;
   const f=financas[c.nome],b=f?.historico?.at(-1),g=gestoes[c.nome],saldo=caixa[c.nome],folha=folhas.get(c.nome)||0;
   if(f?.ultimoAno!==ano-1||b?.ano!==ano-1||![saldo,b.resultado,b.receita,f.divida,b.novoCredito,f.tetoSalarial].every(Number.isFinite)||b.resultado<=0||b.receita<=0||f.divida>b.receita*.25||b.novoCredito>0)continue;
   const ativos=(g?.comissao||[]).filter(x=>x.ano===ano);
   if(ativos.some(x=>x.id===p.cargo))continue;
   const salario=salarioComissaoNominalHistoria(folha,p.cargo,p.reputacao);if(!salario)continue;
   const custo=salario*12,folhaTotal=folha+ativos.reduce((s,x)=>s+x.salario,0)+salario;
   if(folhaTotal>f.tetoSalarial||custo>Math.min(saldo*.08,b.resultado*.15)||saldo-custo<Math.max(folhaTotal*3,b.receita*.1))continue;
   const perfil=perfilInstitucionalClube(c.nome).id;
   const afinidade=(p.cargo==='olheiro'&&perfil==='formador'?12:0)+(p.cargo==='preparador'&&perfil==='formador'?8:0)+(p.ultimoClube===c.nome?18:0)+(hash(seed+'|'+ano+'|'+p.id+'|'+c.nome)%20);
   opcoes.push({c,g,f,b,saldo,folhaTotal,salario,custo,afinidade});
  }
  opcoes.sort((a,b)=>b.afinidade-a.afinidade||a.c.nome.localeCompare(b.c.nome));
  const q=opcoes[0];if(!q)continue;
  const {c,g,f,b,saldo,folhaTotal,salario,custo}=q,nome=c.nome,novoSaldo=saldo-custo;
  const cargo={id:p.cargo,profissionalId:String(p.id),atletaId:p.atletaId,nome:p.nome,ano,salario,custo,origem:'ia'};
  const forca=Number.isFinite(c.elenco)?c.elenco:Number.isFinite(c.forca)?c.forca:60;
  const anterior=g||{versao:1,economia:VERSAO_ECONOMIA,cadastroUnificado:1,clube:nome,liga:c.liga,ano:ano-1,forcaMercado:forca,forcaReferencia:forca,orcamentoInicial:saldo,tetoSalarial:f.tetoSalarial,financasAno:ano-1,movimentos:[]};
  gestoes[nome]={...anterior,saldo:novoSaldo,orcamentoInicial:novoSaldo,tetoSalarial:f.tetoSalarial,financasAno:ano-1,comissao:[...(anterior.comissao||[]).filter(x=>x.ano>=ano-1),cargo],movimentos:[...(anterior.movimentos||[]),{tipo:'comissao',cargo:p.cargo,profissionalId:String(p.id),atletaId:p.atletaId,nome:p.nome,valor:custo,moeda:'EUR',ano,origem:'ia'}]};
  caixa[nome]=novoSaldo;
  financas[nome]={...f,saldo:novoSaldo,folhaMensal:folhaTotal,historico:[...f.historico.slice(0,-1),{...b,saldo:novoSaldo,comissaoIAProxima:(b.comissaoIAProxima||0)+custo}]};
  ocupados.add(String(p.id));atletasComissao.add(String(p.atletaId));usados.add(nome);
 }
 return {...mundo,caixaClubes:caixa,financasClubesV2:financas,gestoesClubes:gestoes,comissaoIAHistoriaAno:ano};
}
