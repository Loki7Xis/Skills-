import numpy as np, onnxruntime as ort
from PIL import Image
_s=None
def up4(img):
    """Real-ESRGAN x4 em blocos de 64 px com sobreposição."""
    global _s
    if _s is None: _s=ort.InferenceSession(__import__('os').environ.get('ESRGAN_ONNX','models/esrgan.onnx'),providers=['CPUExecutionProvider'])
    a=np.asarray(img.convert('RGB')).astype(np.float32)/255
    H,W,_=a.shape; T,O=64,8; st=T-2*O
    ph=(-(H-2*O))%st; pw=(-(W-2*O))%st
    p=np.pad(a,((O,O+ph),(O,O+pw),(0,0)),mode='reflect')
    out=np.zeros(((H+ph)*4,(W+pw)*4,3),np.float32)
    for y in range(0,H+ph,st):
        for x in range(0,W+pw,st):
            t=p[y:y+T,x:x+T]
            if t.shape[:2]!=(T,T): t=np.pad(t,((0,T-t.shape[0]),(0,T-t.shape[1]),(0,0)),mode='reflect')
            r=_s.run(None,{'input.1':t.transpose(2,0,1)[None]})[0][0].transpose(1,2,0)
            r=r[O*4:(T-O)*4,O*4:(T-O)*4]
            hh=min(st*4,out.shape[0]-y*4); ww=min(st*4,out.shape[1]-x*4)
            out[y*4:y*4+hh,x*4:x*4+ww]=r[:hh,:ww]
    return Image.fromarray((np.clip(out[:H*4,:W*4],0,1)*255).astype(np.uint8))
