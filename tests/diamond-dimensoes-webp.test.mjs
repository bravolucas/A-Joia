import test from 'node:test';
import assert from 'node:assert/strict';
import {dimensoesWebP} from '../scripts/dimensoes-webp.mjs';
function riff(tipo,bytes){
 const b=Buffer.alloc(20+bytes.length+bytes.length%2);
 b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WEBP',8);b.write(tipo,12);b.writeUInt32LE(bytes.length,16);bytes.copy(b,20);return b;
}
test('lê dimensões VP8 e VP8L sem confundir nome do arquivo com resolução',()=>{
 const b=Buffer.alloc(10);b.writeUIntLE(0x2a019d,3,3);b.writeUInt16LE(1280,6);b.writeUInt16LE(720,8);
 assert.deepEqual(dimensoesWebP(riff('VP8 ',b)),[1280,720]);
 const l=Buffer.alloc(5);l[0]=0x2f;l.writeUInt32LE((768-1)|((432-1)<<14),1);
 assert.deepEqual(dimensoesWebP(riff('VP8L',l)),[768,432]);
 assert.throws(()=>dimensoesWebP(riff('VP8 ',b).subarray(0,-1)));
 assert.throws(()=>dimensoesWebP(riff('ANIM',Buffer.alloc(6))));
 assert.throws(()=>dimensoesWebP(riff('VP8 ',Buffer.alloc(10))));
});
