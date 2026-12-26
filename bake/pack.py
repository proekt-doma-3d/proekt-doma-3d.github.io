import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur
with open('charts.txt') as f:
 W,H=map(int,f.readline().split())
 data=np.fromfile(sys.argv[1],dtype='f').reshape(H,W,4)
 out=np.zeros_like(data)
 for row in f:
  a,c,l,u,b,v,w,h,x,y=map(int,row.split())
  ao,direct,bounce,lamps=np.moveaxis(data[y:y+h,x:x+w],2,0)
  ao=.5*blur(ao,.66)+.5*blur(ao,1.3)
  direct=blur(direct,1.85)
  bounce=blur(bounce,3.8)
  m=np.stack([ao,np.sqrt(direct*1.95),np.sqrt(bounce*5),.22+.78*np.sqrt(blur(lamps,.84))],axis=-1)
  out[y-4:y+h+4,x-4:x+w+4]=np.pad(m,((4,4),(4,4),(0,0)),mode='edge')
Image.fromarray(np.uint8(np.clip(out*255+.5,0,255))).save(sys.argv[2],quality=98,method=6,alpha_quality=94)
