// F9.4: dados efetivamente registrados da formação; não é meta nem nota da diretoria.
const valido=n=>Number.isInteger(n)&&n>=0;
export function diagnosticoFormacaoF9(academia,ano){
 if(!academia||!Number.isInteger(ano)||academia.ultimoAno!==ano)return null;
 const estrutura=valido(academia.estrutura)&&academia.estrutura<=100?academia.estrutura:null;
 const candidatos=Array.isArray(academia.candidatos)?new Set(academia.candidatos.filter(p=>p?.id!=null&&String(p.id)!=='').map(p=>String(p.id))).size:null;
 const inicio=ano-2;
 const porAno=Array.isArray(academia.promocoes)?[inicio,inicio+1,ano].map(a=>({ano:a,total:new Set(academia.promocoes.filter(p=>p?.ano===a&&p.id!=null&&String(p.id)!=='').map(p=>String(p.id))).size})):null;
 // O arquivo de promoções é limitado: reportar registros, nunca uma taxa de sucesso.
 const p=academia.projetoEstrutura;
 const projeto=p&&valido(p.alvo)&&p.alvo<=100&&Number.isInteger(p.anoConclusao)&&p.anoConclusao>=ano?{alvo:p.alvo,anoConclusao:p.anoConclusao}:null;
 return {estrutura,candidatos,promocoesRegistradas:porAno,projeto};
}
export function areaFormacaoF9(d){
 const f=d?.formacao;
 if(!f)return {area:'desenvolvimento',status:'indisponivel',motivo:'Dados da academia da temporada não disponíveis.'};
 const partes=[];
 if(f.estrutura!==null)partes.push('Estrutura '+f.estrutura+'/100');
 if(f.candidatos!==null)partes.push(f.candidatos+' jovens na academia');
 if(f.promocoesRegistradas)partes.push('promoções registradas: '+f.promocoesRegistradas.map(p=>p.ano+': '+p.total).join(', '));
 if(f.projeto)partes.push('melhoria para '+f.projeto.alvo+'/100 prevista para '+f.projeto.anoConclusao);
 return {area:'desenvolvimento',status:partes.length?'informativo':'indisponivel',motivo:partes.length?partes.join(' · ')+'. Sem meta de formação pactuada.':'Dados de formação incompletos.'};
}
