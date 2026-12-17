import {MODELO_02} from './calibracaoModelo02.js';
import {MODELO_03} from './calibracaoModelo03.js';
import {MODELO_04} from './calibracaoModelo04.js';
import {MODELO_05} from './calibracaoModelo05.js';
import {MODELO_06} from './calibracaoModelo06.js';
import {MODELO_07} from './calibracaoModelo07.js';
import {MODELO_08} from './calibracaoModelo08.js';
import {MODELO_09} from './calibracaoModelo09.js';
import {MODELO_10} from './calibracaoModelo10.js';
// Coordenadas preliminares medidas nos 28 WebP do modelo 01 (720×768).
// Não reutilizar as regiões do modelo A. Escudos só em áreas livres.
const MODELO_01={
 "aplausos": [
  [
   216,
   84,
   356,
   136
  ],
  [
   152,
   308,
   520,
   632
  ]
 ],
 "apresentacao-camisa": [
  [
   248,
   112,
   336,
   152
  ],
  [
   300,
   288,
   596,
   720
  ],
  [
   484,
   348,
   44,
   48
  ]
 ],
 "bola-ouro-a": [
  [
   248,
   16,
   392,
   72
  ]
 ],
 "conducao-bola": [
  [
   324,
   108,
   396,
   156
  ],
  [
   248,
   204,
   468,
   428
  ]
 ],
 "conducao-capitao": [
  [
   324,
   12,
   412,
   52
  ],
  [
   248,
   116,
   476,
   312
  ]
 ],
 "corrida-comemoracao": [
  [
   320,
   16,
   408,
   56
  ],
  [
   264,
   120,
   472,
   360
  ]
 ],
 "derrota": [
  [
   340,
   176,
   432,
   236
  ],
  [
   244,
   292,
   468,
   492
  ]
 ],
 "despedida-chuteiras": [
  [
   244,
   108,
   336,
   144
  ],
  [
   188,
   236,
   448,
   444
  ]
 ],
 "determinacao": [
  [
   220,
   240,
   432,
   320
  ],
  [
   112,
   556,
   592,
   764
  ],
  [
   464,
   644,
   48,
   52
  ]
 ],
 "drible-lateral": [
  [
   324,
   132,
   404,
   176
  ],
  [
   224,
   228,
   492,
   432
  ]
 ],
 "frustracao-maos-cabeca": [
  [
   272,
   212,
   432,
   352
  ],
  [
   144,
   488,
   572,
   764
  ]
 ],
 "gala-aceno": [
  [
   348,
   200,
   504,
   260
  ]
 ],
 "gala-aplausos": [
  [
   220,
   172,
   376,
   236
  ]
 ],
 "gala-confianca": [
  [
   236,
   192,
   392,
   252
  ]
 ],
 "gala-decepcao": [
  [
   240,
   168,
   380,
   228
  ]
 ],
 "gala-gratidao": [
  [
   240,
   172,
   400,
   228
  ]
 ],
 "gala-neutro": [
  [
   260,
   180,
   452,
   264
  ]
 ],
 "gala-segundo-lugar": [
  [
   252,
   168,
   420,
   260
  ]
 ],
 "gol-deslizando": [
  [
   232,
   148,
   332,
   196
  ],
  [
   184,
   276,
   464,
   500
  ]
 ],
 "jogador-neutro": [
  [
   252,
   236,
   456,
   316
  ],
  [
   124,
   580,
   608,
   764
  ],
  [
   496,
   640,
   48,
   52
  ]
 ],
 "mao-no-peito": [
  [
   232,
   196,
   408,
   260
  ],
  [
   140,
   500,
   600,
   764
  ]
 ],
 "reabilitacao": [
  [
   292,
   120,
   384,
   168
  ],
  [
   224,
   248,
   488,
   456
  ]
 ],
 "saudacao-agasalho": [
  [
   308,
   192,
   452,
   240
  ],
  [
   196,
   444,
   628,
   764
  ]
 ],
 "silencio": [
  [
   252,
   196,
   428,
   264
  ],
  [
   132,
   500,
   600,
   764
  ],
  [
   508,
   596,
   48,
   52
  ]
 ],
 "treinador-prancheta": [
  [
   252,
   16,
   388,
   60
  ]
 ],
 "treino-concentracao": [
  [
   300,
   116,
   388,
   156
  ],
  [
   196,
   264,
   528,
   500
  ],
  [
   444,
   320,
   32,
   36
  ]
 ],
 "vitoria-ajoelhado": [
  [
   256,
   12,
   352,
   56
  ],
  [
   200,
   168,
   484,
   396
  ]
 ],
 "vitoria": [
  [
   268,
   180,
   464,
   256
  ],
  [
   156,
   496,
   620,
   764
  ],
  [
   500,
   584,
   48,
   52
  ]
 ]
};
// Registro explícito dos modelos liberados: o CI exige todos os arquivos de cada um.
const CALIBRACOES=Object.freeze({'modelo-01':MODELO_01,'modelo-02':MODELO_02,'modelo-03':MODELO_03,'modelo-04':MODELO_04,'modelo-05':MODELO_05,'modelo-06':MODELO_06,'modelo-07':MODELO_07,'modelo-08':MODELO_08,'modelo-09':MODELO_09,'modelo-10':MODELO_10});
export const MODELOS_CALIBRADOS=Object.freeze(Object.keys(CALIBRACOES));
export function calibracaoIdentidade(modelo,id){
 if(!Object.hasOwn(CALIBRACOES,modelo)||!Object.hasOwn(CALIBRACOES[modelo],id))return null;
 const [cabelo,tecido,escudo]=CALIBRACOES[modelo][id];return {modelo,cabelo,tecido:tecido||(id==='treinador-prancheta'?[140,224,580,660]:null),escudo:escudo||null};
}
export function enquadramentoIdentidade(cal){
 if(!cal)return null;
 const [x0,y0,x1]=cal.cabelo;
 const y=Math.max(0,y0-12);
 const largura=Math.round(Math.max(1,Math.min(680,Math.max(245,(x1-x0)*3.25),(768-y)/1.12))),altura=Math.min(768-y,Math.round(largura*1.12));
 const x=Math.round(Math.max(0,Math.min(720-largura,(x0+x1-largura)/2)));
 return {x,y,largura,altura,viewBox:[x,y,largura,altura].join(' ')};
}
