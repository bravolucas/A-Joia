import LZString from 'lz-string';
// One compressed archive per competition. IDs rather than names survive transfers.
export const chaveLances=j=>JSON.stringify([j.casa,j.fora,j.golsCasa,j.golsFora,j.rodada||j.fase||'']);
export function compactarLances(registros){return LZString.compressToUTF16(JSON.stringify(registros));}
export function indexarLances(edicao){
 if(!edicao?.lancesAtletas)return null;
 const mapa=new Map();
 const registros=JSON.parse(LZString.decompressFromUTF16(edicao.lancesAtletas)||'[]');
 for(const [chave,lados] of registros){if(!mapa.has(chave))mapa.set(chave,[]);mapa.get(chave).push(lados);}
 return mapa;
}
export function retirarLances(mapa,jogo){return mapa?.get(chaveLances(jogo))?.shift()||null;}
export function atuacaoDoAtleta(ficha,id){
 if(!ficha?.ids.includes(String(id)))return null;
 return {gols:ficha.gols.filter(g=>g[0]===String(id)).length,assistencias:ficha.gols.filter(g=>g[1]===String(id)).length,defesas:ficha.goleiro?.[0]===String(id)?ficha.goleiro[1]:null,cleanSheets:ficha.goleiro?.[0]===String(id)?ficha.goleiro[2]:null,nota:null};
}
