import numpy as np, scipy.io.wavfile as w
from scipy.signal import butter, lfilter
SR=48000;DUR=26.6;N=int(SR*DUR);np.random.seed(15)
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

def drip(f=700,d=.18):
    m=int(d*SR);x=np.arange(m)/SR;ff=f*(1+1.6*(x/d)**2);return np.sin(2*np.pi*np.cumsum(ff)/SR)*env(m,.003,.045)
def pour(d):
    n=int(d*SR);z=noise(d,400,3200);z=z/np.abs(z).max()*np.minimum(np.arange(n)/SR/.12,1)*np.minimum((n-np.arange(n))/SR/.15,1)*.6
    for k in range(int(d*22)):
        q=drip(420+600*k/(d*22)+np.random.rand()*250,.09);b=int(k/22*SR);e=min(n,b+len(q));z[b:e]+=q[:e-b]*.35
    return z
hit(impact(),0,.16);aG=T('agua')
for i in range(9): hit(tick(),.08+i*(aG-.1)/9,.3);hit(drip(900-60*i),.12+i*(aG-.1)/9,.14)
hit(thud(),aG+.12,.25)
hit(whoosh(.5),T('Dormido')-.3,.18);hit(drip(620),T('pierdes'),.2)
rs=T('respirar');z=noise(.8,300,2200);hit(z/np.abs(z).max()*np.sin(np.linspace(0,np.pi,len(z)))**2,rs-.05,.16);hit(pop(880),rs,.13)
sd=T('sudar');hit(pop(980),sd,.13)
for i in range(4): hit(drip(700+i*110),sd+.05+i*.14,.18)
hit(whoosh(.45),T('Un')-.25,.18);hit(pour(.55),T('Un'),.2)
hit(whoosh(.4),T('año')-.15,.16)
c4=T('cuatro')
for i in range(4): hit(pour(.4),c4-.15+i*.24,.14);hit(pop(600+i*110),c4+.15+i*.24,.13)
hit(pour(.4),T('medio')-.12,.14);hit(ding(1568),T('medio')+.05,.16);hit(chime(),T('medio')+.08,.08)
aR=T('Reto');hit(whoosh(.5),aR-.35,.2);hit(impact(),aR,.18);hit(ding(1318),aR+.02,.1)
aD=T('deja');hit(pour(T('lleno')+.4-aD),aD-.1,.26);hit(whoosh(.45),T('junto')-.1,.14);hit(ding(1175),T('cama'),.12)
aA=T('Al');hit(whoosh(.35),aA-.4,.14);hit(riser(.55),aA,.09);hit(chime(),T('ojos')+.1,.1)
hit(pop(900),T('primero')-.05,.17)
v3=T('vaso',2)
for i in range(4): hit(drip(420+i*30,.13),v3+.1+i*.2,.24)
hit(pop(1050),T('Luego'),.17);hit(tick(),T('pantalla')-.05,.35);hit(ding(1760),T('pantalla'),.13)
aM=T('Mañana');hit(whoosh(.5),aM-.3,.18);u=T('1%');hit(fall(.5)*.6,u-.55,.05);hit(drip(520,.25),u,.35);hit(impact(),u+.03,.2);hit(chime(),u+.06,.13)
hit(whoosh(.4),T('Sígueme')-.15,.12);hit(chime(),T('Sígueme')+.15,.12);hit(ding(1760),T('1%',1),.12)
mus=np.zeros(N);bpm=80;beat=60/bpm
prog=[[146.8,220,277.2,329.6],[196,246.9,293.7,370],[123.5,185,220,293.7],[164.8,220,246.9,329.6]]
for k in range(int(DUR/beat)+1):
    at=k*beat;cd=prog[(k//4)%4]
    if k%4==0:
        m=int(4*beat*SR);x=np.arange(m)/SR
        add(mus,sum(np.sin(2*np.pi*f*x)+.2*np.sin(4*np.pi*f*x) for f in cd)/4*np.minimum(x/.3,1)*np.exp(-x*.45),at,.14)
        add(mus,np.sin(2*np.pi*cd[0]/2*x)*np.exp(-x*.9),at,.22)
    nt=cd[[0,2,3,1][k%4]]*2;m=int(.5*SR);x=np.arange(m)/SR
    add(mus,np.sin(2*np.pi*nt*x)*np.exp(-x*9)*np.minimum(x/.003,1),at+beat/2,.06)
    m=int(.3*SR);x=np.arange(m)/SR
    if k%4==0: add(mus,np.sin(2*np.pi*(50+55*np.exp(-x*30))*x)*np.exp(-x*10),at,.4)
    elif k%4==2: add(mus,noise(.12,800,6000)*env(int(.12*SR),.001,.035)/3,at,.08)
    add(mus,noise(.04,6000,12000)*env(int(.04*SR),.001,.01)/2,at+beat/2,.05)
ve=np.convolve(np.abs(voice),np.ones(9600)/9600,'same');duck=1-np.clip(ve*12,0,.6)
vr=np.sqrt((voice**2).mean())
for name,mix in [('A',voice+(mus*.45*duck+fx*.5)*vr/.06),('B',voice+fx*.5*vr/.06)]:
    mix=mix.copy();mix[-int(1.0*SR):]*=np.linspace(1,0,int(1.0*SR))
    mix*=10**(-16.5/20)/np.sqrt((mix**2).mean());lim=10**(-1.2/20)
    if np.abs(mix).max()>lim: mix=np.tanh(mix/lim)*lim
    w.write(f'a{name}.wav',SR,(mix*32767).astype(np.int16));print(name,round(20*np.log10(np.sqrt((mix**2).mean())),1),round(20*np.log10(np.abs(mix).max()),1))
