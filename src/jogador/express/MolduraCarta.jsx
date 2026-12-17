// Original A JOIA silhouette: elongated gemstone, chamfered corners, asymmetric facets.
import React,{useId} from 'react';

export const MOLDURAS_CARTA={
 bruto:{shape:'M18 22 53 13 84 18 108 4 142 18 182 12 216 24 232 55 225 101 234 152 226 234 205 263 158 274 120 292 79 276 34 267 12 238 17 188 6 145 15 96 8 55Z',motivo:'pedra',cores:['#17232d','#41484c','#99856b','#dfc5a0']},
 bronze:{motivo:'escovado',cores:['#4a251b','#ab6344','#e8aa7b','#ffe1b6']},
 prata:{motivo:'escovado',cores:['#313d4d','#8d9ca9','#cdd9e3','#f3f7fa']},
 ouro:{motivo:'ondas',cores:['#5f390b','#b88626','#f5d47d','#fff2c4']},
 elite:{motivo:'obsidiana',cores:['#0c1017','#292d36','#c19b4d','#f6d98a']},
 protagonista:{motivo:'safira',cores:['#071a33','#164e89','#388fcb','#b8e9ff']},
 estrela:{motivo:'ametista',cores:['#170d30','#533479','#ac73dc','#f3cbff']},
 mundial:{motivo:'marmore',cores:['#8f8d87','#ddd9cd','#b69552','#fff7dc']},
 lendario:{motivo:'lapidado',cores:['#07172d','#214a80','#b99755','#f5dc9c']},
 bola:{motivo:'solar',cores:['#201504','#71501a','#d6ad56','#fff0bd']},
 libertadores:{motivo:'arcos',cores:['#11171c','#46505a','#aeb7be','#f7eee2']},
 champions:{motivo:'estadio',cores:['#07142e','#1d397e','#6499e4','#dbeaff']},
 copaMundo:{motivo:'orbita',cores:['#102f39','#406d76','#c5a452','#f9e3a3']},
 marco:{motivo:'recorde',cores:['#102637','#20546e','#7eb8d0','#e0f5f9']},
 liga:{motivo:'estadio',cores:['#101e38','#32608e','#a1c9ee','#ebf7ff']},
 copa:{motivo:'arcos',cores:['#24160c','#835330','#c59967','#ffe9bf']},
 europa:{motivo:'chama',cores:['#240d09','#8c3418','#e19b45','#ffde9b']},
 conference:{motivo:'ondas',cores:['#112b39','#326b7b','#7ec1d4','#e0f4fb']},
 triplice:{motivo:'triade',cores:['#160d2a','#57377c','#bd9650','#f8dda2']},
 lealdade:{motivo:'estandarte',cores:['#07192e','#2b5689','#8eabc9','#e6f0ff']},
 goleador:{motivo:'chama',cores:['#280d1c','#8b354a','#e09a77','#ffdfc1']},
 muralha:{motivo:'fortaleza',cores:['#102338','#3c6480','#aac7df','#edf7ff']},
 tecnicoInicio:{shape:'M18 34 73 17 167 17 222 34 237 56 230 223 208 254 120 290 32 254 10 223 3 56Z',motivo:'estandarte',cores:['#091a30','#245786','#78a6ce','#e2f2ff']},
 tecnicoPrestigio:{motivo:'safira',cores:['#0c1938','#2c4f8a','#86b6f8','#edf7ff']},
 tecnicoAcesso:{motivo:'recorde',cores:['#071f30','#24637c','#7ad1df','#dffcff']},
 tecnicoCampeao:{motivo:'estadio',cores:['#0a172a','#354c70','#c5a05b','#fff0bd']},
 tecnicoContinental:{motivo:'arcos',cores:['#11182d','#3f5187','#a2b9e2','#edf4ff']},
 tecnicoMundial:{motivo:'orbita',cores:['#0b2831','#3b6575','#d6b96f','#fff2bf']},
 tecnicoHistorico:{motivo:'triade',cores:['#18132d','#57478a','#c4a6eb','#f4e9ff']},
 tecnicoMarco:{motivo:'recorde',cores:['#0e2338','#3d628b','#9dc9e8','#e7f7ff']},
 tecnicoHall:{shape:'M24 30 72 30 91 12 149 12 168 30 216 30 237 56 237 214 211 248 120 292 29 248 3 214 3 56Z',motivo:'acervo',cores:['#071629','#304d75','#c9a361','#fff1c9']},
 hall:{motivo:'acervo',cores:['#0c1a30','#28456a','#c7a360','#fff0ba']}
};
const FORMA='M23 24 93 12 120 3 147 12 217 24 237 45 237 232 216 260 120 294 24 260 3 232 3 45Z';
// Lapidações de prestígio: silhuetas exclusivas, não apenas mudança de cor.
const FORMAS_PRESTIGIO={
 elite:'M24 30 90 15 120 4 150 15 216 30 237 54 237 225 215 257 120 294 25 257 3 225 3 54Z',
 protagonista:'M27 29 86 18 120 3 154 18 213 29 237 49 228 94 237 215 218 251 120 294 22 251 3 215 12 94 3 49Z',
 estrela:'M23 34 84 20 120 3 156 20 217 34 237 61 228 128 237 207 207 255 120 294 33 255 3 207 12 128 3 61Z',
 mundial:'M23 30 91 30 120 3 149 30 217 30 237 53 237 214 212 253 120 294 28 253 3 214 3 53Z',
 lendario:'M28 30 91 17 120 3 149 17 212 30 237 58 229 115 237 219 211 258 120 294 29 258 3 219 11 115 3 58Z',
 bola:'M29 36 76 21 102 21 120 3 138 21 164 21 211 36 237 65 237 222 212 258 120 294 28 258 3 222 3 65Z',
 copaMundo:'M27 33 87 17 120 3 153 17 213 33 237 57 237 209 216 252 120 294 24 252 3 209 3 57Z',
 hall:'M30 30 76 30 91 14 120 3 149 14 164 30 210 30 237 58 237 222 215 257 120 294 25 257 3 222 3 58Z'
};
const INNER='M28 33 97 21 120 12 143 21 212 33 228 49 228 229 210 251 120 284 30 251 12 229 12 49Z';
export function MolduraCarta({estilo='bronze',mini=false,fundo=''}){
 const uid=useId().replace(/:/g,'_'),id=n=>uid+n,url=n=>'url(#'+id(n)+')';
 const t=MOLDURAS_CARTA[estilo]||MOLDURAS_CARTA.bronze,[escuro,meio,metal,luz]=t.cores,m=t.motivo,forma=t.shape||FORMAS_PRESTIGIO[estilo]||FORMA;
 const facetas=['0,44 93,12 58,124','93,12 147,12 132,112 58,124','147,12 237,45 179,119 132,112','0,44 58,124 12,229','58,124 132,112 89,222 12,229','132,112 179,119 228,229 89,222','179,119 237,45 237,232'];
 return <svg className="cx-arte" viewBox="0 0 240 296" preserveAspectRatio="none" aria-hidden="true">
 <defs>
 <clipPath id={id('clip')}><path d={forma}/></clipPath>
 <linearGradient id={id('fundo')} x1="0" y1="0" x2="1" y2="1"><stop stopColor={escuro}/><stop offset=".42" stopColor={meio}/><stop offset=".75" stopColor={escuro}/><stop offset="1" stopColor={meio}/></linearGradient>
 <linearGradient id={id('metal')} x1="0" y1="0" x2="1" y2="1"><stop stopColor={luz}/><stop offset=".19" stopColor={metal}/><stop offset=".38" stopColor={escuro}/><stop offset=".52" stopColor={luz}/><stop offset=".72" stopColor={metal}/><stop offset="1" stopColor={luz}/></linearGradient>
 <radialGradient id={id('halo')} cx=".69" cy=".40" r=".64"><stop stopColor={luz} stopOpacity=".36"/><stop offset="1" stopColor={meio} stopOpacity="0"/></radialGradient>
 <pattern id={id('grain')} width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 4 5 0" stroke={luz} strokeOpacity=".12" strokeWidth=".45"/></pattern>
 </defs>
 <g clipPath={url('clip')}>
 <path d={forma} fill={url('fundo')}/><path d={forma} fill={url('halo')}/>
 {!mini&&<path d={forma} fill={url('grain')}/>}
 {['pedra','obsidiana','safira','ametista','lapidado','recorde'].includes(m)&&<g>{facetas.map((p,i)=><polygon key={i} points={p} fill={i%2?luz:escuro} fillOpacity={i%2?.08:.32} stroke={metal} strokeOpacity={m==='pedra'?.27:.15} strokeWidth=".8"/>)}<path d="M13 65 53 91 44 125 80 153 62 190 91 216M185 13 169 64 195 89 177 139 222 163" stroke={metal} strokeOpacity=".5" strokeWidth={m==='pedra'?2:1} fill="none"/></g>}
 {['escovado','ondas'].includes(m)&&<g fill="none" stroke={luz}><path d="M-20 185Q72 122 265 3" strokeWidth="48" opacity=".13"/><path d="M-15 226Q125 142 260 28" strokeWidth="18" opacity=".19"/><path d="M-15 239Q130 155 260 44" strokeWidth="1.4" opacity=".64"/><path d="M-15 83Q120 49 255 -16" strokeWidth="1" opacity=".37"/></g>}
 {m==='marmore'&&<g fill="none" stroke={metal} opacity=".6"><path d="M-8 94 63 62 90 73 131 43 157 50 233 4M25 263 59 201 111 188 124 151 173 138 230 78" strokeWidth="1.7"/><path d="M35 207 20 173 45 147M132 43 120 19M173 138 192 153 230 149" strokeWidth=".8"/></g>}
 {['solar','estadio','orbita','arcos','acervo'].includes(m)&&<g fill="none" stroke={metal}>{[0,1,2].map(i=><ellipse key={i} cx="120" cy={m==='solar'?184:106} rx={65+i*24} ry={m==='arcos'?120+i*12:47+i*19} transform={m==='orbita'?'rotate(-25 120 130)':undefined} strokeOpacity={.42-i*.09} strokeWidth={i===0?1.7:.8}/>)}{m==='solar'&&Array.from({length:11},(_,i)=><path key={i} d={'M120 193 '+(i*25-5)+' 0'} strokeOpacity=".16"/>)}{m==='acervo'&&<path d="M20 204V47L120 13 220 47V204M32 204V55L120 25 208 55V204" strokeOpacity=".75"/>}</g>}
 {m==='recorde'&&<g fill={metal} opacity=".25">{[0,1,2,3,4].map(i=><rect key={i} x={19+i*14} y={199-i*13} width="8" height={18+i*13}/>)}</g>}
 {m==='chama'&&<g fill="none" stroke={metal}>{[0,1,2,3].map(i=><path key={i} d={'M'+(12+i*24)+' 250 Q'+(160+i*20)+' 150 '+(100+i*28)+' 4'} strokeWidth={i===0?12:3} opacity={.16+i*.08}/>)}</g>}
 {m==='triade'&&<g fill="none" stroke={metal} strokeWidth="1.6" opacity=".65">{[0,1,2].map(i=><path key={i} d={'M120 '+(28+i*20)+' '+(220-i*18)+' 185 '+(20+i*18)+' 185Z'}/>)}</g>}
 {m==='estandarte'&&<g fill={metal} opacity=".16">{[0,1,2].map(i=><path key={i} d={'M'+(30+i*70)+' 8 h30 v180 l-15 18 -15 -18Z'}/>)}</g>}
 {m==='fortaleza'&&<g stroke={metal} fill="none" opacity=".45">{[0,1,2,3].map(i=><path key={i} d={'M'+(12+i*12)+' 220 V'+(42+i*10)+' H'+(228-i*12)+' V220'} strokeWidth={i===0?2:1}/>)}</g>}
 {fundo==='facetas'&&<g>{facetas.map((p,i)=><polygon key={i} points={p} fill={i%2?luz:escuro} fillOpacity={i%2?.15:.2} stroke={luz} strokeOpacity=".35" strokeWidth="1.1"/>)}</g>}
 {fundo==='luz'&&<g><path d="M12 5 178 218 76 218Z M222 5 74 218 174 218Z" fill={luz} opacity=".15"/><circle cx="120" cy="108" r="92" fill={url('halo')}/></g>}
 {fundo==='metal'&&<g><path d={forma} fill={url('grain')} opacity=".75"/><path d="M-10 240 255 38 M-10 264 255 62" stroke={luz} strokeWidth="12" opacity=".12"/><path d="M-10 255 255 53" stroke={luz} strokeWidth="1" opacity=".55"/></g>}
 {fundo==='noturno'&&<g><path d={forma} fill="#020b19" opacity=".43"/><path d="M20 214 Q120 60 220 214 M20 194 Q120 40 220 194" stroke={metal} strokeWidth="1.1" fill="none" opacity=".7"/>{[0,1,2,3,4,5,6].map(i=><circle key={i} cx={24+i*31} cy={55+(i%3)*17} r="1.5" fill={luz} opacity=".7"/>)}</g>}
 {fundo==='aurora'&&<g data-acabamento="aurora"><path d="M-20 185Q45 52 120 108T260 18V-10H-20Z" fill="#194d86" opacity=".62"/><path d="M-12 172Q55 38 123 101T255 10" fill="none" stroke="#91dbff" strokeWidth="16" opacity=".22"/><path d="M-12 172Q55 38 123 101T255 10" fill="none" stroke="#c6edff" strokeWidth="1.6" opacity=".7"/></g>}
 {fundo==='arena'&&<g data-acabamento="arena"><path d="M0 175Q120 126 240 175V250H0Z" fill={escuro} opacity=".55"/>{[0,1,2].map(i=><path key={i} d={'M0 '+(172+i*13)+'Q120 '+(120+i*13)+' 240 '+(172+i*13)} fill="none" stroke={luz} opacity=".22"/>)}{[22,49,191,218].map(x=><g key={x}><circle cx={x} cy="57" r="4" fill={luz} opacity=".9"/><path d={'M'+x+' 57 120 210  '+(x+18)+' 62Z'} fill={luz} opacity=".10"/></g>)}</g>}
 {fundo==='constelacao'&&<g data-acabamento="constelacao"><path d={forma} fill="#07162f" opacity=".43"/><path d="M30 78 67 52 92 97 140 55 203 88 177 143 214 187M30 78 49 149 92 97" fill="none" stroke={luz} strokeWidth=".8" opacity=".45"/>{[[30,78],[67,52],[92,97],[140,55],[203,88],[177,143],[214,187],[49,149],[28,198],[108,40],[191,43]].map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r={i%3===0?2.5:1.2} fill="#e7f4ff" opacity=".85"/>{i%3===0&&<path d={'M'+(x-5)+' '+y+'h10 M'+x+' '+(y-5)+'v10'} stroke="#e7f4ff" strokeWidth=".6" opacity=".65"/>}</g>)}</g>}
 {fundo==='cristal'&&<g data-acabamento="cristal">{['8,50 76,21 120,105 47,139','76,21 164,21 120,105','164,21 232,50 193,139 120,105','47,139 120,105 193,139 120,237','8,50 47,139 16,222','232,50 193,139 224,222','47,139 120,237 16,222','193,139 224,222 120,237'].map((p,i)=><polygon key={i} points={p} fill={i%2?luz:escuro} fillOpacity={i%2?.15:.28} stroke={metal} strokeOpacity=".65" strokeWidth="1.1"/>)}<path d="M120 105 120 237 M76 21 47 139 M164 21 193 139" fill="none" stroke={luz} strokeOpacity=".55"/></g>}
 {fundo==='safira'&&<g data-acabamento="safira"><path d={forma} fill="#061d3e" opacity=".82"/><path d="M0 70 120 9 240 70 120 235Z M0 170 120 52 240 170 120 284Z" fill="#2168ac" opacity=".32" stroke="#80c6ff" strokeWidth=".9"/><path d="M32 37 120 112 208 37M120 112V258" stroke="#a3ddff" strokeWidth="1.2" fill="none" opacity=".65"/></g>}
 {fundo==='arquivo'&&<g data-acabamento="arquivo"><path d={forma} fill="#07172b" opacity=".72"/><path d="M24 219V54L120 23 216 54V219M36 215V66L120 40 204 66V215" fill="none" stroke="#d7b87d" strokeWidth="1.3" opacity=".8"/>{[0,1,2,3,4,5].map(i=><path key={i} d={'M'+(33+i*34)+' 62V220'} stroke="#d7b87d" opacity=".16"/>)}</g>}
 {fundo==='prisma'&&<g data-acabamento="prisma"><path d="M0 43 106 0 205 286 120 296Z" fill="#278bc4" opacity=".25"/><path d="M240 36 155 0 60 296 120 296Z" fill="#775bd4" opacity=".19"/><path d="M0 43 205 286M240 36 60 296M0 181 240 92" stroke="#c2eaff" strokeWidth="1.4" opacity=".55"/></g>}
 {FORMAS_PRESTIGIO[estilo]&&<g fill="none" stroke={metal}>
  <path d="M12 72 32 52 78 43 M162 43 208 52 228 72 M12 199 28 237 70 259 M170 259 212 237 228 199" strokeWidth="2" opacity=".85"/>
  <path d="M18 75 37 59 76 52 M164 52 203 59 222 75 M18 198 35 231 72 250 M168 250 205 231 222 198" strokeWidth=".7" opacity=".68"/>
  {[0,1,2].map(i=><g key={i} transform={'translate(0 '+i*8+')'} fill={luz} stroke="none" opacity={.85-i*.15}><path d="M13 93 20 87 27 93 20 99Z M213 93 220 87 227 93 220 99Z"/></g>)}
 </g>}
 {['hall','bola','lendario','copaMundo'].includes(estilo)&&<g fill="none" stroke={luz}><path d="M50 41 120 16 190 41 M54 46 120 24 186 46" opacity=".65" strokeWidth="1.2"/>{[0,1,2,3,4].map(i=><path key={i} d={'M'+(34+i*7)+' '+(217+i*8)+' l12 -5 l-5 12 M'+(206-i*7)+' '+(217+i*8)+' l-12 -5 l5 12'} strokeWidth="1.6" opacity=".7"/>)}</g>}
 <path d={forma} stroke={url('metal')} strokeWidth={m==='pedra'?7:5} fill="none"/>
 {m!=='pedra'&&<path d={INNER} stroke={metal} strokeOpacity=".67" strokeWidth="1" fill="none"/>}
 <path d="M3 229 24 260 120 294 216 260 237 229" fill="none" stroke={url('metal')} strokeWidth="2"/>
 <path d="M120 4 135 16 120 28 105 16Z" fill={metal} stroke={luz} strokeWidth=".8"/><path d="M105 16 120 11 135 16 120 28Z" fill={escuro} opacity=".45"/>
 </g>
 </svg>;
}
