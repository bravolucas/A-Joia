// Consulta do arquivo da temporada, sem inventar números ausentes.
// Indicadores por partida, não por 90 minutos: o arquivo antigo não tem minutos.
export function indicadoresArquivoF14(atletas=[]){
 const valido=n=>Number.isFinite(n)&&n>=0;
 const taxa=(valor,jogos)=>valido(valor)&&valido(jogos)&&jogos>0?valor/jogos:null;
 return atletas.map(p=>({...p,golsPorJogo:taxa(p.gols,p.jogos),assistenciasPorJogo:taxa(p.assist,p.jogos),defesasPorJogo:p.posicao==='GOL'?taxa(p.defesas,p.jogos):null,participacoes:valido(p.gols)&&valido(p.assist)?p.gols+p.assist:null}));
}
export function ordenarArquivoF14(atletas,criterio='gols'){
 const campos=['gols','assist','jogos','defesas','golsPorJogo','assistenciasPorJogo','defesasPorJogo','participacoes'];
 const k=campos.includes(criterio)?criterio:'gols';
 const valor=p=>Number.isFinite(p[k])&&p[k]>=0?p[k]:-Infinity;
 return [...atletas].sort((a,b)=>valor(b)-valor(a)||(a.nome||'').localeCompare(b.nome||'','pt-BR')||String(a.id).localeCompare(String(b.id)));
}

// O filtro é optativo: zero preserva todos os registros, inclusive partidas ausentes.
export function filtrarAmostraArquivoF14(atletas,minimo=0){
 const n=[0,5,10,20].includes(minimo)?minimo:0;
 return n===0?[...atletas]:atletas.filter(p=>Number.isInteger(p.jogos)&&p.jogos>=n);
}
