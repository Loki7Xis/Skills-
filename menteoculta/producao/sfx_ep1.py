import numpy as np, wave, sys
SR=44100; D=32.0; N=int(SR*D); rng=np.random.default_rng(7)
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
# timeline — ep1 prévia (32 s)
def ring(dur=1.2):
    n=int(dur*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*1750*t)+.6*np.sin(2*np.pi*2630*t))*np.exp(-t*4)*.35*(1+np.sign(np.sin(2*np.pi*22*t)))/2
def thud():
    n=int(.35*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*(90*np.exp(-t*12)+50)*t)*np.exp(-t*14)+.4*rng.standard_normal(n)*np.exp(-t*60)
def engine(t0,t1):
    n=int((t1-t0)*SR); t=np.arange(n)/SR; f=70+8*np.sin(2*np.pi*.7*t)
    s=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.12+.08*rng.standard_normal(n); e=np.minimum(1,np.minimum(t/.3,(t[-1]-t)/.3)); add(s*e,t0)
cuts=[0,3.6,5.6,9.6,12.6,15.4,18.0,20.8,25.4,28.4]
drone(0,32,55)
for c in cuts[1:]: add(whoosh(.45),c-.3,.5)
for k in range(8): add(tick(),0.2+k*0.42,.7)
add(boom(),0.25,.8)
add(boom(),5.6,.5)
add(thud(),10.7,.9); add(ring(1.2),10.7,.8)
bpm=104; b=60/bpm; t=15.4
while t<25.2:
    add(kick(),t,.8); add(hat(),t+b/2,.7); t+=b
engine(15.4,20.8)
add(boom(),23.0,.9); add(whoosh(.9,False),23.1,.6); add(thud(),23.5,.6)
add(glitch(.4),25.4,.85); add(glitch(.25),27.6,.6)
add(boom(),28.4,.8); add(boom(),30.0,.9)
fade=int(.8*SR); out[-fade:]*=np.linspace(1,0,fade)
out/=np.max(np.abs(out))*1.12
w=wave.open(sys.argv[1],"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
