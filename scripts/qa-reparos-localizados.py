"""Repair known non-subject pixels in model 01, retaining original dimensions and RGBA."""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import label,binary_dilation
import struct
root=Path('arte/jornada/personagens/identidades/modelo-01')
for pose in ['silencio','frustracao-maos-cabeca','determinacao']:
 p=root/(pose+'.webp')
 a=np.array(Image.open(p).convert('RGBA'))
 assert a.shape==(768,720,4)
 before=a.copy()
 mask=np.zeros(a.shape[:2],dtype=bool)
 if pose=='silencio':
  # Horizontal stripes in empty background to the right of the neck.
  mask[407:417,445:]=True
  mask[455:465,445:]=True
 elif pose=='frustracao-maos-cabeca':
  # Horizontal blue bar in the empty area to the right of the torso.
  mask[703:713,550:]=True
 else:
  # Only isolated blue specks; never remove a body part or any accessory.
  labs,_=label(a[:,:,3]>12,structure=np.ones((3,3)))
  counts=np.bincount(labs.ravel());counts[0]=0
  main=counts.argmax()
  mask=(~binary_dilation(labs==main,iterations=2)) & (a[:,:,3]>0)
  assert mask.sum()<5000
 mask &= a[:,:,3]>0
 a[mask]=0
 if not mask.any():
  print(p,'already clean');continue
 assert np.array_equal(a[~mask],before[~mask])
 Image.fromarray(a).save(p,format='WEBP',lossless=True,method=6)
 data=p.read_bytes()
 if data[12:16]!=b'VP8X':
  assert data[12:16]==b'VP8L'
  ext=b'VP8X'+struct.pack('<I',10)+bytes([16,0,0,0])+(719).to_bytes(3,'little')+(767).to_bytes(3,'little')
  p.write_bytes(data[:4]+struct.pack('<I',len(data)-8+len(ext))+data[8:12]+ext+data[12:])
 check=np.array(Image.open(p).convert('RGBA'))
 assert np.array_equal(check[a[:,:,3]>0],a[a[:,:,3]>0])
 assert not check[mask,3].any()
 print(p,'pixels removed',int(mask.sum()))
