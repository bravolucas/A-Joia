// Biblioteca de poses; arquivos opcionais até a inclusão do pacote WebP.
export const POSES_CINEMATICAS = Object.freeze({
  neutro: ['jogador-neutro'],
  gratidao: ['mao-no-peito','aplausos'],
  determinacao: ['determinacao'],
  provocacao: ['silencio'],
  drible: ['conducao-bola','drible-lateral'],
  capitania: ['conducao-capitao'],
  saudacao: ['saudacao-agasalho'],
  'gala-decepcao': ['gala-decepcao'],
  apresentacao: ['apresentacao-camisa'],
  comemoracao: ['vitoria','vitoria-ajoelhado','corrida-comemoracao'],
  decepcao: ['derrota','frustracao-maos-cabeca'],
  despedida: ['despedida-chuteiras','aplausos'],
  aposentadoria: ['despedida-chuteiras'],
  gol: ['gol-deslizando','corrida-comemoracao'],
  treino: ['treino-concentracao'],
  recuperacao: ['reabilitacao'],
  treinador: ['treinador-prancheta'],
  gala: ['gala-neutro','gala-aceno','gala-confianca'],
  'premio-1': ['bola-ouro-a'],
  'premio-2': ['gala-segundo-lugar','gala-aplausos'],
  'premio-3': ['gala-aplausos','gala-gratidao'],
});
// A carta pode fixar um retrato individual da mesma identidade visual.
// Não inclui o modelo B nem poses sem recorte editorial calibrado.
export const RETRATOS_CARTA=Object.freeze([
 ['jogador-neutro','Retrato oficial','Retratos'],
 ['determinacao','Determinação','Retratos'],
 ['mao-no-peito','Mão no peito','Retratos'],
 ['aplausos','Aplausos','Retratos'],
 ['silencio','Silêncio','Retratos'],
 ['saudacao-agasalho','Saudação','Retratos'],
 ['treino-concentracao','Concentração no treino','Retratos'],
 ['apresentacao-camisa','Apresentação no clube','Em campo'],
 ['conducao-bola','Condução de bola','Em campo'],
 ['conducao-capitao','Capitão em campo','Em campo'],
 ['drible-lateral','Drible lateral','Em campo'],
 ['vitoria','Vitória','Comemorações'],
 ['vitoria-ajoelhado','Vitória de joelhos','Comemorações'],
 ['corrida-comemoracao','Corrida de comemoração','Comemorações'],
 ['gol-deslizando','Comemoração de gol','Comemorações'],
 ['derrota','Após a derrota','Retratos'],
 ['gala-neutro','Retrato de terno','Cerimônia'],
 ['gala-aceno','Aceno de terno','Cerimônia'],
 ['gala-confianca','Confiança de terno','Cerimônia'],
 ['gala-aplausos','Aplausos de terno','Cerimônia'],
 ['gala-gratidao','Gratidão de terno','Cerimônia'],
 ['gala-segundo-lugar','Vice-premiação','Cerimônia'],
 ['gala-decepcao','Expressão séria de terno','Cerimônia']
]);
export function escolherPose(pose, arquivos, semente='') {
  if(typeof pose==='string'&&pose.startsWith('carta:')){
    const id=pose.slice(6);
    return RETRATOS_CARTA.some(([v])=>v===id)&&typeof arquivos[id]==='string'&&arquivos[id]?arquivos[id]:null;
  }
  // Seleção explícita de retrato: apenas arquivos do modelo original.
  const escolhido=typeof pose==='string'&&pose.startsWith('arquivo:')?pose.slice(8):null;
  if(escolhido)return IDS_BIBLIOTECA.includes(escolhido)&&!escolhido.endsWith('-b')&&typeof arquivos[escolhido]==='string'?arquivos[escolhido]:null;
  const disponiveis=(POSES_CINEMATICAS[pose]||[]).filter(id=>typeof arquivos[id]==='string'&&arquivos[id]);
  if (!disponiveis.length) return null;
  const hash=[...String(semente)].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,7);
  return arquivos[disponiveis[hash%disponiveis.length]];
}
export const posePremiacao=pos=>[1,2,3].includes(pos)?'premio-'+pos:null;

// Variantes B pertencem a outro modelo visual; não misturar rostos pelo resultado.
export const POSES_MODELO_B = Object.freeze({gala:['gala-celebracao-b'],'premio-1':['bola-ouro-b','bola-ouro-euforia-b']});
export const IDS_BIBLIOTECA = Object.freeze(["aplausos","apresentacao-camisa","bola-ouro-a","bola-ouro-b","bola-ouro-euforia-b","conducao-bola","conducao-capitao","corrida-comemoracao","derrota","despedida-chuteiras","determinacao","drible-lateral","frustracao-maos-cabeca","gala-aceno","gala-aplausos","gala-celebracao-b","gala-confianca","gala-decepcao","gala-gratidao","gala-neutro","gala-segundo-lugar","gol-deslizando","jogador-neutro","mao-no-peito","reabilitacao","saudacao-agasalho","silencio","treinador-prancheta","treino-concentracao","vitoria-ajoelhado","vitoria"]);

/** Não substitui as despedidas com animações de gestos já existentes. */
export function poseTransicaoCarreira({primeiroDia=false,tipo}={}){
 if(primeiroDia)return 'saudacao';
 if(tipo==='aposentadoria')return 'aposentadoria';
 return null;
}
