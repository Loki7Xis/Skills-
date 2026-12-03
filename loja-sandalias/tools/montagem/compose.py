import sys, math, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage
S=sys.argv[1]
cut=Image.open(f'{S}/cut-isnet-general-use.png').convert('RGBA')
rgb=np.array(cut)[...,:3].astype(float); alpha=np.array(cut)[...,3]; H,W=alpha.shape
m=np.array(Image.open(f'{S}/strap-mask.png'))>127
lab,n=ndimage.label(m); sizes=ndimage.sum(m,lab,range(1,n+1)); m=np.isin(lab,np.argsort(sizes)[-2:]+1); m=ndimage.binary_fill_holes(m)
ms=np.array(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.5)))/255.0
L=rgb.mean(axis=2)/255.0
sole_r=(alpha>200)&(~m)

# eixo central de cada braço da tira: por linha, os trechos da máscara
arms={}  # (sandália, lado) -> lista de (x,y,largura)
for y in range(372,946,3):
    for s,(x0,x1) in enumerate([(0,W//2),(W//2,W)]):
        row=m[y,x0:x1]; segs=[]; inn=False
        for x,v in enumerate(row):
            if v and not inn: st=x; inn=True
            if not v and inn: segs.append((st+x0,x+x0)); inn=False
        segs=[g for g in segs if g[1]-g[0]>12]
        if len(segs)==2:
            for k,g in zip(('esq','dir'),segs): arms.setdefault((s,k),[]).append(((g[0]+g[1])/2,y,g[1]-g[0]))
# suaviza o eixo e mede o comprimento ao longo da tira
for k,a in arms.items():
    xs=np.convolve([p[0] for p in a],np.ones(7)/7,mode='same'); xs[:3]=[p[0] for p in a[:3]]; xs[-3:]=[p[0] for p in a[-3:]]
    arms[k]=[(xs[i],a[i][1],a[i][2]) for i in range(len(a))]
SW=float(np.median([p[2] for a in arms.values() for p in a]))
def arclen(arm):
    d=[0.0]
    for (x0,y0,_),(x1,y1,_) in zip(arm,arm[1:]): d.append(d[-1]+math.hypot(x1-x0,y1-y0))
    return d
def along(arm, t):
    """ponto e ângulo a uma fração t do comprimento do braço (0 = topo, 1 = ponta)"""
    d=arclen(arm); target=t*d[-1]; i=max(0,min(len(arm)-2,int(np.searchsorted(d,target))-1))
    (x0,y0,w0),(x1,y1,w1)=arm[i],arm[i+1]; f=(target-d[i])/max(1e-6,d[i+1]-d[i])
    return x0+(x1-x0)*f,y0+(y1-y0)*f,math.degrees(math.atan2(y1-y0,x1-x0)),SW

def tint(color, region, metal=False):
    ref=np.percentile(L[region],92); sh=np.clip(L/ref,0,1.3)[...,None]; c=np.array(color,float)/255
    if metal:
        g=np.linspace(0,1,W)[None,:,None]*0+np.linspace(0,1,H)[:,None,None]
        band=0.75+0.5*np.sin(g*math.pi*6+np.linspace(0,3,W)[None,:,None])**2
        base=c*np.clip(sh**1.6*band,0,1.4)
        return np.clip((base+(1-c)*np.clip(sh-0.97,0,1)*6)*255,0,255)
    out=np.where(sh<=1, c*sh, c+(1-c)*(sh-1)*2.2)
    return np.clip(out*255,0,255)

def paste(im, piece, cx, cy, width, angle, shadow=0.35):
    p=piece.resize((int(width),int(piece.height*width/piece.width)),Image.LANCZOS).rotate(-angle,expand=True,resample=Image.BICUBIC)
    if shadow:
        sa=p.split()[3].filter(ImageFilter.GaussianBlur(max(2,width/18))).point(lambda v:int(v*shadow))
        sh=Image.new('RGBA',p.size,(20,10,5,0)); sh.putalpha(sa)
        im.alpha_composite(sh,(int(cx-p.width/2+width*0.04),int(cy-p.height/2+width*0.07)))
    im.alpha_composite(p,(int(cx-p.width/2),int(cy-p.height/2)))

def compose(sole, strap, metal=False, orn=None, stones=False):
    a=tint(sole,sole_r); b=tint(strap,m,metal)
    out=a*(1-ms[...,None])+b*ms[...,None]
    im=Image.new('RGBA',(W,H),(0,0,0,0))
    sh=Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(14)).point(lambda v:int(v*0.22)); g=Image.new('RGBA',(W,H),(60,40,30,0)); g.putalpha(sh)
    im.alpha_composite(g,(10,16))
    im.alpha_composite(Image.fromarray(np.dstack([out.astype('uint8'),alpha]),'RGBA'))
    orn_pos={(0,'esq'):0.44,(1,'dir'):0.44}
    if stones:
        cr=Image.open(f'{S}/hq-cristal.png')
        for key,arm in arms.items():
            total=arclen(arm)[-1]; size=SW*1.2; step=size*0.9
            nst=int(total//step); off=(total-nst*step)/2
            for j in range(nst+1):
                t=(off+j*step)/total
                if orn and key in orn_pos and abs(t-orn_pos[key])<0.17: continue
                x,y,ang,w=along(arm,t)
                paste(im,cr,x,y,size,j*37%360,shadow=0.3)
    if orn:
        o=Image.open(f'{S}/{orn}')
        for key,t in orn_pos.items():
            x,y,ang,w=along(arms[key],t)
            piece=o if key[1]=='esq' else o.transpose(Image.FLIP_LEFT_RIGHT)
            tilt=(ang-90)*0.5
            paste(im,piece,x+(42 if key[1]=='esq' else -42),y,SW*4.0,tilt)
    return im
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',22)
combos=[('Rosa chá · tiras rosé com cristais · girassol',(206,152,142),(190,118,118),False,'hq-girassol.png',True),
        ('Preta · tiras douradas · borboleta',(38,36,38),(212,168,82),True,'hq-borboleta.png',False),
        ('Nude · tiras brancas com cristais',(222,192,168),(250,248,245),False,None,True),
        ('Azul-marinho · tiras prata · girassol',(34,48,84),(200,204,212),True,'hq-girassol.png',False)]
tiles=[]
for t,s,st,met,o,stn in combos:
    im=compose(s,st,met,o,stn); bg=Image.new('RGBA',(W,H+60),(250,247,242,255)); bg.alpha_composite(im)
    d=ImageDraw.Draw(bg); d.rectangle([0,H,W,H+60],fill=(26,24,22)); d.text((24,H+16),t,font=font,fill=(240,230,210))
    tiles.append(bg.convert('RGB'))
    if o=='hq-girassol.png' and stn: bg.convert('RGB').save(f'{S}/montagem-destaque.jpg',quality=92)
sheet=Image.new('RGB',(W*2+30,(H+60)*2+30),(250,247,242))
for i,t in enumerate(tiles): sheet.paste(t,((i%2)*(W+30),(i//2)*(H+90)))
sheet.resize((sheet.width//2,sheet.height//2),Image.LANCZOS).save(f'{S}/prototipo-v2.jpg',quality=92)
print('braços',{k:len(v) for k,v in arms.items()})
