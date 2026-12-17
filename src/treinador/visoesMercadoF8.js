// F8: atalhos de pesquisa exclusivos. Não prometem que uma negociação será aceita.
export const VISOES_MERCADO_F8=Object.freeze([
 {id:'todos',nome:'Todos os jogadores',descricao:'Cadastro profissional mundial'},
 {id:'livres',nome:'Agentes livres',descricao:'Sem clube e contrato zero'},
 {id:'emprestimos',nome:'Empréstimos',descricao:'Candidatos à cessão profissional'},
 {id:'vencimentos',nome:'Contratos a vencer',descricao:'Vínculos de um ano restante'},
 {id:'observados',nome:'Lista de observação',descricao:'Atletas acompanhados'}
].map(Object.freeze));
export function filtrosVisaoMercadoF8(visao){
 return {somenteLivres:visao==='livres',somenteEmprestaveis:visao==='emprestimos',apenasObservados:visao==='observados'};
}
// A consulta geral continua responsável por relatórios, orçamento e aptidões.
// Contratos a vencer não são pré-contratos automaticamente negociáveis.
export function selecionarVisaoMercadoF8(linhas=[],visao='todos'){
 if(visao==='livres')return linhas.filter(j=>!j.clube&&!j.emprestado&&j.contrato===0);
 if(visao==='vencimentos')return linhas.filter(j=>!!j.clube&&!j.emprestado&&j.contrato===1);
 if(visao==='observados')return linhas.filter(j=>j.observado===true);
 return linhas;
}
