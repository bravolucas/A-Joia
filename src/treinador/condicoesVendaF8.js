// Parâmetros iniciais de design; negociação não é garantia de venda.
export function condicoesVendaF8({pedido,salario,livre=false,titular=false,contrato,queda=0,interesse,carencia=0,resistencia}={}){
 if(!Number.isSafeInteger(pedido)||pedido<0||!Number.isSafeInteger(salario)||salario<1)return null;
 if(livre)return {piso:0,ofertaAberta:true,resistencia:'normal',salarioExigido:salario};
 if(pedido<1)return null;
 queda=Number.isFinite(queda)?Math.max(0,queda):0;
 carencia=Number.isFinite(carencia)?Math.max(0,carencia):0;
 const alta=resistencia==='alta'||carencia>0||titular&&queda>=8;
 const fator=alta?1.25+(titular?.15:0)+Math.min(.5,Math.max(0,queda-8)*.015)+Math.min(.25,Math.max(0,carencia)*.2):titular?.96:contrato<=1?.82:.90;
 const piso=Math.max(1,Math.ceil(pedido*fator));
 const salarioExigido=Math.ceil(salario*(interesse==='baixo'?1.5:interesse==='moderado'?1.15:1));
 if(!Number.isSafeInteger(piso)||!Number.isSafeInteger(salarioExigido))return null;
 return {piso,ofertaAberta:true,resistencia:alta?'alta':titular?'moderada':'normal',salarioExigido};
}
