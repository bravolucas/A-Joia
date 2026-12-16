import {perfilInstitucionalClube} from './perfilInstitucional.js';
import {credenciaisProfissionaisF11} from './credenciaisProfissionaisF11.js';
import {relatorioAtividadesF11} from './atividadesProfissionaisF11.js';
import {relatorioPromocoesF11} from './aproveitamentoBaseF11.js';
import {relatorioReforcosF11} from './aproveitamentoReforcosF11.js';
import {relatorioFluxoF11} from './fluxoMercadoF11.js';
import {temporadasMeritoHistoria} from './mercadoProfissionalV2.js';
// Entrevista consultiva: usa evidências registradas, sem alterar risco, salário,
// vagas, exigências ou promessas do motor. Perfis institucionais são fictícios.
const perguntas={
 formador:'Como pretende integrar os jovens ao elenco profissional?',
 competitivo:'Como pretende responder à pressão por resultados imediatos?',
 vendedor:'Como pretende reforçar o elenco e valorizar os atletas?',
 economico:'Como pretende administrar os recursos disponíveis?',
 ambicioso:'Como pretende conduzir a evolução esportiva deste projeto?',
 tradicional:'Como pretende preservar a continuidade do trabalho?'
};
export function entrevistaContextualF11(t,p){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||typeof p?.nome!=='string'||!p.nome.trim())return null;
 const real=(Array.isArray(t.propostas)?t.propostas:[]).find(x=>x.nome===p.nome);if(!real)return null;p=real;
 const selecao=p.tipo==='selecao',perfil=selecao?null:perfilInstitucionalClube(p.nome);
 const anos=[...new Map(temporadasMeritoHistoria(t).filter(a=>!a.pediuDemissao&&!a.avaliacaoSelecaoPendente&&a.ano<=t.ano&&typeof a.clube==='string'&&a.clube.trim()).map(a=>[JSON.stringify([a.ano,a.clube,a.tipoEquipe==='selecao'?'selecao':'clube']),a])).values()],cred=credenciaisProfissionaisF11(t),ativ=relatorioAtividadesF11(t),base=relatorioPromocoesF11(t),ref=relatorioReforcosF11(t),fin=relatorioFluxoF11(t);
 const mercados=anos.filter(a=>a.liga===p.liga&&(a.tipoEquipe==='selecao')===selecao);
 const evidencia={campanhas:anos.length,mesmaLiga:typeof p.liga==='string'&&p.liga?mercados.length:null,credencial:cred?.niveis.find(x=>x.id===cred.atual)?.nome??null,promocoes:ativ?.anosRegistrados?ativ.totais['promocao-base']:null,jovensUtilizados:base?.total?base.utilizados:null,jovensAcompanhados:base?.total||null,reforcosUtilizados:ref?.total?ref.utilizados:null,reforcosAcompanhados:ref?.total||null,operacoesDocumentadas:fin?.total?fin.documentadas:null,operacoesFinanceiras:fin?.total||null};
 const questao=selecao?'Como pretende preparar a seleção para os próximos compromissos?':perguntas[perfil.id];
 return {versao:1,prioridade:selecao?'Preparação da seleção':perfil.prioridade,perfil:perfil?.id??'selecao',pergunta:questao,evidencia,respostas:{
 prudente:'Quero assumir o projeto e trabalhar com os objetivos apresentados.',
 salario:'Estou interessado no projeto, mas gostaria de negociar a remuneração.',
 ambicioso:'Quero assumir uma meta esportiva mais exigente e negociar as condições.'
 }};
}
