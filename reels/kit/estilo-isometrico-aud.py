import numpy as np, scipy.io.wavfile as w
from scipy.signal import butter, lfilter
SR=48000;DUR=27.7;N=int(SR*DUR);np.random.seed(24);V=lambda v:v+.3
def env(n,a=.005,dec=.2):
    x=np.arange(n)/SR; return np.minimum(x/a,1)*np.exp(-x/dec)
def add(buf,s,at,g):
    i=int(at*SR)
    if i>=N or i<0: return
    j=min(N,i+len(s)); buf[i:j]+=s[:j-i]*g
_,v=w.read('voz.wav');voice=np.zeros(N);add(voice,v.astype(float)/32768,.3,1)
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
W=lambda x:x/1.08
def hit(f,x,g): add(fx,f,V(W(x)),g)
def scratch(x,d):
    n=int(d*SR);z=noise(d,2500,8000);m=np.abs(np.sin(np.arange(n)/SR*2*np.pi*5.5))**1.5;hit(z*m/np.abs(z).max(),x,.13)
add(fx,whoosh(.5),0.0,.18)
for i in range(6): add(fx,thud(),.28+i*.07,.2)
hit(whoosh(.4),1.85,.2);hit(whoosh(.5),2.4,.18);hit(thud(),2.9,.5);hit(ding(1318),2.92,.12)
hit(whoosh(.35),3.72,.18)
for i,x in enumerate([4.08,4.48,5.04,5.76,6.28]): hit(pop(700+130*i,.16),x,.16)
hit(boing(.45),7.2,.09);hit(whoosh(.4),8.3,.2)
for x in (8.85,8.96,9.07): hit(thud(),x,.35)
hit(riser(.6),9.5,.12);hit(impact(),10.12,.24)
for i in range(9): hit(tick(),11.85+i*.1,.16)
hit(whoosh(.5),13.1,.2);hit(ding(1318),13.3,.16);hit(whoosh(.5),14.5,.14);hit(thud(),15.92,.45)
hit(whoosh(.7),16.7,.24)
for i in range(8): hit(pop(600+90*i,.1),16.72+i*.07,.08)
scratch(17.76,.62);hit(chime(),18.4,.12)
for x in (18.85+.3,19.68+.3,20.16+.3,20.56+.3): hit(thud(),x,.45);hit(pop(1100,.1),x,.07)
hit(pop(800,.2),21.44,.15)
for i in range(8): hit(tick(),21.68+i*.11,.18)
hit(ding(1760),22.62,.16)
hit(impact(),23.3,.28);hit(whoosh(.5),23.1,.18);hit(chime(),24.3,.15);hit(whoosh(.4),25.4,.13);hit(chime(),26.72,.13)
mus=np.zeros(N);bpm=94;beat=60/bpm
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
