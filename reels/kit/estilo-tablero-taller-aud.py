import numpy as np, scipy.io.wavfile as w
from scipy.signal import butter, lfilter
SR=48000;DUR=27.9;N=int(SR*DUR);np.random.seed(13)
def env(n,a=.005,dec=.2):
    x=np.arange(n)/SR; return np.minimum(x/a,1)*np.exp(-x/dec)
def add(buf,s,at,g):
    i=int(at*SR)
    if i>=N or i<0: return
    j=min(N,i+len(s)); buf[i:j]+=s[:j-i]*g
_,v=w.read('voz.wav');voice=np.zeros(N);add(voice,v.astype(float)/32768,.25,1)
fx=np.zeros(N)
def tone(f,d=.15,dec=.05,a=.002):
    m=int(d*SR);x=np.arange(m)/SR;return np.sin(2*np.pi*f*x)*env(m,a,dec)
def pop(f0=900,d=.16):
    m=int(d*SR);x=np.arange(m)/SR;f=f0*np.exp(-x*18)+300;return np.sin(2*np.pi*np.cumsum(f)/SR)*env(m,.002,.05)
def noise(d,lo,hi):
    b,a=butter(2,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,np.random.randn(int(d*SR)))
def whoosh(d=.6):
    s=noise(d,500,7000);return s*np.sin(np.linspace(0,np.pi,len(s)))**2/np.abs(s).max()
def tick():
    s=noise(.03,2000,9000);return s*env(len(s),.0005,.006)/np.abs(s).max()
def impact():
    m=int(.7*SR);x=np.arange(m)/SR;return np.tanh(3*np.sin(2*np.pi*(42+70*np.exp(-x*22))*x))*np.exp(-x*5)
def chime():
    m=int(1.3*SR);x=np.arange(m)/SR;return sum(np.sin(2*np.pi*f*x)*np.exp(-x*(2.5+i)) for i,f in enumerate([1046.5,1318.5,1568,2093]))/3
def riser(d):
    s=noise(d,300,6000);return s*np.linspace(0,1,len(s))**2/np.abs(s).max()
def boing(d=.5):
    m=int(d*SR);x=np.arange(m)/SR;f=220+90*np.sin(2*np.pi*9*x)*np.exp(-x*5);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*5)
def fall(d=.5):
    m=int(d*SR);x=np.arange(m)/SR;f=1800-1300*x/d;return np.sin(2*np.pi*np.cumsum(f)/SR)*np.minimum(x/.03,1)*.5
def thud():
    m=int(.25*SR);x=np.arange(m)/SR;return np.sin(2*np.pi*(70+60*np.exp(-x*40))*x)*np.exp(-x*16)
def ding(f=1568):
    return (tone(f,.5,.18)+.5*tone(f*2,.5,.1))
import json
R=json.load(open('words.json'))
def T(k,n=0): return [s for t,s,e in R if t.startswith(k)][n]
def hit(f,x,g): add(fx,f,x,g)
def clank(f=900):
    return (tone(f,.4,.07)+.6*tone(f*2.41,.4,.05)+.4*tone(f*3.9,.4,.03))/1.6
def paper():
    s=noise(.12,900,6000);return s*env(len(s),.002,.03)/np.abs(s).max()
def scratch(x,d):
    n=int(d*SR);z=noise(d,2500,8000);m=np.abs(np.sin(np.arange(n)/SR*2*np.pi*6))**1.5;hit(z*m/np.abs(z).max(),x,.12)
hit(impact(),0,.18);hit(whoosh(.5),.0,.18);hit(clank(700),.06,.1)
hit(thud(),T('experiencia')+.15,.4);hit(impact(),T('experiencia')+.15,.24)
aA=T('A');hit(whoosh(.45),aA-.32,.2)
cs,ce=T('mismo',1),T('veces',1);ct=[aA+.1]+[cs+(ce-cs)*i/8 for i in range(9)]
for i,t in enumerate(ct): hit(paper(),t+.03,.2);hit(tone(330+45*i,.12,.04),t+.06,.13)
hit(impact(),ce+.1,.22);aL=T('La');hit(whoosh(.45),aL-.3,.2)
for i,t in enumerate([T('chiquita'),T('aprender'),T('algo'),T('oficio'),T('cada')]): hit(clank(780+95*i),t+.06,.17);hit(pop(700+90*i,.12),t+.22,.1)
aS=T('Son');hit(whoosh(.4),aS-.2,.18);f1=T('250')+.75;hit(riser(f1-aS),aS,.13)
for i in range(34): hit(tick(),aS+(f1-aS)*(i/34)**.75,.1)
hit(impact(),f1,.24);hit(chime(),f1+.02,.14);hit(pop(900,.12),T('al',1),.1)
aR=T('Reto');hit(whoosh(.5),aR-.2,.2);hit(impact(),aR,.2)
hit(pop(820,.16),T('pregunta')-.05,.18);hit(whoosh(.35),T('alguien')-.25,.14);hit(pop(560,.16),T('sepa')+.02,.18)
aN=T('Anota');hit(paper(),aN,.25);hit(thud(),aN+.08,.22)
for i in range(3): scratch(aN+.28+i*.33,.3)
hit(thud(),T('úsala')+.08,.4);hit(ding(1318),T('úsala')+.1,.1)
hit(chime(),T('antes')+.2,.1)
aM=T('Mañana');hit(whoosh(.5),aM-.25,.2);hit(impact(),aM+.1,.16);hit(clank(780),T('otro')+.1,.15);hit(pop(700,.16),T('1 %')+.15,.13)
hit(chime(),T('Sígueme'),.12);hit(ding(1760),T('1 %',1)+.05,.13)
mus=np.zeros(N);bpm=96;beat=60/bpm
prog=[[174.6,220,261.6,329.6],[196,246.9,293.7,349.2],[164.8,196,246.9,293.7],[220,261.6,329.6,392]]
for k in range(int(DUR/beat)+1):
    at=k*beat;cd=prog[(k//4)%4]
    if k%4==0:
        m=int(4*beat*SR);x=np.arange(m)/SR
        add(mus,sum(np.sin(2*np.pi*f*x)+.2*np.sin(4*np.pi*f*x) for f in cd)/4*np.minimum(x/.3,1)*np.exp(-x*.45),at,.14)
        add(mus,np.sin(2*np.pi*cd[0]/2*x)*np.exp(-x*.9),at,.22)
    nt=cd[[0,2,3,1][k%4]]*2;m=int(.5*SR);x=np.arange(m)/SR
    add(mus,np.sin(2*np.pi*nt*x)*np.exp(-x*9)*np.minimum(x/.003,1),at+beat/2,.06)
    m=int(.3*SR);x=np.arange(m)/SR
    if k%2==0: add(mus,np.sin(2*np.pi*(50+55*np.exp(-x*30))*x)*np.exp(-x*10),at,.4)
    else: add(mus,noise(.12,800,6000)*env(int(.12*SR),.001,.035)/3,at,.25)
    add(mus,noise(.04,6000,12000)*env(int(.04*SR),.001,.01)/2,at+beat/2,.14)
ve=np.convolve(np.abs(voice),np.ones(9600)/9600,'same');duck=1-np.clip(ve*12,0,.6)
vr=np.sqrt((voice**2).mean())
for name,mix in [('A',voice+(mus*.45*duck+fx*.5)*vr/.06),('B',voice+fx*.5*vr/.06)]:
    mix=mix.copy();mix[-int(1.0*SR):]*=np.linspace(1,0,int(1.0*SR))
    mix*=10**(-16.5/20)/np.sqrt((mix**2).mean());lim=10**(-1.2/20)
    if np.abs(mix).max()>lim: mix=np.tanh(mix/lim)*lim
    w.write(f'a{name}.wav',SR,(mix*32767).astype(np.int16));print(name,round(20*np.log10(np.sqrt((mix**2).mean())),1),round(20*np.log10(np.abs(mix).max()),1))
