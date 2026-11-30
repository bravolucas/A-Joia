import {geradorTecnico} from '../treinador/momentosTecnico.js';
export const ZONAS_PENALTI=['esquerda_cima','meio_cima','direita_cima','esquerda_baixo','meio_baixo','direita_baixo'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lado=z=>z.split('_')[0];
const pesos=[.14,.10,.14,.21,.20,.21];
const sortearZona=rng=>{let x=rng();return ZONAS_PENALTI.find((z,i)=>(x-=pesos[i])<0)||ZONAS_PENALTI.at(-1);};
export function resolverCobranca({alvo,forca=70,goleiro=70,pressao=false,rng}){
 if(!ZONAS_PENALTI.includes(alvo))throw Error('Zona inválida');
 const mergulho=sortearZona(rng),alto=alvo.endsWith('_cima');
 const dif=clamp((forca-goleiro)/100,-.5,.5);
 const fora=clamp((alto?.13:.055)-dif*.07+(pressao?.035:0),.025,.24);
 const defesa=clamp((alvo===mergulho?.66:lado(alvo)===lado(mergulho)?.29:.035)-dif*.24+(pressao?.025:0),.012,.85);
 const x=rng(),resultado=x<fora?'fora':x<fora+(1-fora)*defesa?'defesa':'gol';
 return {alvo,mergulho,resultado};
}
export function iniciarDisputa({seed,usuario,adversario,forcaUsuario=70,forcaAdv=70,primeiro='usuario',ordem}){
 if(!Number.isInteger(ordem)||ordem<1||ordem>5)return null;
 return {versao:1,seed:String(seed),usuario,adversario,forcaUsuario,forcaAdv,primeiro:primeiro==='adversario'?'adversario':'usuario',ordem,batidas:[],placarUsuario:0,placarAdversario:0,status:'em-disputa',vencedor:null};
}
export function situacaoDisputa(p){
 const u=p.batidas.filter(x=>x.lado==='usuario').length,a=p.batidas.length-u;
 const gu=p.placarUsuario,ga=p.placarAdversario;
 if(u<=5&&a<=5){
  if(gu>ga+5-a)return 'usuario';
  if(ga>gu+5-u)return 'adversario';
 }
 if(u===a&&u>=5&&gu!==ga)return gu>ga?'usuario':'adversario';
 return null;
}
function proxima(p){
 const lado=p.batidas.length%2===0?p.primeiro:p.primeiro==='usuario'?'adversario':'usuario';
 return {lado,ordem:1+p.batidas.filter(x=>x.lado===lado).length};
}
function bater(p,alvo,proprio){
 const prox=proxima(p),rng=geradorTecnico(p.seed+'|cobranca|'+p.batidas.length);
 const u=prox.lado==='usuario',forca=u?p.forcaUsuario:p.forcaAdv,goleiro=u?p.forcaAdv:p.forcaUsuario;
 const batida={...prox,...resolverCobranca({alvo:alvo||sortearZona(geradorTecnico(p.seed+'|alvo|'+p.batidas.length)),forca,goleiro,pressao:prox.ordem>=4,rng}),proprio};
 const novo={...p,batidas:[...p.batidas,batida],placarUsuario:p.placarUsuario+(u&&batida.resultado==='gol'?1:0),placarAdversario:p.placarAdversario+(!u&&batida.resultado==='gol'?1:0)};
 const vencedor=situacaoDisputa(novo);
 return vencedor?{...novo,status:'concluida',vencedor:vencedor==='usuario'?p.usuario:p.adversario}:novo;
}
export function avancarDisputa(p,alvo=null){
 if(!p||p.status==='concluida')return p;
 if(alvo!==null&&(!ZONAS_PENALTI.includes(alvo)||p.status!=='escolher-zona'))return p;
 if(p.status==='escolher-zona'&&alvo===null)return p;
 let novo=alvo===null?{...p}:bater(p,alvo,true);
 while(novo.status!=='concluida'){
  const prox=proxima(novo);
  if(prox.lado==='usuario'&&prox.ordem===novo.ordem&&!novo.batidas.some(x=>x.proprio))return {...novo,status:'escolher-zona'};
  novo=bater(novo,null,false);
 }
 return novo;
}
