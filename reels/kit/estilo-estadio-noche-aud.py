import json,numpy as np, scipy.io.wavfile as w
from scipy.signal import butter, lfilter
SR=48000;DUR=28.2;N=int(SR*DUR);np.random.seed(20);V=lambda v:v+.3
def env(n,a=.005,dec=.2):
    x=np.arange(n)/SR; return np.minimum(x/a,1)*np.exp(-x/dec)
def add(buf,s,at,g):
    i=int(at*SR)
    if i>=N or i<0: return
    j=min(N,i+len(s)); buf[i:j]+=s[:j-i]*g
_,v=w.read('voz.wav');voice=np.zeros(N);add(voice,v.astype(float)/32768,.15,1)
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
WD=json.load(open('words.json'))
def T(k,o=0): return next(s for t,s,e in WD if s>=o and t.startswith(k))
def hit(f,x,g): add(fx,f,x,g)
def crowd(d,a=.15,r=.9,lo=350,hi=2600):
    s=noise(d,lo,hi);x=np.arange(len(s))/SR;s=s*(1+.35*np.sin(2*np.pi*5.3*x+np.sin(x*9)))
    return s/np.abs(s).max()*np.minimum(x/a,1)*np.minimum(1,np.exp(-(x-r)/.35))
def kick():
    m=int(.2*SR);x=np.arange(m)/SR;return np.sin(2*np.pi*(95+140*np.exp(-x*50))*x)*np.exp(-x*22)+.4*np.pad(tick(),(0,m-len(tick())))
def netf():
    z=noise(.35,2500,9000);x=np.arange(len(z))/SR;return z/np.abs(z).max()*np.exp(-x*11)
def whistle(d=.3):
    m=int(d*SR);x=np.arange(m)/SR;return np.sin(2*np.pi*2350*x+6*np.sin(2*np.pi*32*x))*np.minimum(x/.01,1)*np.minimum((d-x)/.04,1)
aT,aM,aC,aU,aR,aZ=T('Tú'),T('Mandaste'),T('Contestaste'),T('Unos'),T('Reto'),T('Mañana')
g=T('gol.');cot=T('cotización')+.18;men=T('mensaje')+.1;G=T('grito')
amb=crowd(28.2,.3,28,250,1400);add(fx,amb,0,.035)
K=g-.9
for i in range(5): hit(noise(.07,200,1400)*env(int(.07*SR),.002,.02),.1+i*.2,.35)
hit(kick(),K+.1,.5);hit(whoosh(.7),K+.12,.14)
for h in (g,cot,men): hit(netf(),h,.28);hit(thud(),h,.35);hit(crowd(1.2,.1,.35),h+.03,.26)
for x in (aT,aM,aU,aR,aZ): hit(whoosh(.5),x-.3,.2)
for i in range(7): hit(tone(520+40*i,.12,.04),aT+.33+i*.235,.17);hit(thud(),aT+.36+i*.235,.14)
hit(tone(150,.4,.12),T('uno'),.32)
for x in (aM,aC): hit(pop(800,.14),x,.17);hit(whoosh(.4),x+.35,.15)
a0,b0=T('leyeron')-.05,T('mil')+.2
for i in range(26): hit(tick(),a0+(b0-a0)*(i/26)**.8,.13)
hit(impact(),b0-.05,.24);hit(ding(1320),b0,.13)
hit(whoosh(.5),T('gente')-.1,.17);hit(whoosh(.75),T('avanzar'),.1);hit(tone(330,.7,.3,.05),T('avanzar'),.1);hit(ding(1046),T('poquito'),.2)
hit(whistle(.16),aR,.06);hit(whistle(.34),aR+.2,.07)
for i in range(20):
    z=noise(.05,2500,7000);hit(z*env(len(z),.004,.012)/np.abs(z).max(),T('escribe')+i*.075,.1)
hit(pop(1000,.14),T('cuéntaselo')+.05,.2);hit(riser(.6),G-.62,.1)
hit(impact(),G,.3);hit(crowd(1.3,.06,.5),G,.42);hit(chime(),G+.05,.12)
p=T('1 %');hit(thud(),p,.34);hit(chime(),p+.02,.16);hit(crowd(2.5,.3,1.2),p,.14);hit(chime(),T('1 %',T('Sígueme')),.12)
mus=np.zeros(N);bpm=100;beat=60/bpm
prog=[[174.6,220,261.6,329.6],[196,246.9,293.7,392],[164.8,196,246.9,329.6],[220,261.6,329.6,392]]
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
