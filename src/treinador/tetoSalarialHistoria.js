// Orçamento salarial História v2: meta econômica != autorização operacional.
// Todas as quantias em EUR mil; salários por mês. Não altera caixa, dívida ou contratos.
const dinheiro=(n)=>Number.isFinite(n)?Math.max(0,Math.round(n)):0;
export const VERSAO_TETO_SALARIAL_HISTORIA=2;
export function planejarTetoSalarialHistoria({meta,folha,saldo,divida=0}={}){
 const folhaBase=dinheiro(folha),metaSalarial=dinheiro(meta),caixa=dinheiro(saldo),debito=dinheiro(divida);
 // Uma margem prudente de até 15% da folha, financiável por até 30% do caixa
 // em 12 meses. Em dívida superior ao caixa não há margem de contingência.
 const margemContingencia=!Number.isFinite(saldo)||saldo<0||!Number.isFinite(divida)||divida<0||debito>caixa?0:Math.min(Math.floor(folhaBase*.15),Math.floor(caixa*.30/12));
 const tetoSalarial=Math.max(metaSalarial,folhaBase+margemContingencia);
 return {tetoSalarial,metaSalarial,folhaBaseOrcamento:folhaBase,margemContingencia,tetoSalarialVersao:VERSAO_TETO_SALARIAL_HISTORIA};
}
// Um clube acima do limite pode reduzir ou manter a folha, mas não ampliá-la.
export function podeAlterarFolhaHistoria(atual,projetada,teto){
 if(![atual,projetada,teto].every(Number.isFinite)||Math.min(atual,projetada,teto)<0)return false;
 return projetada<=teto||projetada<=atual;
}
