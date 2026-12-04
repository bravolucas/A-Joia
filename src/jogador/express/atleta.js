// Motor individual leve do Express. Não carrega o universo nem o calendário do História.
import {rngExpress} from './motorAnual.js';
function limitar(x,a,b){return Math.max(a,Math.min(b,x));}

function inteiro(rng,min,max){return min+Math.floor(rng()*(max-min+1));}

function contar(n,p,rng){let total=0;for(let i=0;i<n;i++)if(rng()<p)total++;return total;}

export function criarPerfilExpress({codigo,nome,posicao,nac,aparencia,numero=9,identidade='original'}){
 if(!codigo||!nome||!posicao||!nac)throw new Error('Perfil incompleto.');
 const rng=rngExpress(`${codigo}|perfil-express`),r=rng();
 const classe=r<.08?'generacional':r<.30?'elite':r<.75?'promissor':'regular';
 const faixas={generacional:[91,98],elite:[83,91],promissor:[74,84],regular:[65,75]};
 const potencial=inteiro(rng,...faixas[classe]);
 return {codigo,nome,posicao,nac,identidade:typeof identidade==='string'&&/^(original|p00[1-8]|gk00[1-3])$/.test(identidade)?identidade:'original',numero:Number.isInteger(+numero)&&+numero>=1&&+numero<=99?+numero:9,...(aparencia?{aparencia:{...aparencia}}:{}),idade:16,ovr:limitar(potencial-inteiro(rng,22,31),44,69),potencial,classe,forma:0,moral:65,pico:0};
}

export function papelExpress(ovr,forca,idade){
 const d=ovr-forca;
 if(idade<=17&&d<-8)return {nome:'Base',share:.16};
 if(d>=6)return {nome:'Estrela',share:.94};
 if(d>=0)return {nome:'Titular',share:.84};
 if(d>=-5)return {nome:'Rotação',share:.60};
 if(d>=-11)return {nome:'Reserva',share:.32};
 return {nome:'Pouco utilizado',share:.12};
}

// Forma e confiança têm memória, mas não tornam o resultado predeterminado.
export function momentoExpress({perfil,semente,efeitos={}}){
 const rng=rngExpress(semente+'|momento'),u=rng(),moral=limitar((perfil.moral??65)+(efeitos.moral||0),0,100);
 const anterior=limitar(perfil.forma??0,-3,3);
 const choque=u<.16?-2.0-rng()*.8:u>.88?1.9+rng()*.7:(rng()+rng()-1)*1.5;
 const forma=limitar(anterior*.48+choque+(moral-65)*.009,-3,3);
 return {forma,moral,momento:forma>=1.55?'ascensao':forma<=-1.55?'crise':'regular'};
}

export function evoluirExpress({perfil,jogos,nota,treino='equilibrio',lesao=false,semente,momento=0}){
 const rng=rngExpress(`${semente}|evolucao`),idade=perfil.idade,ovr=perfil.ovr;
 const pico=perfil.posicao==='GOL'?32:['ZAG','VOL'].includes(perfil.posicao)?30:28;
 const bonus=treino==='evolucao'?1:treino==='preservar'?.3:0;
 const rendimento=limitar((nota-6.5)*.65,-.8,1.4);
 const minutos=limitar(jogos/45,0,1);
 const talento=limitar((perfil.potencial-78)/18,0,1);
 const desenvolvimento=talento*(.6+minutos*.7);
 let delta;
 if(idade<22)delta=1+2.8*minutos+1.0*rng()+bonus+rendimento+desenvolvimento;
 else if(idade<26)delta=.5+1.8*minutos+rng()+bonus*.7+rendimento*.7+desenvolvimento*.85;
 else if(idade<=pico)delta=-.5+rng()*1.7+rendimento*.5+bonus*.5;
 else delta=-.5-(idade-pico)*.42-rng()*.9+(treino==='preservar'?.65:0)+rendimento*.3;
 delta+=limitar(momento*.40,-1.2,1.2)*(idade<26?1:.65);
 if(lesao)delta-=1.1;
 // Crise prolongada combinada com falta de minutos pode interromper a evolução jovem.
 if(idade<26&&momento<=-1.55&&minutos<.45)delta-=1.4+Math.abs(momento)*.45;
 if(delta>0)delta*=limitar((perfil.potencial-ovr)/5,0,1);
 const novo=limitar(Math.round(ovr+delta),40,Math.max(ovr,perfil.potencial));
 return {...perfil,idade:idade+1,ovr:novo,pico:Math.max(perfil.pico||0,ovr,novo),forma:limitar((nota-6.7)*1.5,-3,3),moral:limitar(Math.round((perfil.moral??65)+(nota-6.7)*4-(lesao?5:0)),0,100)};
}

export function simularAtletaExpress({perfil,clube,competicoes,posicoes,semente,treino='equilibrio',efeitos={}}){
 const pos=posicoes.find(p=>p.id===perfil.posicao);
 if(!pos||!clube||!Number.isFinite(clube.forca)||!Array.isArray(competicoes)||!competicoes.every(c=>Number.isInteger(c.jogos)&&c.jogos>=0&&Number.isInteger(c.golsPro)&&c.golsPro>=0))throw new Error('Dados de temporada inválidos.');
 const rng=rngExpress(`${semente}|atleta`),papel=papelExpress(perfil.ovr,clube.forca,perfil.idade);
 const fase=momentoExpress({perfil,semente,efeitos});
 const risco=limitar(.06+Math.max(0,perfil.idade-30)*.012+(treino==='evolucao'?.025:treino==='preservar'?-.035:0)+(efeitos.risco||0),.02,.40);
 const lesao=rng()<risco,disponibilidade=lesao?.55+rng()*.3:1;
 const share=limitar((papel.share+(efeitos.share||0)+(fase.moral-65)/350+fase.forma*.025)*disponibilidade*(.85+rng()*.3),0,1);
 const qualidade=limitar((.35+(perfil.ovr-45)/48)*(1+fase.forma*.085),.20,1.65);
 const ataque=(treino==='ataque'?1.08:1)*(1+(efeitos.producao||0));
 const porCompeticao=competicoes.map(c=>{
   const jogos=contar(c.jogos,share,rng);
   const participacao=c.jogos?jogos/c.jogos:0;
   const gols=perfil.posicao==='GOL'?0:contar(c.golsPro,limitar(pos.golBase*.60*qualidade*participacao*ataque,0,.66),rng);
   const assist=contar(c.golsPro-gols,limitar(pos.assistBase*.63*qualidade*participacao,0,.58),rng);
   const cleanSheets=perfil.posicao==='GOL'?contar(Math.min(jogos,Math.max(0,c.cleanSheets||0)),participacao?1:0,rng):0;
   const defesas=perfil.posicao==='GOL'?Math.round(jogos*(1.6+rng()*2.1)*qualidade):0;
   return {nome:c.nome,jogos,gols,assist,defesas,cleanSheets};
 });
 const totais=porCompeticao.reduce((s,c)=>{for(const k of Object.keys(s))s[k]+=c[k];return s;},{jogos:0,gols:0,assist:0,defesas:0,cleanSheets:0});
 const j=Math.max(1,totais.jogos),defensivo=['ZAG','LD','LE','VOL','ALE','ALD'].includes(perfil.posicao);
 const producao=perfil.posicao==='GOL'?limitar(totais.cleanSheets/j*.9+totais.defesas/j*.10,0,1.4):((totais.gols+totais.assist)/j)*(defensivo?2.4:1.65)+(defensivo?.22:0);
 const nota=totais.jogos?+limitar(6.05+(perfil.ovr-65)*.023+(perfil.ovr-clube.forca)*.014+producao+fase.forma*.16+(rng()+rng()-1)*.6,5.2,9.6).toFixed(2):6;
 const proximo=evoluirExpress({perfil,jogos:totais.jogos,nota,treino,lesao,semente,momento:fase.forma});
 proximo.forma=limitar(fase.forma*.65+limitar(nota-6.7,-1.5,1.5)*.28-(lesao?.35:0),-3,3);
 if(efeitos.moral)proximo.moral=limitar(proximo.moral+efeitos.moral,0,100);
 return {perfil:proximo,card:{...totais,porCompeticao,nota,lesao,momento:fase.momento,forma:+proximo.forma.toFixed(2),papel:papel.nome,ovrAntes:perfil.ovr,ovrDepois:proximo.ovr}};
}
