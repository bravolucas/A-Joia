// F8: cessão de jovem da academia para o profissional de outro clube.
// Piloto de pré-temporada. O retorno usa o vínculo profissional já existente.
import {diagnosticarElenco,normalizarPosicao} from '../simulacao/profundidadeElenco.js';
import {salarioMensalEuro,valorMercadoEuro,VERSAO_ECONOMIA} from '../simulacao/economia.js';
import {dividirSalarioEmprestimo,folhasSalariaisHistoria} from './emprestimoHistoria.js';
import {registroCentral} from '../simulacao/transferenciasMundo.js';
export const LIMITE_CESSOES_ACADEMIA_IA=2;
const id=p=>String(p.id);
const idadeValida=p=>Number.isInteger(p.idade)&&p.idade>=18&&p.idade<=20;
const elegivel=(p,dono)=>p?.id!=null&&p.clubeNome===dono&&p.daBase===true&&!p.aposentado&&!p.voce&&!p.emprestimo&&idadeValida(p)&&Number.isInteger(p.contrato)&&p.contrato>=2&&!!normalizarPosicao(p.posicao)&&Number.isFinite(p.ovr)&&Number.isFinite(p.potencial)&&p.potencial>=p.ovr&&!p.indisponivel&&!p.suspenso&&!(p.lesao?.jogosRestantes>0);
export function cotarCessaoAcademiaHistoria(p,origem,destino,{ano,temporada,margemDono,margemDestino,percentual=100}={}){
 const negar=motivo=>({status:'indisponivel',motivo});
 if(!origem?.nome||!destino?.nome||!origem.liga||!destino.liga||origem.nome===destino.nome||!Number.isInteger(ano)||!Number.isInteger(temporada)||temporada<0||!elegivel(p,origem.nome))return negar('Jovem ou vínculo indisponível.');
 if(![50,100].includes(percentual)||![margemDono,margemDestino].every(Number.isFinite))return negar('Condições financeiras indisponíveis.');
 const salario=salarioMensalEuro({...p,liga:origem.liga}),parcelas=dividirSalarioEmprestimo(salario,percentual);
 // O proprietário deve poder assumir integralmente o salário no retorno;
 // a reserva é prudencial, não débito nem garantia de orçamento futuro.
 if(!Number.isSafeInteger(salario)||salario<1||margemDono<salario||margemDestino<parcelas.cessionario)return negar('Margem salarial insuficiente.');
 return {status:'negociavel',id:id(p),origem:origem.nome,destino:destino.nome,ano,temporada,ateTemporada:temporada+1,contrato:p.contrato,salario,percentual,...parcelas,valor:0,idade:p.idade,ovr:p.ovr};
}
export function profissionalCedidoAcademiaHistoria(p,origem,destino,q){
 if(q?.status!=='negociavel'||q.id!==id(p)||q.origem!==origem.nome||q.destino!==destino.nome||q.contrato!==p.contrato||!elegivel(p,origem.nome))throw Error('Cotação de cessão incompatível.');
 const movimento={ano:q.ano,temporada:q.temporada,tipo:'emprestimo',de:origem.nome,para:destino.nome,valor:0,moeda:'EUR',percentualSalario:q.percentual,origemAcademia:true};
 return {...p,clubeNome:destino.nome,liga:destino.liga,origem:'base',daBase:true,anoEntradaProfissionalAcademia:q.ano+1,
  salario:q.salario,economia:VERSAO_ECONOMIA,valor:valorMercadoEuro({...p,liga:destino.liga}),
  emprestimo:{dono:origem.nome,ateTemporada:q.ateTemporada,historiaV1:true,percentual:q.percentual,origemAcademia:true},
  movimentos:[...(p.movimentos||[]),movimento].slice(-30)};
}
export function planejarCessoesAcademiaIAHistoria({jogadores=[],academias={},clubes=[],ano,temporada,clubeControlado,caixa={},tetos={},comissoes={}}){
 const saida=[...jogadores],novasAcademias={...academias},negocios=[];
 const ids=new Set(jogadores.map(id)),contagemIds=new Map(),porClube=new Map(),mapa=new Map(clubes.map(c=>[c.nome,c]));
 for(const a of Object.values(academias))for(const p of a?.candidatos||[])contagemIds.set(id(p),(contagemIds.get(id(p))||0)+1);
 for(const p of jogadores)if(p.clubeNome&&!p.aposentado){if(!porClube.has(p.clubeNome))porClube.set(p.clubeNome,[]);porClube.get(p.clubeNome).push(p);}
 const folhas=folhasSalariaisHistoria(jogadores,p=>p.salario??salarioMensalEuro(p)),reservas=new Map(),entradas=new Map(),saidas=new Map();
 const margem=nome=>Number.isFinite(tetos[nome])?tetos[nome]-(folhas.get(nome)||0)-(comissoes[nome]||0)-(reservas.get(nome)||0):NaN;
 const disponivel=c=>c?.nome!==clubeControlado&&Number.isFinite(c?.forca)&&Number.isFinite(caixa[c.nome])&&caixa[c.nome]>=0&&Number.isFinite(tetos[c.nome]);
 const elegiveis=clubes.filter(disponivel).filter(c=>academias[c.nome]?.ultimoAno===ano+1);
 // Ceder somente jovens excedentes da academia, preservando no mínimo três
 // candidatos, no máximo dois por clube por janela. Não retira profissionais.
 const pool=[];
 for(const dono of elegiveis)for(const p of academias[dono.nome].candidatos||[])if(elegivel(p,dono.nome)&&!ids.has(id(p))&&contagemIds.get(id(p))===1)pool.push({p,dono});
 for(let rodada=0;rodada<LIMITE_CESSOES_ACADEMIA_IA;rodada++){
  const ordem=elegiveis.map(c=>({c,elenco:porClube.get(c.nome)||[]})).filter(x=>x.elenco.length<22).sort((a,b)=>a.elenco.length-b.elenco.length||a.c.nome.localeCompare(b.c.nome));
  for(const {c,elenco} of ordem){
   if((entradas.get(c.nome)||0)>=LIMITE_CESSOES_ACADEMIA_IA)continue;
   const d=diagnosticarElenco(elenco,{contarSecundarias:true});if(d.completo)continue;
   let melhor=null;
   for(const {p,dono} of pool){
    if(ids.has(id(p))||dono.nome===c.nome||(saidas.get(dono.nome)||0)>=LIMITE_CESSOES_ACADEMIA_IA||novasAcademias[dono.nome].candidatos.length<=3)continue;
    if(!d.faltantes[normalizarPosicao(p.posicao)]||p.ovr<c.forca-15||p.ovr>c.forca+8||p.ovr>dono.forca-3)continue;
    // Requer perspectiva de minutos: qualidade próxima da rotação do destino.
    const q=[100,50].map(percentual=>cotarCessaoAcademiaHistoria(p,dono,c,{ano,temporada,margemDono:margem(dono.nome),margemDestino:margem(c.nome),percentual})).find(q=>q.status==='negociavel');
    if(!q)continue;
    const nota=p.ovr+.2*(p.potencial-p.ovr)-Math.log1p(q.cessionario);
    if(!melhor||nota>melhor.nota||nota===melhor.nota&&id(p).localeCompare(id(melhor.p))<0)melhor={p,dono,q,nota};
   }
   if(!melhor)continue;
   const {p,dono,q}=melhor,atleta=profissionalCedidoAcademiaHistoria(p,dono,c,q);
   const a=novasAcademias[dono.nome];novasAcademias[dono.nome]={...a,candidatos:a.candidatos.filter(x=>id(x)!==id(p))};
   saida.push(atleta);ids.add(id(p));elenco.push(atleta);porClube.set(c.nome,elenco);
   folhas.set(c.nome,(folhas.get(c.nome)||0)+q.cessionario);folhas.set(dono.nome,(folhas.get(dono.nome)||0)+q.proprietario);
   reservas.set(dono.nome,(reservas.get(dono.nome)||0)+q.cessionario);
   entradas.set(c.nome,(entradas.get(c.nome)||0)+1);saidas.set(dono.nome,(saidas.get(dono.nome)||0)+1);
   negocios.push({...registroCentral({ano,temporada,p:atleta,de:dono.nome,para:c.nome,valor:0,tipo:'emprestimo'}),percentualSalario:q.percentual,origemAcademia:true});
  }
 }
 return {jogadores:saida,academias:novasAcademias,negocios};
}
