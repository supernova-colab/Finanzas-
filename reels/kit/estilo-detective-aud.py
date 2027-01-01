import numpy as np, scipy.io.wavfile as w
from scipy.signal import butter, lfilter
SR=48000;DUR=28.2;N=int(SR*DUR);np.random.seed(19);V=lambda v:v+.3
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
W=lambda x:x/1.14
def hit(f,x,g): add(fx,f,V(W(x)),g)
def step(): 
    z=noise(.07,200,1400)*env(int(.07*SR),.002,.02);return z/np.abs(z).max()
def key():
    z=noise(.035,1500,7000)*env(int(.035*SR),.001,.008);return z/np.abs(z).max()+.4*tone(300,.035,.01)
r=noise(6.3,1500,7000);r=r/np.abs(r).max()*np.minimum(1,np.linspace(6,0,len(r)));add(fx,r,0,.05)
hit(impact(),-.28,.2)
for k in range(11): add(fx,step(),.1+k*.24,.2)
hit(thud(),.8,.35);hit(pop(900,.14),3.04,.16)
for k in range(5): add(fx,step(),V(W(4.9))+k*.24,.16)
hit(tone(1600,.06,.015),5.0,.15);hit(whoosh(.5),5.0,.13)
hit(whoosh(.5),6.15,.2);hit(thud(),6.5,.35)
for x in [8.46,9.6,10.66]: hit(thud(),x+.1,.42);hit(pop(620,.14),x+.05,.14);hit(whoosh(.3),x+.3,.1)
for i in range(3): hit(whoosh(.18),11.52+i*.125,.14)
hit(whoosh(.7),11.95,.2);hit(riser(.9),12.3,.1);hit(chime(),13.76,.16);hit(pop(1000,.14),13.74,.15)
hit(impact(),15.12,.24);hit(whoosh(.5),15.3,.18)
for k in range(21): hit(key(),17.6+k*.098,.11)
hit(pop(1200,.14),19.75,.16);hit(ding(1046),20.48,.2);hit(boing(.35),20.75,.09)
for k in range(3): hit(key(),21.2+k*.1,.11)
z=noise(.25,2500,8000);hit(z/np.abs(z).max(),21.62,.14)
hit(pop(1200,.14),22.98,.16);hit(thud(),23.85,.4);hit(tick(),25.14,.25);hit(ding(1760),25.2,.16)
hit(whoosh(.5),25.7,.2);hit(thud(),26.4,.3);hit(impact(),27.2,.34);hit(chime(),27.3,.14);hit(chime(),29.4,.12)
mus=np.zeros(N);bpm=84;beat=60/bpm
prog=[[220,261.6,329.6,392],[174.6,220,261.6,329.6],[146.8,220,261.6,349.2],[164.8,246.9,293.7,392]]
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
