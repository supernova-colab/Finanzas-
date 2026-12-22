import numpy as np, scipy.io.wavfile as w
from scipy.signal import butter, lfilter
SR=48000;DUR=26.6;N=int(SR*DUR);np.random.seed(11);V=lambda v:v+.3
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
add(fx,thud(),V(1.6),.45);add(fx,thud(),V(1.75),.25)
add(fx,whoosh(.5),V(2.2),.22);add(fx,pop(1000,.14),V(2.45),.14);add(fx,chime(),V(3.12),.12)
add(fx,whoosh(.45),V(3.95),.2);add(fx,pop(900,.14),V(4.16),.14)
for k in range(14): add(fx,tick(),V(5.3)+k*.095,.1)
add(fx,ding(1568),V(6.7),.16)
add(fx,whoosh(.5),V(6.55),.2)
add(fx,riser(1.7),V(7.55),.16)
for k in range(22): add(fx,tick(),V(7.55)+k*.08,.1)
add(fx,impact(),V(9.25),.3);add(fx,pop(700,.2),V(9.27),.16)
add(fx,whoosh(.4),V(10.05),.2);add(fx,thud(),V(10.45),.35);add(fx,chime(),V(10.5),.13)
for i in range(3): add(fx,pop(950+i*120,.12),V(12.2)+i*.11,.12)
add(fx,whoosh(.5),V(13.2),.22);add(fx,pop(1100,.12),V(13.44),.1)
add(fx,fall(.35),V(14.9),.08);add(fx,thud(),V(15.25),.35)
add(fx,whoosh(.6),V(16.25),.22)
add(fx,noise(.35,1500,7000)*np.sin(np.linspace(0,np.pi,int(.35*SR)))**2/3,V(17.0),.35)
add(fx,chime(),V(18.1),.1)
add(fx,impact(),V(18.85),.3);add(fx,pop(800,.18),V(18.87),.16)
add(fx,whoosh(.5),V(19.7),.2)
add(fx,impact(),V(21.0),.3);add(fx,chime(),V(21.05),.14)
add(fx,tone(1800,.1,.03),V(21.6),.08)
add(fx,whoosh(.5),V(21.95),.18);add(fx,chime(),V(23.36),.2)
for k in range(16): add(fx,tick(),V(23.6)+k*.1,.06)
mus=np.zeros(N);bpm=86;beat=60/bpm
prog=[[220,277.2,329.6,415.3],[185,220,277.2,329.6],[146.8,220,293.7,370],[164.8,246.9,329.6,415.3]]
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
