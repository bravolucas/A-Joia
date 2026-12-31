// Motor individual leve do Express. Não carrega o universo nem o calendário do História.
import {rngExpress} from './motorAnual.js';
import {posicaoNova} from '../../dados/data.js';
function limitar(x,a,b){return Math.max(a,Math.min(b,x));}

function inteiro(rng,min,max){return min+Math.floor(rng()*(max-min+1));}

function contar(n,p,rng){let total=0;for(let i=0;i<n;i++)if(rng()<p)total++;return total;}

export const idadeAuge=posicao=>posicao==='GOL'?32:['ZAG','VOL'].includes(posicao)?30:28;
export function criarPerfilExpress({codigo,nome,posicao,nac,aparencia,numero,fluxoDireto=false}){
 if(!codigo||!nome||!posicao||!nac)throw new Error('Perfil incompleto.');
 const rng=rngExpress(`${codigo}|perfil-express`),r=rng();
 const classe=r<.08?'generacional':r<.30?'elite':r<.75?'promissor':'regular';
 const faixas={generacional:[91,98],elite:[83,91],promissor:[74,84],regular:[65,75]};
 const potencial=inteiro(rng,...faixas[classe]);
 return {codigo,nome,posicao:posicaoNova(posicao),nac,numero:Number.isInteger(Number(numero))&&Number(numero)>=1&&Number(numero)<=99?Number(numero):10,...(aparencia?{aparencia:{...aparencia}}:{}),idade:16,ovr:fluxoDireto?50:limitar(potencial-inteiro(rng,22,31),44,69),potencial,classe,forma:0,moral:65,pico:0};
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

export function evoluirExpress({perfil,jogos,nota,treino='equilibrio',lesao=false,semente,equilibrioVersao=1,fluxoDireto=false,experiencia=0}){
 const rng=rngExpress(`${semente}|evolucao`),idade=perfil.idade,ovr=perfil.ovr;
 const pico=idadeAuge(perfil.posicao);
 const bonus=treino==='evolucao'?1:treino==='preservar'?.3:0;
 const rendimento=limitar((nota-6.5)*.65,-.8,1.4);
 const minutos=limitar(jogos/45,0,1);
 const talento=limitar((perfil.potencial-78)/18,0,1);
 const desenvolvimento=talento*(.6+minutos*.7);
 let delta;
 if(idade<22)delta=1+2.8*minutos+1.0*rng()+bonus+rendimento+desenvolvimento;
 else if(idade<26)delta=.5+1.8*minutos+rng()+bonus*.7+rendimento*.7+desenvolvimento*.85;
 else if(idade<=pico)delta=-.5+rng()*1.7+rendimento*.5+bonus*.5;
 else {
  // Longevidade estável por carreira, sem novos campos obrigatórios no save.
  // Uma pequena parcela conserva o rendimento por mais tempo; a idade e a
  // posição continuam determinantes, e lesões continuam penalizando.
  const r=rngExpress(`${perfil.codigo}|longevidade-express`)();
  const longevidade=r<.08?.55:.78+((r-.08)/.92)*.44;
  const desgaste=(.45+(idade-pico)*.27+rng()*.85)*longevidade;
  delta=Math.min(0,-desgaste+(treino==='preservar'?.65:0)+rendimento*.3);
 }
 if(equilibrioVersao===2&&idade<=pico){
  // Adaptação individual: crescimento depende de rendimento, minutos e confiança.
  const adaptacao=limitar((perfil.moral??65)-65,-65,35)*.009;
  const variacao=rngExpress(`${semente}|ritmo-evolucao`)();
  delta+=adaptacao+(variacao-.5)*1.4;
  if(jogos<12&&idade>=19)delta-=.8;
 }
 if(fluxoDireto){
  // Calibração anual experimental: referência Copero em blocos de três anos.
  // Evolução não é garantida; o talento continua limitando o teto individual.
  const r=rngExpress(`${semente}|copero-anual-v3`);
  const carreira=rngExpress(`${perfil.codigo}|ritmo-individual-v3`)();
  const base=idade<19?4.35:idade<22?3.3:idade<25?2.6:idade<=pico?.8:-.25-(idade-pico)*.16;
  const maturacao=idade<=pico?(carreira-.5)*1.8+minutos*(idade<25?1.25:.65):0;
  const oscilacao=(r()+r()-1)*(idade<25?4.5:5.2);
  const evento=r();
  const choque=evento<.09?-(2+r()*3):evento>.91?2+r()*3:0;
  const recuperacao=idade>pico&&carreira>.90?.65:0;
  delta=base+maturacao+rendimento*.7+oscilacao+choque+recuperacao;
  if(idade>=20&&idade<=pico&&jogos<12)delta-=.65;
  delta=limitar(delta,-8,8);
 }
 let potencial=perfil.potencial;
 if(experiencia===3){
  // Subida até os 24, platô no auge e queda rápida no fim. Quem não joga cresce menos
  // e perde teto; quem joga muito e bem ganha teto.
  const r=rngExpress(`${semente}|curva-v3`),declinio=pico+4;
  const sorte=(r()+r()-1)*(idade<24?2.6:1.5);
  if(idade<24)delta=(idade<18?4.4:idade<21?3.7:2.5)*(.45+.75*minutos)+rendimento*.8+sorte;
  else if(idade<=declinio)delta=(idade<=pico?.35:-.25)+(minutos-.5)*.6+rendimento*.6+sorte;
  else delta=-.9-(idade-declinio)*.42+rendimento*.35+sorte;
  if(idade<=23){
   if(jogos<12&&r()<.6)potencial=Math.max(ovr,potencial-1);
   else if(jogos>=32&&nota>=6.9&&r()<.5)potencial=Math.min(97,potencial+1);
  }
 }
 if(lesao)delta-=1.1;
 if(delta>0)delta*=limitar((potencial-ovr)/5,0,1);
 const novo=limitar(Math.round(ovr+delta),40,Math.max(ovr,potencial));
 const moralAnterior=equilibrioVersao===2?65+((perfil.moral??65)-65)*.78:(perfil.moral||65);
 return {...perfil,potencial,idade:idade+1,ovr:novo,pico:Math.max(perfil.pico||0,ovr,novo),forma:limitar((nota-6.7)*1.5,-3,3),moral:limitar(Math.round(moralAnterior+(nota-6.7)*4-(lesao?5:0)),0,100)};
}

export function simularAtletaExpress({perfil,clube,competicoes,posicoes,semente,treino='equilibrio',situacao=null,equilibrioVersao=1,fluxoDireto=false,experiencia=0}){
 const pos=posicoes.find(p=>p.id===perfil.posicao);
 if(!pos||!clube||!Number.isFinite(clube.forca)||!Array.isArray(competicoes)||!competicoes.every(c=>Number.isInteger(c.jogos)&&c.jogos>=0&&Number.isInteger(c.golsPro)&&c.golsPro>=0))throw new Error('Dados de temporada inválidos.');
 const rng=rngExpress(`${semente}|atleta`),papel=papelExpress(perfil.ovr,clube.forca,perfil.idade);
 const risco=limitar(.06+Math.max(0,perfil.idade-30)*.012+(treino==='evolucao'?.025:treino==='preservar'?-.035:0)+(situacao?.risco||0),.02,.30);
 const lesao=rng()<risco||!!situacao?.lesao,disponibilidade=lesao?.55+rng()*.3:1;
 const confianca=equilibrioVersao===2?limitar(((perfil.moral??65)+(situacao?.moral||0)-65)/50,-1,.8):0;
 const forma=equilibrioVersao===2?limitar(perfil.forma??0,-3,3):0;
 // Forma anual independente da semente de evolução: evita desempenho repetitivo.
 const faseAnual=fluxoDireto?rngExpress(`${semente}|forma-anual-v3`)():.5;
 const fatorParticipacao=fluxoDireto?.80+faseAnual*.36:1;
 const fatorProducao=fluxoDireto?.78+faseAnual*.44:1;
 const normal=limitar(limitar((situacao?.papel??papel.share)+(situacao?.share||0)+confianca*.055+forma*.012,0,1)*disponibilidade*(.85+rng()*.3)*fatorParticipacao,experiencia===3?.07:0,1);
 const share=situacao?.suspenso?0:situacao?.encerra?Math.min(normal,.1):normal;
 const qualidade=limitar((.35+(perfil.ovr-45)/48)*(1+confianca*.05+forma*.012)*fatorProducao,.25,1.45);
 const ataque=treino==='ataque'?1.08:1;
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
 const nota=totais.jogos?+limitar(6.05+(perfil.ovr-65)*.023+(perfil.ovr-clube.forca)*.014+producao+(rng()+rng()-1)*.6,5.2,9.6).toFixed(2):6;
 const proximo=evoluirExpress({perfil,jogos:totais.jogos,nota,treino,lesao,semente,equilibrioVersao,fluxoDireto,experiencia});
 if(situacao)proximo.moral=limitar(proximo.moral+(situacao.moral||0),0,100);
 return {perfil:proximo,card:{...totais,porCompeticao,nota,lesao,papel:papel.nome,ovrAntes:perfil.ovr,ovrDepois:proximo.ovr}};
}
