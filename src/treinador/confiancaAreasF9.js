// F9.4 — Confiança por área e segurança no cargo. Somente diagnóstico:
// não altera diretoria/torcida, não decide demissão e não inventa dado.
// Entrada: o resultado de diagnosticoDiretoriaF9 e a tabela atual da liga
// (linhas com posicao/jogos; a do clube marcada com meuClube ou pelo nome).
export const AMOSTRA_MINIMA_F9=6;
function esportiva(d,tabela){
 const meta=Number.isInteger(d.meta?.posicao)?d.meta.posicao:null;
 const minha=(tabela||[]).find(x=>x&&(x.meuClube||x.nome===d.clube)&&Number.isInteger(x.posicao));
 const jogos=Number.isInteger(minha?.jogos)?minha.jogos:0;
 if(meta===null)return {area:'esportiva',status:'indisponivel',motivo:'Meta da temporada ainda não firmada com a diretoria.'};
 if(!minha||jogos<AMOSTRA_MINIMA_F9)return {area:'esportiva',status:'amostra-curta',meta,posicao:minha?.posicao??null,jogos,motivo:`Menos de ${AMOSTRA_MINIMA_F9} jogos de liga: a diretoria ainda não avalia a campanha.`};
 const saldo=meta-minha.posicao;
 const status=saldo>0?'acima':saldo===0?'na-meta':saldo>=-2?'atencao':'abaixo';
 const motivo=saldo>=0?`${minha.posicao}º lugar após ${jogos} jogos, meta ${meta}º.`:`${minha.posicao}º lugar após ${jogos} jogos, ${-saldo} posição(ões) abaixo da meta ${meta}º.`;
 return {area:'esportiva',status,meta,posicao:minha.posicao,jogos,saldo,motivo};
}
function financeira(d){
 const {margem,saldo}=d.financas||{};const neg=d.projecao12m?.primeiroMesNegativo??null;
 if(margem===null&&saldo===null)return {area:'financeira',status:'indisponivel',motivo:'Caixa e folha não confirmados.'};
 const motivos=[];
 if(Number.isFinite(margem)&&margem<0)motivos.push('folha acima do teto');
 if(neg)motivos.push('caixa negativo projetado no mês '+neg);
 if(saldo===0)motivos.push('caixa zerado');
 if(motivos.length)return {area:'financeira',status:'pressao',motivo:'Pressão financeira: '+motivos.join(', ')+'.'};
 if(margem===null||!d.projecao12m)return {area:'financeira',status:'parcial',motivo:'Sem alertas, mas a folha ou o último balanço não estão completos.'};
 return {area:'financeira',status:'estavel',motivo:'Folha dentro do teto e caixa positivo nos próximos 12 meses.'};
}
function desenvolvimento(d){
 const x=d.desenvolvimento;
 if(!x||x.status==='indisponivel')return {area:'desenvolvimento',status:'indisponivel',motivo:'Sem minutos registrados nesta temporada.'};
 if(x.status==='amostra-curta')return {area:'desenvolvimento',status:'amostra-curta',motivo:`Menos de 3 jogos com minutos registrados (${x.partidas}).`};
 return {area:'desenvolvimento',status:'informativo',participacaoJovens:x.participacaoJovens,motivo:`Atletas de até 21 anos jogaram ${x.participacaoJovens.toLocaleString('pt-BR')}% dos minutos registrados (${x.atletasJovens} atleta(s), ${x.partidas} jogos). Sem meta de base firmada: não pesa na avaliação.`};
}
export function confiancaAreasF9(d,tabela=[]){
 if(!d)return null;
 const areas=[esportiva(d,tabela),financeira(d),desenvolvimento(d)];
 const dir=d.confianca?.diretoria;
 const base=!Number.isFinite(dir)?null:dir>=70?'estavel':dir>=45?'observacao':'pressao';
 // Área esportiva abaixo da meta com amostra suficiente agrava um nível; as
 // finanças sozinhas não derrubam o técnico, apenas entram no motivo.
 const ordem=['estavel','observacao','pressao'];
 let seguranca=base;
 if(base&&areas[0].status==='abaixo')seguranca=ordem[Math.min(2,ordem.indexOf(base)+1)];
 const motivos=[...(Number.isFinite(dir)?[`Confiança da diretoria ${dir}/100.`]:[]),...areas.filter(a=>!['indisponivel','amostra-curta','estavel','parcial','informativo'].includes(a.status)).map(a=>a.motivo)];
 return {versao:1,areas,seguranca,motivos,decisao:false};
}
