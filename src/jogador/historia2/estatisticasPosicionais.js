// H6: estatísticas posicionais. Não altera placar nem atribui defesas sem evidência.
const inteiro=x=>Number.isSafeInteger(x)&&x>=0;
const nivel=x=>Number.isFinite(x)&&x>=1&&x<=99;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pesos={GOL:[25,0,0],ZAG:[48,1.5,1.5],LD:[42,2,1.2],LE:[42,2,1.2],ALE:[42,2,1.2],ALD:[42,2,1.2],VOL:[55,2.6,1.8],MC:[54,1.5,1],MEI:[43,.6,.4],ME:[38,1,.6],MD:[38,1,.6],PE:[30,.6,.3],PD:[30,.6,.3],SA:[29,.4,.2],ATA:[22,.3,.2]};
const rngDaChave=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^h>>>15,1|h);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296;}};
const sortear=(media,rng)=>{let p=1,n=0;const lim=Math.exp(-media);do{p*=rng();n++;}while(p>lim&&n<256);return n-1;};
export function estatisticasPosicionaisH6(card,jogo,usuario,chave,lances){
 const h=card?.livroH6,p=h?.perfilProducao;
 if(p?.modo!=='ativo'||p.posicional!==1||h.versao!==1||h.conflito||p.atletaId!==h.atletaId||p.ano!==h.ano||p.ano!==card.ano||p.clube!==h.clube||p.clube!==card.clube||p.clube!==usuario||p.posicao!==card.posicao||!Object.hasOwn(pesos,p.posicao)||!nivel(p.passe)||!nivel(p.defesa)||typeof chave!=='string'||!chave)return null;
 const d=jogo?.prorrogacao===true||jogo?.prorrogacao&&typeof jogo.prorrogacao==='object'?120:90;
 if(!jogo||jogo.agregado||jogo.casa===jogo.fora||![jogo.casa,jogo.fora].includes(usuario)||![jogo.golsCasa,jogo.golsFora,lances?.minutos].every(inteiro)||lances.jogou!==true||lances.minutos<1||lances.minutos>d)return null;
 const [passes,desarmes,interceptacoes]=pesos[p.posicao],f=lances.minutos/90,rng=rngDaChave(JSON.stringify([p.atletaId,p.ano,p.clube,chave,'posicional-v1']));
 const tentados=sortear(passes*f,rng);
 let certos=0;
 const precisao=clamp(.58+p.passe*.0034,.6,.94);
 for(let i=0;i<tentados;i++)if(rng()<precisao)certos++;
 const simulado={passesTentados:tentados,passesCertos:certos,desarmes:sortear(desarmes*f*(.5+p.defesa/100),rng),interceptacoes:sortear(interceptacoes*f*(.5+p.defesa/100),rng)};
 let goleiro=null;
 // Atribuição individual conservadora: apenas goleiro que disputou todo o jogo,
 // com finalizações de ambos os lados conciliadas ao placar de campo.
 if(p.posicao==='GOL'&&lances.titular===true&&lances.minutos===d&&Array.isArray(jogo.finalizacoes)){
  const fs=jogo.finalizacoes;
  const validas=fs.every(x=>x&&[jogo.casa,jogo.fora].includes(x.time)&&Number.isSafeInteger(x.minuto)&&x.minuto>=1&&x.minuto<=d&&['gol','defesa','fora'].includes(x.desfecho));
  if(validas&&fs.filter(x=>x.time===jogo.casa&&x.desfecho==='gol').length===jogo.golsCasa&&fs.filter(x=>x.time===jogo.fora&&x.desfecho==='gol').length===jogo.golsFora){
   const adv=fs.filter(x=>x.time!==usuario),defesas=adv.filter(x=>x.desfecho==='defesa').length,golsSofridos=adv.filter(x=>x.desfecho==='gol').length;
   goleiro={defesas,golsSofridos,chutesNoAlvo: defesas+golsSofridos,origem:'finalizacoes-motor'};
  }
 }
 return {versao:1,origem:'simulacao-posicional-v1',simulado,goleiro};
}
export function validarPosicionalH6(x){
 if(x?.versao!==1||x.origem!=='simulacao-posicional-v1'||!x.simulado)return null;
 const {passesTentados,passesCertos,desarmes,interceptacoes}=x.simulado;
 if(![passesTentados,passesCertos,desarmes,interceptacoes].every(inteiro)||passesCertos>passesTentados)return null;
 const g=x.goleiro;
 const goleiro=g?.origem==='finalizacoes-motor'&&[g.defesas,g.golsSofridos,g.chutesNoAlvo].every(inteiro)&&g.defesas+g.golsSofridos===g.chutesNoAlvo?{defesas:g.defesas,golsSofridos:g.golsSofridos,chutesNoAlvo:g.chutesNoAlvo,origem:g.origem}:null;
 return {versao:1,origem:x.origem,simulado:{passesTentados,passesCertos,desarmes,interceptacoes},goleiro};
}
export function resumirPosicionalH6(partidas){
 if(!Array.isArray(partidas)||partidas.some(p=>!p||typeof p.id!=='string')||new Set(partidas.map(p=>p.id)).size!==partidas.length)return null;
 const participacoes=partidas.filter(p=>p.ficha?.jogou===true);
 const validas=participacoes.map(p=>validarPosicionalH6(p.ficha.posicional)).filter(Boolean),g=validas.map(x=>x.goleiro).filter(Boolean);
 const totais=Object.fromEntries(['passesTentados','passesCertos','desarmes','interceptacoes'].map(k=>[k,validas.length?validas.reduce((s,x)=>s+x.simulado[k],0):null]));
 return {participacoes:participacoes.length,fichasSimuladas:validas.length,fichasGoleiro:g.length,totais,defesasRegistradas:g.length?g.reduce((s,x)=>s+x.defesas,0):null,golsSofridosRegistrados:g.length?g.reduce((s,x)=>s+x.golsSofridos,0):null,completa:partidas.every(p=>!!p.ficha)&&validas.length===participacoes.length,origem:'simulacao-posicional-v1'};
}
