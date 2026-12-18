// Piloto: não traduz relógios de competições ou calendários fiscais distintos.
// A rota deve ser real e envolver o clube controlado; não cria campeonatos.
import {regiaoDaLiga} from '../competicoes/regrasCopasRapidas.js';
export function rotaIntermediariaHistoria(t,de,para){
 const falha=motivo=>({ok:false,motivo});
 // Agente livre não tem clube de origem: não há rota entre ligas a validar
 // quando ele assina com o clube controlado.
 if(de&&de.clubeNome==null&&para?.clubeNome&&para.clubeNome===t?.clube)return {ok:true};
 if(!de?.clubeNome||!para?.clubeNome)return falha('Origem ou destino não identificado.');
 if(de.clubeNome===para.clubeNome)return falha('Origem e destino coincidem.');
 if(!de.liga||!para.liga)return falha('Liga de origem ou destino não identificada.');
 if(de.liga===para.liga)return {ok:true};
 if(!de.liga||!para.liga||![de.clubeNome,para.clubeNome].includes(t?.clube))return falha('Rota entre ligas indisponível.');
 if((regiaoDaLiga(de.liga)==='europa')!==(regiaoDaLiga(para.liga)==='europa'))return falha('Transferência entre calendários fiscais diferentes ainda indisponível.');
 const externo=de.clubeNome===t.clube?para:de;
 const m=t.temporadaPausada?.mundo,periodo=m?.periodos?.[externo.liga],data=t.janelaIntermediariaHistoria?.data;
 if(!m?.mercadoCanonicoHistoria||!m.equipes?.some(e=>e.nome===externo.clubeNome&&e.liga===externo.liga)||!Array.isArray(m.elencos?.[externo.clubeNome]))return falha('Clube externo sem projeção mundial verificável.');
 if(!Number.isFinite(data)||!Number.isFinite(periodo?.inicio)||!Number.isFinite(periodo?.fim)||data<periodo.inicio||data>=periodo.fim||(m.ligas?.[externo.liga]?.progresso??0)>=1)return falha('Edição externa fora do período ativo.');
 return {ok:true};
}
export function dataOperacaoMercadoHistoria(t){
 const ultima=Math.max(-Infinity,...(t?.calendarioRecentes||[]).filter(j=>j.ano===t.ano&&Number.isFinite(j.data)).map(j=>j.data));
 const j=t?.janelaIntermediariaHistoria;
 return j?.ano===t.ano&&j.clube===t.clube&&j.status==='aberta'&&Number.isFinite(j.data)&&j.data>=ultima?j.data:ultima;
}
