// Contratos iniciais distribuídos por identidade, sem reescrever acordos existentes.
import {salarioMensalEuro} from '../simulacao/economia.js';
const hash=s=>[...String(s)].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
export function contratoInicialTecnicoV2(p){
 if(Number.isInteger(p.contrato))return p.contrato;
 if(!p.clubeNome||p.aposentado)return 0;
 const idade=p.idade??26,limite=p.posicao==='GOL'?37:35;
 const max=idade>=limite+3?1:idade>=limite?2:4;
 return 1+hash(p.id+'|'+p.clubeNome+'|contrato-inicial-v2')%max;
}
// Jogador indispensável pode aceitar novo contrato sem elevar a folha atual.
// Clube acima do teto não pode comprar ou conceder aumento por esta exceção.
export function propostaRenovacaoIAV2(p,{folha,teto,necessario,titular,forca}){
 const atual=Math.max(1,p.salario??salarioMensalEuro(p)),mercado=salarioMensalEuro(p);
 const proposta=necessario?Math.min(atual,mercado):Math.max(atual,mercado);
 const interesse=necessario||titular||p.idade<=23||p.ovr>=forca;
 const custo=folha-atual+proposta;
 const pode=interesse&&(custo<=teto||(necessario&&proposta<=atual&&custo<=folha));
 return {aceita:!!pode,salario:proposta};
}
