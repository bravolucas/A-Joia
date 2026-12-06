// Uma situação por temporada, calculada a partir do estado salvo: sem rerrolagem.
import {rngExpress} from './motorAnual.js';
const situacoes=[
 {id:'vestiario',titulo:'O vestiário precisa de você',texto:'O treinador pede ajuda para unir o grupo.',opcoes:[
  {id:'liderar',nome:'Assumir a liderança',desc:'Mais moral e confiança, com pequena carga adicional.',treino:'equilibrio',moral:5,share:.035,risco:.015},
  {id:'individual',nome:'Focar no seu trabalho',desc:'Priorizar evolução individual, sem bônus de liderança.',treino:'evolucao',moral:0,share:0,risco:0}]},
 {id:'imprensa',titulo:'A pressão da imprensa',texto:'A atenção sobre sua carreira aumentou.',opcoes:[
  {id:'entrevista',nome:'Encarar os holofotes',desc:'Mais confiança e exposição, mas maior pressão.',treino:'equilibrio',moral:4,share:.025,risco:.01},
  {id:'discreto',nome:'Manter a discrição',desc:'Menos desgaste e atenção à recuperação.',treino:'preservar',moral:1,share:0,risco:0}]},
 {id:'espaco',titulo:'Disputa por espaço',texto:'Há concorrência pela titularidade.',opcoes:[
  {id:'competir',nome:'Intensificar os treinos',desc:'Maior oportunidade de minutos, com risco físico.',treino:'evolucao',moral:2,share:.06,risco:.025},
  {id:'paciencia',nome:'Respeitar a hierarquia',desc:'Menor desgaste e desenvolvimento equilibrado.',treino:'equilibrio',moral:2,share:0,risco:-.015}]},
 {id:'recuperacao',titulo:'Gestão do desgaste',texto:'A comissão sugere ajustar a carga de trabalho.',opcoes:[
  {id:'recuperar',nome:'Priorizar a recuperação',desc:'Menor risco de lesão, aceitando menos minutos.',treino:'preservar',moral:2,share:-.035,risco:-.025},
  {id:'sequencia',nome:'Manter a sequência',desc:'Mais minutos em campo, com risco de desgaste.',treino:'equilibrio',moral:0,share:.045,risco:.025}]},
 {id:'base',titulo:'Uma oportunidade de aprendizado',texto:'Um veterano do clube oferece acompanhamento.',opcoes:[
  {id:'mentoria',nome:'Aprender com o veterano',desc:'Foco na evolução e confiança.',treino:'evolucao',moral:4,share:0,risco:0},
  {id:'autonomia',nome:'Construir seu próprio caminho',desc:'Foco equilibrado e pequena vantagem de minutos.',treino:'equilibrio',moral:0,share:.025,risco:0}]},
 {id:'contrato',titulo:'Seu papel no projeto',texto:'A diretoria quer entender suas prioridades para o ano.',opcoes:[
  {id:'compromisso',nome:'Comprometer-se com a equipe',desc:'Mais confiança e participação, sem renovar automaticamente.',treino:'equilibrio',moral:5,share:.035,risco:0},
  {id:'carreira',nome:'Priorizar seu desenvolvimento',desc:'Maior foco na evolução individual.',treino:'evolucao',moral:0,share:0,risco:0}]}
];
export function situacaoExpress(estado){
 if(!estado?.perfil||estado.etapa!=='decisao')return null;
 const p=estado.perfil,ultima=estado.temporadas?.at(-1),recentes=new Set((estado.temporadas||[]).slice(-2).map(t=>t.situacao?.id));
 let pool=situacoes.filter(s=>!recentes.has(s.id)&&(s.id!=='base'||p.idade<=23)&&(s.id!=='recuperacao'||p.idade>=27||ultima?.lesao)&&(s.id!=='contrato'||p.idade>=18));
 if(!pool.length)pool=situacoes.filter(s=>!recentes.has(s.id));
 const rng=rngExpress(p.codigo+'|'+estado.ano+'|situacao-express');
 return pool[Math.floor(rng()*pool.length)];
}
export function resolverSituacaoExpress(estado,id){
 const s=situacaoExpress(estado),o=s?.opcoes.find(x=>x.id===id);
 return o?{id:s.id,titulo:s.titulo,opcao:o.id,nome:o.nome,treino:o.treino,moral:o.moral,share:o.share,risco:o.risco}:null;
}
