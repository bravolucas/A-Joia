import {lerCarreira,compactarRegistro} from '../../simulacao/arquivoSave.js';
import {arquivos} from '../../simulacao/arquivoPermanente.js';
import {ovrDoAno} from './painelCarreira.js';
import {cartasDaCarreira,cartasTreinadorExpress} from './cartas.js';
// Acervo independente do slot ativo: apenas metadados e resumos, sem imagens ou universo.
export const CHAVE_ACERVO_EXPRESS='ajoia_express_acervo_v1';
const vazio=()=>({versao:1,carreiras:[]});
export function lerAcervoExpress(storage=arquivos()){
 const txt=storage.getItem(CHAVE_ACERVO_EXPRESS);if(!txt)return vazio();
 const dados=lerCarreira(txt);
 if(dados?.versao!==1||!Array.isArray(dados.carreiras))throw Error('O acervo do Express está ilegível. Nenhum dado foi apagado.');
 return dados;
}
export function registrarAcervoExpress(estado,storage=arquivos()){
 if(!estado?.perfil?.codigo)return null;
 const solo=!!estado.perfil.soloTecnico;
 if(!(solo?estado.tecnicoExpress?.temporadas:estado.temporadas)?.length)return null;
 const acervo=lerAcervoExpress(storage),p=estado.perfil,anos=solo?estado.tecnicoExpress.temporadas:estado.temporadas;
 const cartas=solo?[]:cartasDaCarreira(estado),id=p.codigo;
 const anterior=acervo.carreiras.find(c=>c.id===id),encerrada=solo?estado.tecnicoExpress.fase==='fim':estado.etapa==='fim'||!!estado.tecnicoExpress;
 // Não substituir uma carreira mais completa por um snapshot antigo.
 if(anterior&&(anterior.temporadas>anos.length||(anterior.encerrada&&!encerrada&&anterior.temporadas===anos.length)))return anterior;
 const registro={id,nome:p.nome,nac:p.nac,posicao:solo?'Treinador':p.posicao,...(solo?{soloTecnico:true}:{}),encerrada,
  inicio:anos[0].ano,fim:anos.at(-1).ano,temporadas:anos.length,
  pico:solo?Math.max(0,...anos.map(a=>a.reputacaoDepois||0)):Math.max(p.ovr,p.pico||0,...anos.flatMap(a=>[a.ovrAntes,a.ovrDepois,ovrDoAno(a)]).filter(Number.isFinite)),
  clubes:[...new Set(anos.map(a=>a.clube).filter(Boolean))],
  totais:Object.fromEntries(['jogos','gols','assist','defesas','cleanSheets'].map(k=>[k,anos.reduce((s,a)=>s+(a[k]||0),0)])),
  titulos:anos.reduce((s,a)=>s+(a.titulos?.length||0),0),premios:anos.reduce((s,a)=>s+(a.premios?.length||0),0),
  cartas};
 const tecnico=estado.tecnicoExpress;
 if(tecnico){const anosTec=tecnico.temporadas||[];registro.tecnico={cartas:JSON.parse(JSON.stringify(cartasTreinadorExpress(estado))),picoReputacao:Math.max(0,...anosTec.map(a=>a.reputacaoDepois||a.reputacaoAntes||0)),premios:anosTec.reduce((n,a)=>n+(a.premios?.length||0),0),movimentosProfissionais:tecnico.movimentosProfissionais||[],temporadas:anosTec.length,encerrada:tecnico.fase==='fim',periodosSemClube:tecnico.periodosSemClube||[],inicio:tecnico.anoInicio,fim:anosTec.at(-1)?.ano??null,titulos:anosTec.reduce((n,a)=>n+(a.titulos?.length||0),0),clubes:[...new Set(anosTec.filter(a=>a.tipoEquipe!=='selecao').map(a=>a.clube))],selecoes:[...new Set(anosTec.filter(a=>a.tipoEquipe==='selecao').map(a=>a.clube))],historico:anosTec.map(a=>Object.fromEntries(Object.entries({ano:a.ano,clube:a.clube,tipoEquipe:a.tipoEquipe,resultado:a.resultado,ligaNome:a.ligaNome,posLiga:a.posLiga,pontos:a.pontos,jogos:a.jogos,vitorias:a.vitorias,titulos:a.titulos,premios:a.premios,...(a.campanhas?.some(c=>c.tipo==='estadual')?{campanhas:a.campanhas.filter(c=>c.tipo==='estadual')}:{}),...(a.demitido?{demitido:true}:{})}).filter(([,v])=>v!==undefined)))};}
 if(anterior?.tecnico&&(!registro.tecnico||anterior.tecnico.temporadas>registro.tecnico.temporadas||((anterior.tecnico.periodosSemClube?.length||0)>(registro.tecnico.periodosSemClube?.length||0)&&anterior.tecnico.temporadas===registro.tecnico.temporadas)||(anterior.tecnico.encerrada&&!registro.tecnico.encerrada&&anterior.tecnico.temporadas===registro.tecnico.temporadas)))registro.tecnico=anterior.tecnico;
 const novo={versao:1,carreiras:[...acervo.carreiras.filter(c=>c.id!==id),registro]};
 const json=JSON.stringify(novo);
 // Sem espaço para o texto inteiro, guarda o mesmo conteúdo comprimido.
 if(storage.getItem(CHAVE_ACERVO_EXPRESS)!==json)try{storage.setItem(CHAVE_ACERVO_EXPRESS,json);}catch{storage.setItem(CHAVE_ACERVO_EXPRESS,compactarRegistro(json));}
 return registro;
}

