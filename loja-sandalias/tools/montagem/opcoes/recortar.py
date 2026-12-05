import sys, os
from PIL import Image, ImageFilter
HERE=os.path.dirname(os.path.abspath(__file__)); SRC=HERE+'/th/'; OUT=HERE+'/../../../public/img/opcoes/'
os.makedirs(OUT, exist_ok=True)
IVORY=(246,241,234)
def patch(im, box, dy):
    x0,y0,x1,y1=box
    src=im.crop((x0,y0-dy,x1,y1-dy))
    mask=Image.new('L',(x1-x0,y1-y0),0)
    m=Image.new('L',(x1-x0-16,y1-y0-16),255); mask.paste(m,(8,8)); mask=mask.filter(ImageFilter.GaussianBlur(5))
    im.paste(src,(x0,y0),mask)
def clean(name, sandalia):
    im=Image.open(SRC+name+'.png').convert('RGBA')
    if sandalia:
        for dx in (0,385): patch(im,(172+dx,455,342+dx,635),265)
    else:
        for dx in (0,383): patch(im,(175+dx,348,355+dx,474),268)
    bg=Image.new('RGBA',im.size,IVORY+(255,)); bg.alpha_composite(im); return bg.convert('RGB')
def save(img, out, w):
    img=img.resize((w,round(img.height*w/img.width)),Image.LANCZOS)
    img.save(OUT+out+'.jpg',quality=80,optimize=True,progressive=True)
for f in sorted(os.listdir(SRC)):
    n=f[:-4]
    if n.startswith('full'): continue
    sand = n=='formato-sandalia'
    im=clean(n,sand)
    if n.startswith('formato'): save(im,n,360)
    elif n.startswith('sola'): save(im.crop((0,0,460,940)),n,240)
    else: save(im.crop((40,190,470,720)),n,280)
print(os.listdir(OUT))
