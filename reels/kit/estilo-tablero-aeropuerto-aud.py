import numpy as np, scipy.io.wavfile as w
from scipy.signal import butter, lfilter
SR=48000;DUR=27.95;N=int(SR*DUR);np.random.seed(18)
def env(n,a=.005,dec=.2):
    x=np.arange(n)/SR; return np.minimum(x/a,1)*np.exp(-x/dec)
def add(buf,s,at,g):
    i=int(at*SR)
    if i>=N or i<0: return
    j=min(N,i+len(s)); buf[i:j]+=s[:j-i]*g
_,v=w.read('voz.wav');voice=np.zeros(N);add(voice,v.astype(float)/32768,.2,1)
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
def rail(d,v=1):
    n=int(d*SR);z=noise(d,120,900);z=z/np.abs(z).max()*np.sin(np.linspace(0,np.pi,n))**1.2*.7
    for k in range(int(d*9)):
        q=thud()[:int(.09*SR)]*.5+0;b=int(k/9*SR)
        for o in (0,int(.045*SR)):
            e=min(n,b+o+len(q))
            if e>b+o: z[b+o:e]+=q[:e-b-o]*.5
    return z*v
def cut(x): hit(whoosh(.55),x-.3,.24);hit(rail(.55),x-.3,.22)
def bell3(x,g=.16,n=3):
    for i in range(n): hit(clank(1050),x+i*.17,g);hit(ding(2100),x+i*.17,g*.35)
def crowd(d):
    n=int(d*SR);z=noise(d,500,2600);z=z/np.abs(z).max();return z*np.sin(np.linspace(0,np.pi,n))**.7*(.75+.25*np.sin(np.arange(n)/SR*2*np.pi*5))
def cut(x): hit(whoosh(.55),x-.28,.3);hit(thud(),x+.05,.12)

def flap(x,d=.45,g=.2,n=None):
    n=n or int(d*42)
    for i in range(n):
        z=noise(.022,1400,7500);z=z*env(len(z),.0004,.005)/np.abs(z).max();hit(z,x+i*d/n+np.random.rand()*.008,g*(.6+.4*np.random.rand()))
def shut(x): flap(x-.24,.46,.3,26);hit(whoosh(.5),x-.24,.16)
def pa(x,g=.12):
    for i,f in enumerate([784,988,1175]): hit(tone(f,.7,.22,.01),x+i*.13,g)
def jet(d):
    n=int(d*SR);z=noise(d,150,2600);return z/np.abs(z).max()*np.sin(np.linspace(0,np.pi,n)**1.0)**1.5
aO=T('otro');hit(impact(),0,.12);flap(0,.42,.3);pa(.05,.07)
for i in range(6): hit(thud(),.12+i*.262,.13)
hit(jet(2.2),T('comprado')-.9,.4);flap(T('ya')+.02,.6,.3);hit(impact(),aO,.2);hit(boing(.35),aO+.05,.05)
c0=T('Te');shut(c0-.2);flap(c0-.05,.5,.22);hit(pop(900),T('escribió'),.2);hit(ding(1568),T('cuatro'),.12)
hit(pop(640),T('ahorita'),.2)
for i in range(5): hit(tick(),T('Dijiste')+i*.24,.35)
flap(T('ahorita')+.25,T('nueve')-T('ahorita')-.35,.26);hit(riser(1.2),T('nueve')-1.2,.09);hit(impact(),T('nueve'),.2);flap(T('nueve')+.02,.45,.26)
shut(T('En')-.2);flap(T('En')-.05,.35,.22);hit(pop(700),T('contestar'),.14);hit(pop(600),T('primera'),.14)
flap(T('casi')-.08,.4,.3)
for i in range(7): hit(pop(620+90*i),T('siete')-.1+i*.085,.15)
hit(impact(),T('siete')+.25,.18);hit(chime(),T('siete')+.3,.08);hit(whoosh(.5),T('platicar')-.35,.2);hit(pop(820),T('platicar')+.05,.17);hit(pop(980),T('cliente')-.3,.17)
aR=T('Reto');shut(aR-.24);pa(aR-.02,.11);flap(aR-.05,.4,.24);hit(paper(),aR+.12,.3);flap(T('hoy')-.1,.35,.22)
hit(ding(1760),T('guarda'),.13);hit(impact(),T('úsalo')+.08,.26);hit(paper(),T('úsalo')+.08,.2)
Y=[s for t,s,e in R if s>=T('Ya')-.01 and s<=T('contesto')+.01]
for i,x in enumerate(Y): hit(tick(),x,.4);hit(tick(),x+.06,.25)
flap(T('diez')-.1,.35,.24);hit(whoosh(.3),T('contesto')+.02,.14);hit(ding(1318),T('contesto')+.14,.1);hit(ding(1760),T('contesto')+.24,.12)
aM=T('Mañana');shut(aM-.12);flap(aM-.05,.45,.24);hit(jet(2.4),aM-.1,.22);flap(T('otro',1)-.1,.35,.24);u=T('1%');hit(riser(.5),u-.5,.08);hit(impact(),u,.18);hit(chime(),u+.05,.12)
hit(whoosh(.5),T('Sígueme')-.2,.18);hit(chime(),T('Sígueme')+.2,.11);flap(T('1%',1)-.3,.45,.24);hit(ding(1760),T('1%',1)+.15,.1)
mus=np.zeros(N);bpm=98;beat=60/bpm
prog=[[130.8,196,246.9,329.6],[110,164.8,196,261.6],[87.3*2,220,261.6,329.6],[98,196,246.9,293.7]]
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
    mix=mix.copy();mix[-int(.55*SR):]*=np.linspace(1,0,int(.55*SR))
    mix*=10**(-16.5/20)/np.sqrt((mix**2).mean());lim=10**(-1.2/20)
    if np.abs(mix).max()>lim: mix=np.tanh(mix/lim)*lim
    w.write(f'a{name}.wav',SR,(mix*32767).astype(np.int16));print(name,round(20*np.log10(np.sqrt((mix**2).mean())),1),round(20*np.log10(np.abs(mix).max()),1))
