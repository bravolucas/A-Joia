// H3 — a decisão de cada amistoso da base. Uma situação por jogo, conforme a posição.
// O lance depende de um atributo já existente e só muda a nota do amistoso: não altera
// atributos, contrato nem estatística profissional.
const grupos={GOL:'gol',ZAG:'defesa',LD:'defesa',LE:'defesa',VOL:'defesa',MC:'meio',MEI:'meio',MD:'meio',ME:'meio',ALD:'meio',ALE:'meio'};
const s=(id,nome,atributo,sim,nao,efeito=null)=>({id,nome,atributo,sim,nao,efeito});
const LANCES={
 gol:[
  {texto:'Bola na área, os 40 do segundo tempo. O atacante chega junto.',opcoes:[s('segura','Ficar na linha','defesa','Você esperou a cabeçada e segurou firme.','Você ficou preso no gol e a bola passou perto.'),s('ousada','Sair no soco','fisico','Você saiu forte e afastou o perigo.','Você saiu mal e o time correu risco.')]},
  {texto:'O atacante aparece sozinho na sua frente.',opcoes:[s('segura','Fechar o ângulo','defesa','Ângulo fechado, defesa com as pernas.','O chute passou por baixo.'),s('ousada','Sair nos pés dele','fisico','Você tomou a bola nos pés do atacante.','Ele tocou antes da sua chegada.')]},
  {texto:'Observadores na arquibancada. O time sai jogando com você.',opcoes:[s('segura','Tocar no zagueiro','passe','Saída limpa, jogo controlado.','Passe curto demais e aperto na área.'),s('ousada','Lançar o ponta','passe','Lançamento perfeito, ataque na cara do gol.','A bola foi direto para o rival.')]},
 ],
 defesa:[
  {texto:'O ponta rival vem em velocidade para cima de você.',opcoes:[s('segura','Cercar e esperar ajuda','defesa','Você cercou e o ponta voltou a bola.','Ele cortou para dentro e finalizou.'),s('ousada','Dar o bote','defesa','Bote certeiro e aplausos do banco.','O bote falhou e ele passou.')]},
  {texto:'A bola sobra com você e o meio está livre.',opcoes:[s('segura','Passar curto','passe','Passe simples e time organizado.','Passe fraco, contra-ataque rival.'),s('ousada','Arrancar com a bola','fisico','Você rompeu duas linhas e criou a chance.','Você perdeu a bola longe da sua posição.')]},
  {texto:'Escanteio no último minuto, com observadores na arquibancada.',opcoes:[s('segura','Ficar na sobra','defesa','Você cortou o contra-ataque.','A sobra escapou de você.'),s('ousada','Subir para cabecear','fisico','Você subiu mais que todos: gol!','A bola passou por cima e você voltou atrasado.','gol')]},
 ],
 meio:[
  {texto:'Você recebe de costas, com marcação forte.',opcoes:[s('segura','Tocar de primeira','passe','De primeira, e o time respirou.','O toque saiu curto.'),s('ousada','Girar sobre o marcador','drible','Giro perfeito, caminho aberto.','Você foi desarmado.')]},
  {texto:'O atacante corre nas costas da zaga.',opcoes:[s('segura','Manter a posse','passe','Posse mantida, jogo controlado.','Você demorou e perdeu a posse.'),s('ousada','Enfiar a bola','passe','Passe entre as linhas: assistência!','A zaga cortou o passe.','assistencia')]},
  {texto:'Falta na entrada da área, com observadores na arquibancada.',opcoes:[s('segura','Cruzar na área','passe','Cruzamento perigoso, a zaga sofreu.','A bola parou na barreira.'),s('ousada','Bater direto','passe','No ângulo: gol!','Por cima do gol.','gol')]},
 ],
 ataque:[
  {texto:'Você recebe na ponta da área, com um marcador.',opcoes:[s('segura','Tocar para quem chega','passe','Boa leitura, a jogada seguiu.','O passe saiu atrás do companheiro.'),s('ousada','Partir para cima','drible','Drible curto e espaço aberto.','O marcador ficou com a bola.')]},
  {texto:'Cruzamento na sua direção.',opcoes:[s('segura','Dominar e proteger','fisico','Você segurou a bola e ganhou a falta.','O domínio escapou.'),s('ousada','Bater de primeira','finalizacao','De primeira, sem chance: gol!','O chute subiu demais.','gol')]},
  {texto:'Último ataque, com observadores na arquibancada.',opcoes:[s('segura','Servir o companheiro','passe','Você serviu e ele marcou: assistência!','O passe foi interceptado.','assistencia'),s('ousada','Decidir sozinho','finalizacao','Chute colocado no canto: gol!','O goleiro defendeu.','gol')]},
 ],
};
export function lanceBaseH3(posicao,rodada){return LANCES[grupos[posicao]||'ataque'][rodada-1]||null;}
export function chanceLanceBaseH3(opcao,valor){
 const v=Number.isFinite(valor)?valor:45;
 return opcao.id==='ousada'?Math.max(.25,Math.min(.7,.25+(v-35)*.0125)):Math.max(.65,Math.min(.9,.65+(v-35)*.008));
}
export function resolverLanceBaseH3({posicao,rodada,escolha,atributos,sorteio}){
 const opcao=lanceBaseH3(posicao,rodada)?.opcoes.find(o=>o.id===escolha);
 if(!opcao||!Number.isFinite(sorteio))return null;
 const sucesso=sorteio<chanceLanceBaseH3(opcao,atributos?.[opcao.atributo]);
 const ajuste=opcao.id==='ousada'?(sucesso?14:-8):(sucesso?3:-4);
 return {escolha:opcao.id,sucesso,ajuste,texto:sucesso?opcao.sim:opcao.nao,efeito:sucesso?opcao.efeito:null};
}
