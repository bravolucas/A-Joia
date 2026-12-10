// F10.3 — favoritos de navegação. Preferência de interface guardada no
// navegador, por carreira (código do save); não entra no save nem no mundo.
export const LIMITE_FAVORITOS_F10=30;
const TIPOS=new Set(['jogador','clube','selecao','competicao']);
const chave=codigo=>'ajoia:favoritos-f10:'+codigo;
const valido=x=>x&&TIPOS.has(x.tipo)&&typeof x.nome==='string'&&x.nome.trim()&&(x.tipo!=='jogador'||x.id!=null&&String(x.id)!=='');
export const idFavoritoF10=x=>x.tipo+':'+(x.tipo==='jogador'?String(x.id):x.nome);
export function lerFavoritosF10(codigo,storage=globalThis.localStorage){
 if(!codigo||!storage)return [];
 try{const lista=JSON.parse(storage.getItem(chave(codigo))||'[]');return Array.isArray(lista)?lista.filter(valido).slice(0,LIMITE_FAVORITOS_F10):[];}catch{return [];}
}
export function alternarFavoritoF10(codigo,item,storage=globalThis.localStorage){
 const atual=lerFavoritosF10(codigo,storage);
 if(!codigo||!storage||!valido(item))return atual;
 const id=idFavoritoF10(item),existe=atual.some(x=>idFavoritoF10(x)===id);
 const novo=existe?atual.filter(x=>idFavoritoF10(x)!==id):[{tipo:item.tipo,nome:item.nome,...(item.tipo==='jogador'?{id:String(item.id)}:{})},...atual].slice(0,LIMITE_FAVORITOS_F10);
 try{storage.setItem(chave(codigo),JSON.stringify(novo));}catch{return atual;}
 return novo;
}
