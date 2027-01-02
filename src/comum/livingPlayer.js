// Perfis de presença visual: não alteram estado de carreira nem escolhem resultados.
const perfis = Object.freeze({
 'central-bracos-cruzados':'calmo',
 'central-maos-na-cintura':'calmo',
 'central-sorriso':'positivo',
 'central-pensativo':'reflexao',
 'central-punho-no-peito':'positivo',
 'central-decepcao':'reflexao',
 'central-munhequeira':'preparo',
 'central-bola':'preparo',
 'central-capitao':'calmo',
 'central-sobre-o-ombro':'reflexao',
 'central-treinamento':'preparo',
 'central-contrato':'reflexao'
});
export const movimentoLiving = pose => Object.hasOwn(perfis,pose)?perfis[pose]:null;
export const ESTUDIO_LIVING = Object.freeze([
 ['','Retrato'],['central-bracos-cruzados','Pose oficial'],
 ['central-maos-na-cintura','Mãos na cintura'],['central-sorriso','Sorriso'],
 ['central-pensativo','Reflexão'],['central-punho-no-peito','Orgulho'],
 ['central-decepcao','Decepção'],['central-munhequeira','Preparação'],
 ['central-bola','Com bola'],['central-capitao','Capitão'],
 ['central-sobre-o-ombro','Costas'],['central-treinamento','Treino'],
 ['central-contrato','Documentos']
].map(Object.freeze));

// O quadro intermediário é exclusivo de duas poses adjacentes; nunca revela
// resultados, nem é reproduzido se a aparência/clube mudarem durante a transição.
export const QUADRO_BRACOS='central-transicao-bracos';
export function transicaoLiving(origem,destino){
 return ((origem==='central-sorriso'&&destino==='central-bracos-cruzados')||
 (origem==='central-bracos-cruzados'&&destino==='central-sorriso'))?QUADRO_BRACOS:null;
}
