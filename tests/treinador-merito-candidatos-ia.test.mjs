import test from 'node:test';
import assert from 'node:assert/strict';
import {notaCandidatoLivreIA} from '../src/treinador/mercadoTecnicosIA.js';
test('campanha recente diferencia candidatos de reputação igual',()=>{
 const base={reputacao:60,temporadas:5};
 const vencedor={...base,ultima:{ano:2025,delta:4,campeao:true}};
 const outro={...base,ultima:{ano:2025,delta:-4}};
 assert.ok(notaCandidatoLivreIA(vencedor,65,2026)>notaCandidatoLivreIA(outro,65,2026));
 assert.equal(notaCandidatoLivreIA(vencedor,65,2030),notaCandidatoLivreIA(outro,65,2030));
});
