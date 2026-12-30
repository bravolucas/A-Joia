// Cartão 1080×1350 (4:5, bom para WhatsApp e Instagram), desenhado no aparelho. Nada é enviado a servidor.
import {bandeiraDe,escudoDe,logoCompeticao} from '../../comum/arte.js';
import {chaveCompeticao} from '../../comum/arteCompeticoes.js';
import {svgDaTaca} from '../../comum/tacas.js';
import {FOTOS_PREMIOS} from '../../comum/fotosPremios.jsx';
import {NACIONALIDADES} from '../../dados/data.js';
import {CLUBES_EXPRESS as CLUBES} from './catalogoExpress.js';
const L=1080,A=1350;
const PESO={selecao:9,mundial:8,continental:7,premio:6,liga:5,copa:3,supercopa:2,estadual:1};
const pais=id=>NACIONALIDADES.find(n=>n.id===id)?.label||id;
const ordenar=l=>[...l].sort((a,b)=>(b.nome==='Bola de Ouro')-(a.nome==='Bola de Ouro')||(PESO[b.tipo]||0)-(PESO[a.tipo]||0)||b.quantidade-a.quantidade);
const soma=l=>l.reduce((n,t)=>n+t.quantidade,0);
export function cartaoDoAtleta({estado,dados,legado,pico,titulos,premios}){
 const p=estado.perfil,t=estado.totais,gol=p.posicao==='GOL';
 return {modo:'Fim de carreira',periodo:`${dados.anos[0].ano} – ${dados.anos.at(-1).ano}`,nome:p.nome,nac:p.nac,linha:`${p.posicao} · camisa ${p.numero??10} · ${pais(p.nac)}`,rotulo:'AUGE',nota:pico,
  numeros:[['Jogos',t.jogos],gol?['Defesas',t.defesas]:['Gols',t.gols],gol?['Sem sofrer',t.cleanSheets]:['Assist.',t.assist],['Títulos',soma(titulos)]],
  tacas:ordenar([...titulos,...premios]),tituloClubes:'Legado nas torcidas',clubes:[...legado].sort((a,b)=>b.pontos-a.pontos).slice(0,6).map(c=>({nome:c.nome,texto:c.status,tom:c.tom}))};
}
export function cartaoDoTecnico({estado,total,aproveitamento,times,titulos,premios}){
 const t=estado.tecnicoExpress;
 return {modo:'Carreira no banco',periodo:`${t.anoInicio} – ${t.temporadas.at(-1)?.ano??t.anoInicio}`,nome:estado.perfil.nome,nac:estado.perfil.nac,linha:`Treinador · ${pais(estado.perfil.nac)}`,rotulo:'REP',nota:Math.max(t.reputacao,...t.temporadas.map(a=>a.reputacaoDepois||0)),
  numeros:[['Jogos',total.jogos],['Vitórias',total.vitorias],['Aprov.',aproveitamento],['Títulos',soma(titulos)]],tacas:ordenar([...titulos,...premios]),tituloClubes:'Times comandados',
  clubes:[...times].sort((a,b)=>b.anos.length-a.anos.length).slice(0,6).map(c=>({nome:c.nome,nac:c.nac,texto:c.anos.length===1?'1 temporada':c.anos.length+' temporadas',tom:'prata'}))};
}
const carregar=(src,cors=false)=>new Promise((ok,ruim)=>{const i=new Image();if(cors){i.crossOrigin='anonymous';i.referrerPolicy='no-referrer';}const t=setTimeout(()=>ruim(Error('tempo')),6000);i.onload=()=>{clearTimeout(t);ok(i);};i.onerror=()=>{clearTimeout(t);ruim(Error('imagem'));};i.src=src;});
const TONS={joia:'#7fdcff',ouro:'#f5cf62',prata:'#e4edf6',neutro:'#a5b8cc',ruim:'#ff9d96'};
/** Recorta a foto do troféu: contorno e fundo escuro transparente, igual ao painel. */
async function fotoRecortada(f){
 const img=await carregar(f.src,true),c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
 const x=c.getContext('2d',{willReadFrequently:true});x.beginPath();f.contorno.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a/100*c.width,b/100*c.height));x.closePath();x.clip();x.drawImage(img,0,0);
 const xs=f.contorno.map(p=>p[0]/100*c.width),ys=f.contorno.map(p=>p[1]/100*c.height),x0=Math.floor(Math.min(...xs)),y0=Math.floor(Math.min(...ys)),w=Math.ceil(Math.max(...xs))-x0,h=Math.ceil(Math.max(...ys))-y0,d=x.getImageData(x0,y0,w,h);
 if(f.filtro)for(let i=0;i<d.data.length;i+=4){const a=1.9*d.data[i]+1.7*d.data[i+1]+.5*d.data[i+2]-140;d.data[i+3]=Math.min(d.data[i+3],Math.max(0,Math.min(255,a)));}
 const o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').putImageData(d,0,0);return o;
}
async function imagemDaTaca(t){
 const foto=t.tipo==='premio'&&FOTOS_PREMIOS[chaveCompeticao(t.nome)];
 if(foto)try{return {img:await fotoRecortada(foto),foto:true};}catch{/* sem rede: segue para a ilustração */}
 const local=logoCompeticao(t.nome);if(local)try{return {img:await carregar(local)};}catch{/* ilustração */}
 const svg=svgDaTaca(t.tipo,t.nome).replaceAll('__ID__','c'),m=svg.includes('xmlns=')?svg:svg.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"');
 return {img:await carregar('data:image/svg+xml,'+encodeURIComponent(/\swidth=/.test(m.slice(0,m.indexOf('>')))?m:m.replace('<svg','<svg width="200" height="240"')))};
}
export async function desenharCartao(d){
 const c=document.createElement('canvas');c.width=L;c.height=A;const x=c.getContext('2d');
 await Promise.all(['400 60px Anton','600 40px Oswald','700 30px Inter'].map(f=>document.fonts.load(f).catch(()=>{})));
 const texto=(s,px,py,{fonte='700 28px Inter',cor='#fff',alinhar='left',max,espaco='0px'}={})=>{x.font=fonte;x.fillStyle=cor;x.textAlign=alinhar;x.letterSpacing=espaco;if(max){let n=+/(\d+)px/.exec(fonte)[1];while(x.measureText(s).width>max&&n>14){n-=2;x.font=fonte.replace(/\d+px/,n+'px');}}x.fillText(s,px,py);x.letterSpacing='0px';};
 const poli=(pts,cor)=>{x.beginPath();pts.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a,b));x.closePath();x.fillStyle=cor;x.fill();};
 const caixa=(a,b,w,h,cor)=>{x.beginPath();x.roundRect(a,b,w,h,[6,24,6,24]);x.fillStyle=cor;x.fill();};
 const encaixar=(img,a,b,w,h,base=false)=>{const iw=img.naturalWidth||img.width||w,ih=img.naturalHeight||img.height||h,k=Math.min(w/iw,h/ih);x.drawImage(img,a+(w-iw*k)/2,base?b+h-ih*k:b+(h-ih*k)/2,iw*k,ih*k);};
 x.fillStyle='#071222';x.fillRect(0,0,L,A);poli([[0,0],[330,0],[0,520]],'#0f2540');poli([[L,A],[L,820],[690,A]],'#0d2447');
 // marca
 const g=(pts,cor)=>poli(pts.map(([a,b])=>[56+a*.62,46+b*.62]),cor);
 g([[30,12],[70,12],[62,30],[38,30]],'#BCEAFF');g([[30,12],[38,30],[28,42],[8,40]],'#9BDEFF');g([[70,12],[92,40],[72,42],[62,30]],'#74C9F5');g([[8,40],[28,42],[50,70],[50,92]],'#4597D5');g([[61,56],[50,70],[50,92],[71,66]],'#9BDEFF');g([[92,40],[72,42],[61,56],[71,66]],'#2E6FE0');g([[38,30],[62,30],[72,42],[50,70],[28,42]],'#D8F2FF');g([[50,30],[62,30],[72,42],[50,70]],'#8FD5F8');
 texto('A JOIA',132,96,{fonte:'600 46px Oswald',espaco:'8px'});texto(d.modo.toUpperCase(),1024,78,{fonte:'500 24px Oswald',cor:'#74c9f5',alinhar:'right',espaco:'3px'});texto(d.periodo,1024,110,{fonte:'500 24px Oswald',cor:'#a5b8cc',alinhar:'right'});
 // nome e nota
 texto(d.nome.toUpperCase(),56,252,{fonte:'400 108px Anton',max:700});
 const bandeira=bandeiraDe(d.nac);if(bandeira)try{x.drawImage(await carregar(bandeira),56,284,54,36);}catch{/* sem bandeira */}
 texto(d.linha,bandeira?126:56,313,{fonte:'600 28px Inter',cor:'#d5e1ec',max:590});
 const gx=826,gy=146,gw=198,metal=d.nota>=90?['#25dba0','#0a7551','#02140d']:d.nota>=80?['#f0cd62','#ab7f17','#241a02']:d.nota>=70?['#91a1b7','#526077','#fff']:['#c0721f','#7b430d','#fff'];
 const gem=[[.22,0],[.78,0],[1,.24],[1,.7],[.78,1],[.22,1],[0,.7],[0,.24]].map(([a,b])=>[gx+a*gw,gy+b*gw]),gr=x.createLinearGradient(gx,gy,gx+gw,gy+gw);gr.addColorStop(0,metal[0]);gr.addColorStop(1,metal[1]);poli(gem,gr);
 x.save();x.beginPath();gem.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a,b));x.clip();poli([[gx,gy],[gx+90,gy],[gx,gy+170]],'#ffffff40');x.restore();
 texto(d.rotulo,gx+gw/2,gy+52,{fonte:'700 22px Inter',cor:metal[2],alinhar:'center',espaco:'3px'});texto(String(d.nota),gx+gw/2,gy+160,{fonte:'400 106px Anton',cor:metal[2],alinhar:'center'});
 // números
 caixa(56,376,968,132,'#122237');d.numeros.forEach(([n,v],i)=>{const cx=56+968/4*(i+.5);texto(typeof v==='number'?v.toLocaleString('pt-BR'):v,cx,450,{fonte:'400 56px Anton',alinhar:'center'});texto(n.toUpperCase(),cx,487,{fonte:'700 19px Inter',cor:'#93a8bf',alinhar:'center',espaco:'2px'});});
 // taças
 texto('SALA DE TROFÉUS',56,564,{fonte:'600 28px Oswald',cor:'#74c9f5',espaco:'4px'});
 const tacas=d.tacas.slice(0,12),porLinha=tacas.length<=6?6:Math.ceil(tacas.length/2),linhas=tacas.length>6?2:1,cw=968/porLinha,ch=linhas===2?166:300;let comFoto=false;
 if(!tacas.length)texto('A vitrine ficou vazia. A história, não.',L/2,720,{fonte:'600 28px Inter',cor:'#93a8bf',alinhar:'center'});
 const imgs=await Promise.all(tacas.map(t=>imagemDaTaca(t).catch(()=>null))),sobra=linhas===1?(6-tacas.length)*cw/2:0;
 for(let i=0;i<tacas.length;i++){const t=tacas[i],a=56+sobra+(i%porLinha)*cw+(linhas===2&&i>=porLinha?(porLinha*2-tacas.length)*cw/2:0),b=590+Math.floor(i/porLinha)*(ch+12),im=imgs[i];if(im?.foto)comFoto=true;
  const alto=linhas===2?112:190;if(im)encaixar(im.img,a+14,b,cw-28,alto,true);
  if(t.quantidade>1){x.font='400 30px Anton';const s=t.quantidade+'x',w=x.measureText(s).width+20;x.beginPath();x.roundRect(a+cw-w-6,b+alto-34,w,38,10);x.fillStyle='#d8b44a';x.fill();texto(s,a+cw-w/2-6,b+alto-4,{fonte:'400 28px Anton',cor:'#1b1402',alinhar:'center'});}
  texto(t.nome,a+cw/2,b+alto+30,{fonte:'600 18px Inter',cor:'#c3d2e0',alinhar:'center',max:cw-12});}
 // clubes
 texto(d.tituloClubes.toUpperCase(),56,980,{fonte:'600 28px Oswald',cor:'#74c9f5',espaco:'4px'});
 for(let i=0;i<d.clubes.length;i++){const k=d.clubes[i],a=56+(i%3)*328,b=1004+Math.floor(i/3)*132,cor=CLUBES.find(z=>z.nome===k.nome)?.cor||'#64748b';caixa(a,b,312,118,'#122237');x.save();x.globalAlpha=.3;caixa(a,b,312,118,cor);x.restore();
  const e=k.nac?bandeiraDe(k.nac):escudoDe(k.nome);if(e)try{encaixar(await carregar(e),a+14,b+19,80,80);}catch{/* sem escudo */}
  texto(k.nome,a+108,b+50,{fonte:'700 24px Inter',max:190});texto(k.texto,a+108,b+88,{fonte:'600 27px Oswald',cor:TONS[k.tom]||'#fff',max:190});}
 texto('Jogue em bravolucas.github.io/A-Joia',L/2,1304,{fonte:'700 25px Inter',alinhar:'center'});
 if(comFoto)texto('Fotos dos prêmios, recortadas: Tkotw12, ACFlo e CarlosVdeHabsburgo / Wikimedia Commons, CC BY-SA 4.0 e CC0',L/2,1332,{fonte:'500 14px Inter',cor:'#7f93aa',alinhar:'center'});
 return new Promise((ok,ruim)=>c.toBlob(b=>b?ok(b):ruim(Error('navegador')),'image/png'));
}
