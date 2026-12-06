"""Generate review sheets, flag detached alpha fragments, repair two known defects.
No blanket recolouring or resizing of source assets. QA branch only.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy.ndimage import label, binary_dilation
import json
import struct
root=Path('arte/jornada/personagens/identidades')
out=Path('qa-visual')
out.mkdir(exist_ok=True)
models=sorted(root.glob('modelo-*'))
assert len(models)==10
poses=sorted(p.stem for p in models[0].glob('*.webp'))
assert len(poses)==28
fix={('modelo-01','frustracao-maos-cabeca'),('modelo-04','frustracao-maos-cabeca')}
report=[]
for model in models:
    assert sorted(p.stem for p in model.glob('*.webp'))==poses
    for pose in poses:
        path=model/(pose+'.webp')
        im=Image.open(path).convert('RGBA')
        a=np.array(im)
        assert im.size==(720,768)
        labs,n=label(a[:,:,3]>12,structure=np.ones((3,3)))
        counts=np.bincount(labs.ravel());counts[0]=0
        main=int(counts.argmax())
        detached=(labs!=main)&(labs!=0)
        size=int(detached.sum())
        entry={'model':model.name,'pose':pose,'detached_pixels':size,'components':int(n)}
        if (model.name,pose) in fix:
            # Remove only pixels disconnected from the principal subject;
            # protect a 2px antialias band and keep original main-component RGB.
            keep=binary_dilation(labs==main,iterations=2)
            remove=(~keep)&(a[:,:,3]>0)
            if remove.any():
                a[remove]=0
                Image.fromarray(a).save(path,format='WEBP',lossless=True,method=6)
                # Lossless VP8L may omit VP8X; retain the catalogue's extended RGBA container.
                data=path.read_bytes()
                if data[12:16]!=b'VP8X':
                    assert data[12:16]==b'VP8L'
                    ext=b'VP8X'+struct.pack('<I',10)+bytes([16,0,0,0])+(719).to_bytes(3,'little')+(767).to_bytes(3,'little')
                    data=data[:4]+struct.pack('<I',len(data)-8+len(ext))+data[8:12]+ext+data[12:]
                    path.write_bytes(data)
                with Image.open(path) as check:
                    assert np.array_equal(np.array(check.convert('RGBA'))[a[:,:,3]>0],a[a[:,:,3]>0])
            entry['removed_pixels']=int(remove.sum())
        report.append(entry)
font=ImageFont.load_default()
for j in range(0,len(poses),4):
    subset=poses[j:j+4]
    w,h=140,170
    sheet=Image.new('RGB',(10*w, len(subset)*h),'#13253b')
    d=ImageDraw.Draw(sheet)
    for r,pose in enumerate(subset):
        for c,model in enumerate(models):
            im=Image.open(model/(pose+'.webp')).convert('RGBA')
            im.thumbnail((w-8,h-28),Image.Resampling.LANCZOS)
            x=c*w+(w-im.width)//2;y=r*h+19
            sheet.paste(im,(x,y),im)
            d.text((c*w+4,r*h+4),model.name+' '+pose[:17],font=font,fill='white')
    sheet.save(out/f'folha-{j//4+1:02d}.jpg',quality=90)
(out/'relatorio.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps({'images':len(report),'known_repairs':[x for x in report if 'removed_pixels'in x],'largest_detached':sorted(report,key=lambda x:x['detached_pixels'],reverse=True)[:20]},indent=2))
