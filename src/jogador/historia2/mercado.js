// H8: comparar exclusivamente diagnósticos oficiais do mercado.
const num=x=>Number.isFinite(x)?x:null;
export function compararDestinosH8(c,catalogo,nomes,diagnosticar){
 if(!c||!Array.isArray(catalogo)||!Array.isArray(nomes)||typeof diagnosticar!=='function')return [];
 const clubes=new Map(catalogo.filter(x=>typeof x?.nome==='string'&&x.nome.trim()).map(x=>[x.nome,x])),vistos=new Set();
 const resultado=[];
 for(const nome of nomes){
  if(typeof nome!=='string'||vistos.has(nome)||!clubes.has(nome)||nome===c.clubeNome||nome===c.emprestimo?.destino)continue;
  vistos.add(nome);const clube=clubes.get(nome),a=diagnosticar(nome);
  if(!a)continue;
  const contatos=(Array.isArray(c.sondagensEmpresario)?c.sondagensEmpresario:[]).filter(s=>s?.clube===nome&&Number.isInteger(s.ano)&&s.ano<=c.ano);
  const contato=contatos.filter(s=>s.ano===c.ano).at(-1)||contatos.filter(s=>s.ano===c.ano-1&&s.status==='positivo').at(-1);
  resultado.push({clube:nome,pais:clube.pais,liga:clube.ligaNome,forca:num(clube.forca),distancia:num(a.distancia),
   concorrencia:a.concorrencia??null,concorrente:a.melhor?.nome??null,ovrConcorrente:num(a.qualidadeConcorrente),custo:num(a.custo),
   verba:num(a.investimentoMaximo),caixaConhecido:a.caixaConhecido===true,semVerba:a.semVerba===true,
   sondagem:contato?.status??null});
  if(resultado.length===3)break;
 }
 return resultado;
}
// O retorno de onAcao é uma promessa de gravação confirmada.
// Não transformar false/undefined em sucesso.
export async function confirmarAcaoMercadoH8(acao,tipo,valor){
 if(typeof acao!=='function')throw Error('Ação indisponível.');
 const confirmado=await acao(tipo,valor);
 if(confirmado!==true)throw Error('Não foi possível confirmar a gravação. Confira o estado da carreira e tente novamente.');
 return tipo==='retornos'?'Respostas registradas.':tipo==='negociarSondagem'?'Propostas da janela consultadas.':'Pedido de sondagem registrado.';
}

 // H8: comparação de condições efetivamente recebidas, sem inventar valores.
export function compararContratosH8(ofertas){
 if(!Array.isArray(ofertas))return [];
 return ofertas.filter(o=>typeof o?.clube==='string'&&o.clube.trim()).map(o=>{
  const salario=Number.isFinite(o.salario)&&o.salario>=0?o.salario:null;
  const meses=Number.isInteger(o.meses)&&o.meses>0?o.meses:null;
  const luvas=Number.isFinite(o.luvas)&&o.luvas>=0?o.luvas:null;
  return {clube:o.clube,salario,meses,luvas,funcao:typeof o.funcao==='string'?o.funcao:null,valorGarantido:salario!==null&&meses!==null&&luvas!==null?salario*meses+luvas:null};
 });
}
