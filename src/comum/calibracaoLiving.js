// Coordenadas próprias dos dez WebP, medidas na grade de 720 × 768.
// A linha é conservadora na testa: não se reutilizam máscaras de outra pose.
const medidas={
 'modelo-01':{tecido:[116,264,630,767],escudo:[398,360,36,42],linha:[[230,100],[248,83],[280,74],[321,71],[360,77],[392,90],[410,109]]},
 'modelo-02':{tecido:[120,272,606,767],escudo:[438,370,36,42],linha:[[254,133],[282,118],[319,104],[353,95],[388,89],[423,108],[463,142]]},
 'modelo-03':{tecido:[130,270,613,767],escudo:[438,358,36,42],linha:[[236,134],[260,119],[290,98],[325,94],[362,99],[405,118],[444,151]]},
 'modelo-04':{tecido:[116,274,615,767],escudo:[438,365,36,42],linha:[[256,108],[277,81],[310,69],[352,69],[392,73],[422,87],[449,110]]},
 'modelo-05':{tecido:[119,264,620,767],escudo:[438,367,36,42],linha:[[231,140],[257,116],[290,94],[321,87],[358,89],[396,105],[432,136]]},
 'modelo-06':{tecido:[118,274,609,767],escudo:[433,371,36,42],linha:[[241,139],[266,116],[294,97],[327,92],[359,100],[400,112],[452,141]]},
 'modelo-07':{tecido:[111,264,629,767],escudo:[433,358,36,42],linha:[[245,122],[270,95],[307,82],[345,82],[383,92],[415,105],[442,130]]},
 'modelo-08':{tecido:[120,264,625,767],escudo:[430,365,36,42],linha:[[234,127],[261,106],[292,90],[327,87],[361,92],[398,108],[430,133]]},
 'modelo-09':{tecido:[105,260,623,767],escudo:[430,357,36,42],linha:[[240,89],[267,73],[303,65],[341,64],[382,72],[414,94]]},
 'modelo-10':{tecido:[111,268,620,767],escudo:[430,368,36,42],linha:[[228,125],[250,105],[281,87],[316,80],[356,86],[395,98],[430,127]]}
};
export const CALIBRACAO_LIVING=Object.freeze(Object.fromEntries(Object.entries(medidas).map(([modelo,m])=>{
 const linha=Object.freeze(m.linha.map(Object.freeze));
 const cabelo=Object.freeze([linha[0][0]-12,12,linha.at(-1)[0]+12,Math.max(...linha.map(p=>p[1]))]);
 return [modelo,Object.freeze({modelo,tecido:Object.freeze(m.tecido),escudo:Object.freeze(m.escudo),cabelo,permitida:true,regiao:Object.freeze({modelo,cabelo,linha,pele:true,corCabelo:true,acessorio:null})})];
})));
