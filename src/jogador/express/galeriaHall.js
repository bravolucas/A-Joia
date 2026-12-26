import {familiaCarta} from './cartas.js';
const num=v=>Number.isFinite(v)?v:0;
const texto=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
export function filtrarCarreirasHall(carreiras,{filtro='todas',ordem='pico',busca=''}={}){
 const q=texto(busca).trim();
 const campo=['pico','temporadas','titulos','premios','fim'].includes(ordem)?ordem:'pico';
 return carreiras.filter(c=>(filtro==='todas'||(filtro==='encerradas'?c.encerrada:!c.encerrada))&&(!q||texto([c.nome,c.nac,c.posicao,...(c.clubes||[]),...(c.tecnico?.clubes||[]),...(c.tecnico?.selecoes||[])].join(' ')).includes(q)))
 .sort((a,b)=>num(b[campo])-num(a[campo])||num(b.pico)-num(a.pico)||String(a.id).localeCompare(String(b.id)));
}
export function filtrarCartasHall(cartas,{categoria='todas',ordem='recente',clube=''}={}){
 const lista=cartas.filter(c=>(!clube||c.clube===clube)&&(categoria==='todas'||(categoria==='niveis'?!c.edicao:categoria==='especiais'?!!c.edicao:categoria.startsWith('familia:')?familiaCarta(c)===categoria.slice(8):c.edicao===categoria)));
 return lista.sort((a,b)=>ordem==='ovr'?num(b.ovr)-num(a.ovr)||num(b.ano)-num(a.ano):ordem==='antiga'?num(a.ano)-num(b.ano):num(b.ano)-num(a.ano));
}
export function destaqueHall(cartas,id){
 return cartas.find(c=>c.id===id)||cartas.find(c=>c.edicao==='hall'||c.edicao==='tecnicoHall')||cartas.reduce((a,b)=>!a||num(b.ovr)>num(a.ovr)?b:a,null);
}
export function resumoHall(carreira){
 const t=carreira.totais||{};
 return [{nome:'Temporadas',valor:num(carreira.temporadas)},{nome:'Jogos',valor:num(t.jogos)},...(carreira.soloTecnico?[]:carreira.posicao==='GOL'?[{nome:'Defesas',valor:num(t.defesas)},{nome:'Jogos sem sofrer gols',valor:num(t.cleanSheets)}]:[{nome:'Gols',valor:num(t.gols)},{nome:'Assistências',valor:num(t.assist)}]),{nome:'Títulos',valor:num(carreira.titulos)},{nome:'Prêmios',valor:num(carreira.premios)}];
}
