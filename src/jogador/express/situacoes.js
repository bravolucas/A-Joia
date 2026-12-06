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
// V6: situações ligadas à trajetória, não apenas variações de treinamento.
const novasSituacoes=[
 {id:'estreia',titulo:'A primeira oportunidade',texto:'A comissão quer testar você na equipe principal.',opcoes:[
  {id:'aproveitar',nome:'Aceitar o desafio',desc:'Disputar minutos imediatamente, com maior desgaste.',treino:'equilibrio',moral:4,share:.10,risco:.035},
  {id:'formacao',nome:'Consolidar a formação',desc:'Menos minutos agora, mais desenvolvimento técnico.',treino:'evolucao',moral:1,share:-.035,risco:-.01}]},
 {id:'novo_clube',titulo:'Uma camisa nova',texto:'Você precisa conquistar espaço no novo clube.',opcoes:[
  {id:'integrar',nome:'Integrar-se ao grupo',desc:'Aumentar confiança e oportunidades sem forçar o físico.',treino:'equilibrio',moral:6,share:.045,risco:0},
  {id:'provar',nome:'Provar seu valor nos treinos',desc:'Evoluir mais e disputar minutos, com risco de lesão.',treino:'evolucao',moral:1,share:.08,risco:.04}]},
 {id:'rebaixamento',titulo:'Reconstrução após a queda',texto:'A torcida espera uma resposta depois do rebaixamento.',opcoes:[
  {id:'responsabilidade',nome:'Assumir a responsabilidade',desc:'Mais presença e confiança, aceitando maior desgaste.',treino:'equilibrio',moral:7,share:.08,risco:.03},
  {id:'recomecar',nome:'Reconstruir sem pressa',desc:'Preservar o físico e reduzir a pressão.',treino:'preservar',moral:3,share:-.025,risco:-.025}]},
 {id:'campeao',titulo:'Depois da glória',texto:'O clube quer que você mantenha o nível da última conquista.',opcoes:[
  {id:'buscar_mais',nome:'Buscar uma temporada ainda melhor',desc:'Mais evolução e minutos, com maior carga física.',treino:'evolucao',moral:3,share:.06,risco:.035},
  {id:'consistencia',nome:'Priorizar consistência',desc:'Manter confiança e proteger o rendimento a longo prazo.',treino:'preservar',moral:5,share:0,risco:-.02}]},
 {id:'retorno',titulo:'De volta após a lesão',texto:'O departamento médico recomenda cuidado na retomada.',opcoes:[
  {id:'gradual',nome:'Retornar gradualmente',desc:'Reduzir risco de nova lesão, aceitando menos minutos.',treino:'preservar',moral:3,share:-.065,risco:-.055},
  {id:'retomar',nome:'Disputar a titularidade',desc:'Buscar mais jogos, com maior risco de recaída.',treino:'equilibrio',moral:2,share:.075,risco:.055}]},
 {id:'veterano',titulo:'O peso da experiência',texto:'Os jovens do elenco procuram sua orientação.',opcoes:[
  {id:'mentor',nome:'Assumir a mentoria',desc:'Preservar o físico e ganhar confiança do grupo.',treino:'preservar',moral:7,share:-.025,risco:-.02},
  {id:'protagonista',nome:'Continuar como protagonista',desc:'Disputar mais minutos, aceitando o desgaste.',treino:'equilibrio',moral:3,share:.08,risco:.04}]},
 {id:'selecao',titulo:'Ano de Copa do Mundo',texto:'A temporada é uma oportunidade de mostrar serviço antes da convocação.',opcoes:[
  {id:'ritmo',nome:'Buscar ritmo de jogo',desc:'Disputar mais minutos no clube, com maior carga.',treino:'equilibrio',moral:3,share:.07,risco:.03},
  {id:'chegar_bem',nome:'Priorizar a condição física',desc:'Reduzir risco de lesão sem garantir convocação.',treino:'preservar',moral:2,share:-.02,risco:-.035}]}
];
function poolV6(estado,recentes){
 const p=estado.perfil,u=estado.temporadas?.at(-1);
 const transferiu=estado.transferencias?.at(-1)?.ano===estado.ano&&!!estado.transferencias.at(-1).origem;
 const prioridades=[];
 if(!u)prioridades.push('estreia');
 if(u?.lesao)prioridades.push('retorno');
 if(transferiu)prioridades.push('novo_clube');
 if(u?.acesso==='Rebaixamento'&&!transferiu)prioridades.push('rebaixamento');
 if(u?.titulos?.length&&!transferiu)prioridades.push('campeao');
 if(p.idade>=32)prioridades.push('veterano');
 if(estado.ano%4===2&&p.idade>=18)prioridades.push('selecao');
 const especiais=prioridades.filter(id=>!recentes.has(id)).map(id=>novasSituacoes.find(s=>s.id===id));
 return especiais;
}
export function situacaoExpress(estado){
 if(!estado?.perfil||estado.etapa!=='decisao')return null;
 const p=estado.perfil,ultima=estado.temporadas?.at(-1),recentes=new Set((estado.temporadas||[]).slice(-2).map(t=>t.situacao?.id));
 let pool=situacoes.filter(s=>!recentes.has(s.id)&&(s.id!=='base'||p.idade<=23)&&(s.id!=='recuperacao'||p.idade>=27||ultima?.lesao)&&(s.id!=='contrato'||p.idade>=18));
 if(!pool.length)pool=situacoes.filter(s=>!recentes.has(s.id));
 const rng=rngExpress(p.codigo+'|'+estado.ano+'|situacao-express');
 if(estado.situacoesVersao===2){const especiais=poolV6(estado,recentes);if(especiais.length)return especiais[Math.floor(rng()*especiais.length)];}
 return pool[Math.floor(rng()*pool.length)];
}
export function resolverSituacaoExpress(estado,id){
 const s=situacaoExpress(estado),o=s?.opcoes.find(x=>x.id===id);
 return o?{id:s.id,titulo:s.titulo,opcao:o.id,nome:o.nome,treino:o.treino,moral:o.moral,share:o.share,risco:o.risco}:null;
}
