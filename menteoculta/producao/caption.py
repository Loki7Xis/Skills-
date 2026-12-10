# Renderiza uma legenda PNG 1080x1920 transparente. Palavras entre *asteriscos* ficam amarelas.
import sys
from PIL import Image, ImageDraw, ImageFont
FONT="/tmp/claude-0/s/670300200518/scratchpad/fonts/RobotoCondensed.ttf"
def render(text,out,y=0.62,size=78):
    W,H=1080,1920
    img=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(img)
    f=ImageFont.truetype(FONT,size)
    try: f.set_variation_by_axes([800])
    except Exception: pass
    toks=[(t.strip("*"),t.startswith("*")) for t in text.split()]
    sp=f.getlength(" ")
    widths=[f.getlength(t) for t,_ in toks]
    # quebra em linhas de no máximo 900px
    lines=[[]];lw=[0]
    for (t,k),w in zip(toks,widths):
        if lw[-1] and lw[-1]+sp+w>900: lines.append([]);lw.append(0)
        lines[-1].append((t,k,w)); lw[-1]+=(sp if lw[-1] else 0)+w
    lh=size*1.15; y0=H*y-lh*len(lines)/2
    for i,ln in enumerate(lines):
        x=(W-lw[i])/2
        for t,k,w in ln:
            d.text((x,y0+i*lh),t,font=f,fill=(255,214,10) if k else (255,255,255),stroke_width=7,stroke_fill=(0,0,0))
            x+=w+sp
    img.save(out)
if __name__=="__main__":
    render(sys.argv[1],sys.argv[2],*(float(a) for a in sys.argv[3:]))
