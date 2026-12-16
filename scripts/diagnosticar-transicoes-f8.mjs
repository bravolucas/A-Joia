import {readFileSync} from 'node:fs';
import {diagnosticarTransicoesF8} from '../tests/helpers/diagnosticar-transicoes-f8.mjs';
const arquivos=process.argv.slice(2);
if(!arquivos.length)throw Error('Informe relatórios JSON da auditoria de elencos.');
for(const path of arquivos)console.log(JSON.stringify({path,...diagnosticarTransicoesF8(JSON.parse(readFileSync(path,'utf8')))},null,2));
