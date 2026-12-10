# Trilha da prévia do ep1 — música escura e grave contínua (lá menor) + só sons da cena. Sem whoosh nos cortes.
import numpy as np, wave, sys
SR=44100; D=32.0; N=int(SR*D); rng=np.random.default_rng(3); out=np.zeros(N)
def add(sig,t,g=1.0):
    i=int(t*SR); j=min(N,i+len(sig)); out[i:j]+=g*sig[:j-i]
def lp(x,a):
    y=np.zeros_like(x); s=0.
    for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
    return y
hz=lambda m: 440*2**((m-69)/12)
# acordes: Am  F  Dm  E  Am  F  C  E   (4 s cada)
chords=[[45,52,57,60],[41,48,53,57],[38,45,50,53],[40,47,52,56],[45,52,57,60],[41,48,53,57],[36,43,48,52],[40,47,52,56]]
t=np.arange(N)/SR
pad=np.zeros(N)
for ci,ch in enumerate(chords):
    a,b=ci*4.0,ci*4.0+4.4; m=(t>=a)&(t<b); tt=t[m]-a
    env=np.minimum(1,tt/1.2)*np.minimum(1,np.maximum(0,(4.4-tt)/1.0))
    s=sum(np.sin(2*np.pi*hz(n)*tt+np.sin(2*np.pi*.3*tt)*.4)*(.5 if n<48 else .25)+.12*np.sign(np.sin(2*np.pi*hz(n)*1.003*tt)) for n in ch)
    pad[m]+=s*env
pad=lp(pad,.06)*.35
# baixo pulsando (colcheias a 92 bpm), mais presente na ação
bpm=92; b=60/bpm; bass=np.zeros(N)
for ci,ch in enumerate(chords):
    for k in range(int(4/(b/2))):
        st=ci*4+k*b/2; n=int(.28*SR); tt=np.arange(n)/SR
        bass_n=np.sin(2*np.pi*hz(ch[0]-12)*tt)*np.exp(-tt*7); i=int(st*SR); j=min(N,i+n); bass[i:j]+=bass_n[:j-i]
bass*=np.where((t>15.4)&(t<25.4),.55,.28)
# piano discreto (notas do acorde, a cada 2 tempos)
piano=np.zeros(N)
for ci,ch in enumerate(chords):
    for k in range(0,int(4/b),2):
        st=ci*4+k*b; n=int(1.4*SR); tt=np.arange(n)/SR; note=ch[(k//2)%4]+12
        x=(np.sin(2*np.pi*hz(note)*tt)+.3*np.sin(4*np.pi*hz(note)*tt))*np.exp(-tt*3)
        i=int(st*SR); j=min(N,i+n); piano[i:j]+=x[:j-i]*.18
# bumbo suave só na sequência de ação
kick=np.zeros(N); tk=15.4
while tk<25.2:
    n=int(.35*SR); tt=np.arange(n)/SR; x=np.sin(2*np.pi*np.cumsum(45+90*np.exp(-tt*30))/SR)*np.exp(-tt*9); i=int(tk*SR); kick[i:i+n]+=x[:N-i][:n]*.5; tk+=b
out+=pad+bass+piano+kick
# --- sons da cena
def tick():
    n=int(.04*SR); tt=np.arange(n)/SR; return np.sin(2*np.pi*2400*tt)*np.exp(-tt*170)*.5
def thud():
    n=int(.4*SR); tt=np.arange(n)/SR; return np.sin(2*np.pi*(90*np.exp(-tt*12)+50)*tt)*np.exp(-tt*12)+.4*rng.standard_normal(n)*np.exp(-tt*60)
def ring(d=1.3):
    n=int(d*SR); tt=np.arange(n)/SR; return (np.sin(2*np.pi*1750*tt)+.6*np.sin(2*np.pi*2630*tt))*np.exp(-tt*4)*.3*(1+np.sign(np.sin(2*np.pi*22*tt)))/2
for k in range(8): add(tick(),.2+k*.42*(1+k*.08),.6)          # tique-taque desacelerando (câmera lenta)
add(thud(),10.7,1.0); add(ring(),10.72,.8)                       # relógio bate no chão
n=int(5.4*SR); tt=np.arange(n)/SR; f=68+10*np.sin(2*np.pi*.6*tt)
eng=(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.08+.05*lp(rng.standard_normal(n),.2))*np.minimum(1,np.minimum(tt/.3,(tt[-1]-tt)/.3)); add(eng,15.4)
add(thud(),23.4,.8)                                              # tropeço
n=int(.35*SR); add(np.sign(np.sin(2*np.pi*np.repeat(rng.uniform(200,900,16),n//16+1)[:n]*np.arange(n)/SR))*.12*np.exp(-np.arange(n)/SR*4),25.4)   # interferência do radar
n=int(2.5*SR); tt=np.arange(n)/SR; add(np.sin(2*np.pi*(40+20*np.exp(-tt))*tt)*np.exp(-tt*1.2)*.7,28.4)   # grave da revelação
fade=int(1.0*SR); out[-fade:]*=np.linspace(1,0,fade)
out/=np.max(np.abs(out))*1.05
w=wave.open(sys.argv[1],"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
