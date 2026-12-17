import {test,expect} from '@playwright/test';
import fs from 'node:fs';
const url='http://127.0.0.1:4173/A-Joia/';
test('menu não carrega painel de backup até a primeira abertura e conserva montagem',async({page})=>{
 const manifest=fs.existsSync('dist/.vite/manifest.json')?JSON.parse(fs.readFileSync('dist/.vite/manifest.json','utf8')):null;
 const chave=Object.keys(manifest||{}).find(k=>k.endsWith('/ImportarBackupHistoria.jsx'));
 if(manifest)expect(chave).toBeTruthy();
 const arquivo=chave?manifest[chave].file:null,requests=[],erros=[];
 page.on('request',r=>requests.push(new URL(r.url()).pathname));
 page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url);
 await expect(page.getByRole('heading',{name:'Modo História'})).toBeVisible();
 const detalhes=page.getByText('Importar backup de treinador História',{exact:true});
 const entrada=page.getByLabel('Arquivo JSON',{exact:true});
 await expect(entrada).toHaveCount(0);
 if(arquivo)expect(requests.some(p=>p.endsWith('/'+arquivo))).toBe(false);
 await detalhes.click();
 await expect(entrada).toBeVisible();
 if(arquivo)expect(requests.some(p=>p.endsWith('/'+arquivo))).toBe(true);
 await entrada.evaluate(el=>el.dataset.audit='montado');
 await detalhes.click();
 await expect(entrada).toHaveCount(1);
 await detalhes.click();
 await expect(entrada).toBeVisible();
 expect(await entrada.getAttribute('data-audit')).toBe('montado');
 expect(erros).toEqual([]);
});

test('menu vazio não solicita catálogo completo do Museu antes de abrir acervo',async({page})=>{
 const manifest=fs.existsSync('dist/.vite/manifest.json')?JSON.parse(fs.readFileSync('dist/.vite/manifest.json','utf8')):null;
 // Rollup pode nomear o chunk compartilhado sem caminho de módulo no manifest.
 const chaves=Object.keys(manifest||{}).filter(k=>k.endsWith('/museu/museu.js')||/(^|\/)museu-[^/]+\.js$/.test(manifest[k].file||''));
 const arquivos=[...new Set(chaves.map(k=>manifest[k].file))];
 if(manifest)expect(arquivos).toHaveLength(1);
 const chave=chaves[0];
 if(manifest)expect(chave).toBeTruthy();
 const arquivo=chave?manifest[chave].file:null,requests=[],erros=[];
 page.on('request',r=>requests.push(new URL(r.url()).pathname));page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url);
 await expect(page.getByRole('heading',{name:'Modo História'})).toBeVisible();
 if(arquivo)expect(requests.some(p=>p.endsWith('/'+arquivo))).toBe(false);
 await page.getByRole('button',{name:'Meu museu',exact:true}).click();
 await expect.poll(()=>requests.some(p=>arquivo&&p.endsWith('/'+arquivo))||!arquivo).toBe(true);
 await expect(page.locator('.menu-carreiras')).toHaveCount(0);
 expect(erros).toEqual([]);
});
