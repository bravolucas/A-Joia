import {expect} from '@playwright/test';
// O modal bloqueia o jogo até o usuário confirmar. Verificar o resumo DOM
// (não a árvore acessível atrás do modal) antes de dispensar a celebração.
export async function dispensarCelebracaoExpress(page){
 await expect(page.locator('.ex-v6-resumo-col h1')).toBeVisible({timeout:30000});
 const modal=page.locator('dialog.ex-aviso-titulo[open]');
 if(await modal.isVisible())await modal.getByRole('button',{name:'Fechar celebração',exact:true}).click();
 await expect(modal).toHaveCount(0);
}
