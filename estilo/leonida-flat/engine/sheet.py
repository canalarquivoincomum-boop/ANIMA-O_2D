#!/usr/bin/env python3
# sheet.py DIR OUT_PREFIX [cols rows tw] — folhas de contato dos PNG de DIR (nome tNNNN.NN.png)
import sys,glob,os
from PIL import Image,ImageDraw
d,outp=sys.argv[1],sys.argv[2]; cols=int(sys.argv[3]) if len(sys.argv)>3 else 3; rows=int(sys.argv[4]) if len(sys.argv)>4 else 4; tw=int(sys.argv[5]) if len(sys.argv)>5 else 640
fs=sorted(glob.glob(d+'/t*.png')); th=tw*9//16; per=cols*rows
for si in range(0,len(fs),per):
    im=Image.new('RGB',(cols*tw,rows*th),(20,20,30)); dr=ImageDraw.Draw(im)
    for k,fp in enumerate(fs[si:si+per]):
        t=Image.open(fp).convert('RGB').resize((tw,th)); x,y=(k%cols)*tw,(k//cols)*th; im.paste(t,(x,y)); dr.rectangle([x,y,x+78,y+16],fill=(0,0,0)); dr.text((x+3,y+2),os.path.basename(fp)[1:-4]+'s',fill=(255,255,0))
    im.save('%s_%02d.jpg'%(outp,si//per),quality=88)
print(len(fs),'quadros')
