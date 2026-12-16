import {aplicarCreditoMensalAtletaF2} from '../simulacao/creditoPermanenteF2.js';
import {valorMercadoEuro} from '../simulacao/economia.js';
import {avaliarClubeNoMundo} from '../simulacao/forcaEquipe.js';
import {verificarSincroniaMercadoHistoria} from './sincronizarMercadoHistoria.js';
import {sincronizarCopasMercadoHistoria} from './inscricoesMercadoHistoria.js';
const id=p=>String(p.mundoId??p.id);
const falha=(estado,motivo)=>({ok:false,estado,motivo});
// Transação pura. Sem movimentação financeira ou alteração de memória de jogo.
// Ainda não chamada automaticamente pelo calendário: exige homologação.
export function sincronizarEvolucaoMensalF2(c){
 const t=c?.tecnico,g=t?.gestao,p=t?.temporadaPausada,s=t?.saldoMensalF2;
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||t.fase!=='calendario'||t.demitido||t.desempregado||
    t.partidaManualHistoria||t.resultadoLigaPendente||t.janelaIntermediariaHistoria?.status==='aberta'||p?.playoffSerieBPendente||
    !p?.mundo?.mercadoCanonicoHistoria||g?.clube!==t.clube||!g.cadastroUnificado||g.ano!==t.ano||
    !Array.isArray(g.elenco)||!Array.isArray(c.mundo?.jogadores)||s?.versao!==1||s.clube!==t.clube||s.ano!==t.ano||!Array.isArray(s.atletas))
  return falha(c,'Calendário, gestão ou saldo mensal indisponível.');
 const registros=new Map(s.atletas.map(x=>[String(x.id),x])),gestao=new Map(g.elenco.map(x=>[id(x),x]));
 if(registros.size!==s.atletas.length||gestao.size!==g.elenco.length)return falha(c,'Identidades duplicadas.');
 const ctx={ano:t.ano,temporada:(c.mundo.temporada||0)+1,seed:String(c.codigo||c.nome||'mundo')};
 const alterados=new Map();
 const jogadores=c.mundo.jogadores.map(a=>{
  if(a.clubeNome!==t.clube||!registros.has(id(a))||!gestao.has(id(a))||gestao.get(id(a)).qualidade!==a.ovr||!Number.isFinite(a.salario))return a;
  const novo=aplicarCreditoMensalAtletaF2(a,registros.get(id(a)),ctx);
  if(novo===a)return a;
  const atualizado={...novo,valor:valorMercadoEuro(novo)};
  alterados.set(id(a),atualizado);return atualizado;
 });
 if(!alterados.size)return {ok:true,estado:c,mudancas:[]};
 const elenco=g.elenco.map(a=>{const n=alterados.get(id(a));return n?{...a,ovr:n.ovr,qualidade:n.ovr,atributosHistoria:n.atributosHistoria,valor:n.valor,creditoMensalAplicadoF2:n.creditoMensalAplicadoF2}:a;});
 const novo={...c,mundo:{...c.mundo,jogadores},tecnico:{...t,gestao:{...g,elenco}}};
 const v=verificarSincroniaMercadoHistoria(c,novo);
 if(!v.ok)return falha(c,v.motivo);
 if(v.transferencias.length||v.mudancas.length!==alterados.size||v.mudancas.some(k=>!alterados.has(k))||v.clubes.length!==1||v.clubes[0]!==t.clube)return falha(c,'Alteração de cadastro inesperada.');
 const eq=p.mundo.equipes.find(e=>e.nome===t.clube);
 const f=avaliarClubeNoMundo(novo,{nome:t.clube,forca:eq?.elenco??t.forcasMundo?.[t.clube]??t.elenco??50});
 const forcas={...t.forcasMundo,[t.clube]:f.forca};
 const proximaDataLigaF2=Number.isInteger(p.indice)&&p.indice>=0&&p.indice<p.calendario.length?p.datas?.[p.indice]:null;
 const copas=sincronizarCopasMercadoHistoria(t.copasEmJogo,[],forcas,t.clube,{clubesForca:[t.clube],proximaDataLigaF2});
 if(!copas.ok)return falha(c,copas.motivo);
 const elencos={...p.mundo.elencos};
 if(eq)elencos[t.clube]=v.futuro[t.clube]||[];
 const equipes=p.mundo.equipes.map(e=>e.nome===t.clube?{...e,elenco:f.forca,ataque:f.ataque,defesa:f.defesa}:e);
 const calendario=p.calendario.map((e,i)=>i>=p.indice&&e.nome===t.clube?{...e,forca:f.forca}:e);
 return {ok:true,mudancas:[...alterados.keys()],estado:{...novo,tecnico:{...novo.tecnico,forcasMundo:forcas,...(copas.agenda?{copasEmJogo:copas.agenda}:{}),temporadaPausada:{...p,calendario,mundo:{...p.mundo,equipes,elencos}}}}};
}

// Flag experimental explícita no save, desligada por padrão. Não transforma
// erro de sincronização em perda de partida ou crédito: tenta em outra fronteira.
export function aplicarPilotoEvolucaoMensalF2(c){
 if(c?.tecnico?.pilotoEvolucaoMensalF2!==true)return c;
 const r=sincronizarEvolucaoMensalF2(c);
 return r.ok?r.estado:c;
}
