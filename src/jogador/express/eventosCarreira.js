// Decisões situacionais do Express. Derivadas do save: recarregar não troca o evento.
// As opções têm efeitos concretos, limitados à temporada; não exigem uma tela adicional.
import {rngExpress} from './motorAnual.js';
import {papelExpress} from './atleta.js';
const opcao=(id,nome,desc,treino,efeitos={})=>({id,nome,desc,treino,efeitos});
const eventos={
 estreia:{titulo:'O primeiro ano profissional',texto:'O treinador quer saber como você vai conquistar seu espaço.',opcoes:[
  opcao('espaco','Brigar por minutos','Mais oportunidades, com maior desgaste.','equilibrio',{share:.10,risco:.025}),
  opcao('aprender','Aprender com os veteranos','Menos pressão, mais desenvolvimento.','evolucao',{share:-.03,moral:3}),
  opcao('calma','Construir confiança aos poucos','Menor risco físico.','preservar',{risco:-.02,moral:4})]},
 reserva:{titulo:'Pouco espaço no elenco',texto:'Você precisa provar que merece uma oportunidade no time.',opcoes:[
  opcao('disputar','Disputar a titularidade','Mais minutos possíveis, com maior desgaste.','equilibrio',{share:.14,risco:.04}),
  opcao('paciencia','Aceitar a rotação','Proteja o físico e evolua sem pressa.','evolucao',{share:.03,moral:4}),
  opcao('conversar','Conversar com o treinador','Busque confiança e uma oportunidade.','equilibrio',{share:.07,moral:6})]},
 recuperacao:{titulo:'Volta após a lesão',texto:'A temporada anterior deixou marcas. Como lidar com a recuperação?',opcoes:[
  opcao('recuperar','Priorizar recuperação','Menos risco de nova lesão, menos minutos.','preservar',{risco:-.05,share:-.05,moral:4}),
  opcao('arriscar','Voltar com intensidade','Mais participação, mas risco maior.','equilibrio',{risco:.10,share:.12}),
  opcao('gradual','Retornar gradualmente','Reencontre a forma com cautela.','equilibrio',{risco:-.025,moral:3})]},
 destaque:{titulo:'O peso das expectativas',texto:'Depois de uma boa temporada, o clube espera que você assuma mais responsabilidade.',opcoes:[
  opcao('liderar','Assumir a responsabilidade','Mais confiança e participação.','equilibrio',{moral:6,share:.04}),
  opcao('decidir','Ser protagonista','Mais impacto ofensivo, com maior pressão.','ataque',{risco:.025,producao:.10}),
  opcao('regular','Manter a regularidade','Preserve energia para a temporada longa.','preservar',{risco:-.02})]},
 veterano:{titulo:'A experiência tem um preço',texto:'Com o passar dos anos, o corpo exige cuidados. Escolha como prolongar sua carreira.',opcoes:[
  opcao('gerir','Gerenciar a carga','Menos desgaste e queda física.','preservar',{risco:-.035,share:-.03}),
  opcao('lideranca','Liderar pelo exemplo','Mais confiança e espaço no elenco.','equilibrio',{moral:6,share:.05}),
  opcao('tudo','Dar tudo em campo','Mais minutos, com risco elevado.','equilibrio',{share:.10,risco:.06})]},
 pressao:{titulo:'Uma temporada para dar a volta por cima',texto:'O desempenho recente ficou abaixo das expectativas. Você precisa reagir.',opcoes:[
  opcao('foco','Redobrar o trabalho','Maior desenvolvimento, com desgaste.','evolucao',{risco:.03,share:.04}),
  opcao('reset','Recuperar a confiança','Trabalhe a parte mental e a regularidade.','equilibrio',{moral:9}),
  opcao('proteger','Evitar sobrecarga','Menor risco físico.','preservar',{risco:-.02})]},
 adaptacao:{titulo:'Um novo vestiário',texto:'Você acabou de trocar de clube. A adaptação pode definir seu primeiro ano.',opcoes:[
  opcao('integrar','Integrar-se ao grupo','Mais confiança e chances de jogar.','equilibrio',{moral:6,share:.06}),
  opcao('mostrar','Mostrar serviço imediatamente','Mais participação, maior desgaste.','evolucao',{share:.11,risco:.04}),
  opcao('observar','Adaptar-se com calma','Menor risco físico.','preservar',{risco:-.02,moral:3})]},
 revelacao:{titulo:'O futebol começou a notar você',texto:'Sua fase positiva abre novas possibilidades. Como aproveitar esse momento?',opcoes:[
  opcao('consolidar','Consolidar a evolução','Transforme a boa fase em desenvolvimento.','evolucao',{moral:4,share:.04}),
  opcao('ousar','Arriscar mais em campo','Busque protagonismo, aceitando maior desgaste.','ataque',{risco:.03,producao:.12}),
  opcao('constante','Manter os pés no chão','Proteja o físico e mantenha a confiança.','preservar',{moral:5})]},
 crise:{titulo:'O futebol está difícil',texto:'A fase ruim ameaça seu espaço. É hora de reagir.',opcoes:[
  opcao('reconstruir','Reconstruir a confiança','Trabalhe a confiança para sair da má fase.','equilibrio',{moral:12,share:.03}),
  opcao('intensificar','Intensificar o trabalho','Busque evolução com maior desgaste.','evolucao',{risco:.045}),
  opcao('descansar','Reduzir a carga','Evite agravar o desgaste físico.','preservar',{risco:-.03,moral:3})]},
 oportunidade:{titulo:'A oportunidade de se firmar',texto:'A comissão técnica está observando sua evolução nesta temporada.',opcoes:[
  opcao('crescer','Trabalhar para evoluir','Mais desenvolvimento.','evolucao',{risco:.015}),
  opcao('constancia','Buscar regularidade','Mais confiança e participação.','equilibrio',{moral:4,share:.06}),
  opcao('ritmo','Controlar o ritmo','Menos risco de desgaste.','preservar',{risco:-.025})]}
};
export function eventoCarreiraExpress(estado,clube){
 const p=estado.perfil,ultima=estado.temporadas?.at(-1),rng=rngExpress(p.codigo+'|'+estado.ano+'|decisao-contextual');
 const papel=papelExpress(p.ovr,clube.forca,p.idade);
 let id;
 if(!ultima)id='estreia';
 else if(ultima.lesao)id='recuperacao';
 else if(ultima.clube!==estado.clube)id='adaptacao';
 else{
  const candidatos=['oportunidade'];
  if(p.forma>=1.4)candidatos.push('revelacao','revelacao');
  if(p.forma<=-1.4)candidatos.push('crise','crise');
  if(papel.share<=.60)candidatos.push('reserva','reserva');
  if(ultima.nota<6.7)candidatos.push('pressao','pressao');
  if(ultima.nota>=7.2||ultima.titulos?.length)candidatos.push('destaque','destaque');
  if(p.idade>=30)candidatos.push('veterano','veterano');
  const diferentes=candidatos.filter(x=>x!==ultima.eventoCarreira?.id);
  const pool=diferentes.length?diferentes:candidatos;
  id=pool[Math.floor(rng()*pool.length)];
 }
 const evento=eventos[id];
 return {id,...evento,opcoes:evento.opcoes.filter(o=>p.posicao!=='GOL'||o.treino!=='ataque')};
}
