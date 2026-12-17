"""Verify actual alpha compositing, not hidden RGB of transparent WebP pixels."""
from pathlib import Path
from PIL import Image
import numpy as np
import json
root=Path('arte/jornada/personagens/identidades')
out=Path('docs/qa-visual/composicao')
out.mkdir(parents=True,exist_ok=True)
items=[('modelo-01','silencio'),('modelo-01','frustracao-maos-cabeca'),('modelo-01','determinacao'),('modelo-04','frustracao-maos-cabeca'),('modelo-04','corrida-comemoracao'),('modelo-01','gol-deslizando')]
report=[]
for model,pose in items:
 im=Image.open(root/model/(pose+'.webp')).convert('RGBA')
 a=np.array(im)
 assert im.size==(720,768)
 entry={'modelo':model,'pose':pose,'opacos':int((a[:,:,3]==255).sum()),'transparentes':int((a[:,:,3]==0).sum())}
 if model=='modelo-01' and pose=='silencio':
  entry['alpha_barras']=[int(a[407:417,445:,3].max()),int(a[455:465,445:,3].max())]
  assert entry['alpha_barras']==[0,0]
 if model=='modelo-01' and pose=='frustracao-maos-cabeca':
  entry['alpha_barra']=int(a[703:713,550:,3].max())
  assert entry['alpha_barra']==0
 canvas=Image.new('RGB',(1440,768),'#13253b')
 canvas.paste(im,(0,0),im)
 canvas.paste('#f1f3f6',(720,0,1440,768))
 canvas.paste(im,(720,0),im)
 canvas.save(out/(model+'-'+pose+'.jpg'),quality=94)
 report.append(entry)
(out/'verificacao.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report,indent=2))
