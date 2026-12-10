import numpy as np, wave, sys
SR=44100; D=20.0; N=int(SR*D); rng=np.random.default_rng(7)
out=np.zeros(N)
def add(sig,t,g=1.0):
    i=int(t*SR); j=min(N,i+len(sig)); out[i:j]+=g*sig[:j-i]
def env(n,a=0.005,r=None):
    e=np.ones(n); ai=int(a*SR); e[:ai]=np.linspace(0,1,ai)
    if r: e*=np.exp(-np.arange(n)/(r*SR))
    return e
def kick():
    n=int(.45*SR); t=np.arange(n)/SR; f=45+110*np.exp(-t*30)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,.002,.18)
def hat():
    n=int(.06*SR); x=rng.standard_normal(n); x=np.diff(x,prepend=0); return x*env(n,.001,.015)*.35
def whoosh(dur=.5,up=True):
    n=int(dur*SR); x=rng.standard_normal(n); y=np.zeros(n); a=0
    cut=np.linspace(.02,.35,n) if up else np.linspace(.35,.02,n)
    for i in range(n): a+=cut[i]*(x[i]-a); y[i]=a
    e=np.sin(np.linspace(0,np.pi,n))**2; return y*e*1.6
def boom():
    n=int(2.2*SR); t=np.arange(n)/SR; f=60*np.exp(-t*.6)+28
    s=np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,.003,.9)
    return s+0.3*rng.standard_normal(n)*env(n,.001,.05)
def tick():
    n=int(.04*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*2400*t)*env(n,.0005,.006)*.5
def glitch(dur=.35):
    n=int(dur*SR); fr=np.repeat(rng.uniform(80,900,int(dur*40)+2),SR//40)[:n]; x=np.sign(np.sin(2*np.pi*fr*np.arange(len(fr))/SR))
    return x*.25*env(n,.001)
def drone(t0,t1,f=55):
    n=int((t1-t0)*SR); t=np.arange(n)/SR
    s=(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.5*t)+.3*np.sin(2*np.pi*f*2.01*t))*.18
    e=np.minimum(1,np.minimum(t/1.0,(t[-1]-t)/0.6)); add(s*e,t0)
# timeline (bate com build.py)
cuts=[0,3.2,5.6,8.6,11.2,14.0,17.0]
drone(0,20,55)
for c in cuts[1:]: add(whoosh(.45),c-.3,.5)
for k in range(7): add(tick(),0.2+k*0.45,.7)   # relógio lento
add(boom(),0.15,.8)            # mundo desacelera
add(boom(),5.6,.6)             # cérebro de mosca
bpm=100; b=60/bpm; t=8.6
while t<14.0:
    add(kick(),t,.9); add(hat(),t+b/2,.8); t+=b
add(glitch(.4),11.2,.9)        # radar
add(glitch(.25),14.0,.8)       # NUPOA
add(boom(),14.0,.7)
add(boom(),17.0,.9)            # cartela final
fade=int(.8*SR); out[-fade:]*=np.linspace(1,0,fade)
out/=np.max(np.abs(out))*1.12
w=wave.open(sys.argv[1],"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
