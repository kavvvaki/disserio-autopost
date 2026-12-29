import numpy as np, wave
R=44100; T=16.4; N=int(R*T); L=np.zeros(N+R*3); Rr=np.zeros(N+R*3); rng=np.random.RandomState(4); BPM=120; b=60/BPM
def put(x,t,g=1,p=0):
    i=int(t*R); L[i:i+len(x)]+=x*g*np.cos((p+1)*np.pi/4)*1.2; Rr[i:i+len(x)]+=x*g*np.sin((p+1)*np.pi/4)*1.2
t_=lambda d:np.arange(int(R*d))/R
def hp(x,a=.9): y=np.zeros_like(x); y[1:]=x[1:]-a*x[:-1]; return y
def lp(x,fc):
    f=np.fft.rfft(x); k=np.fft.rfftfreq(len(x),1/R); return np.fft.irfft(f/(1+(k/fc)**4),len(x))
def kick(): t=t_(.34); f=46+110*np.exp(-t*34); return np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*9)+hp(rng.randn(len(t)))*np.exp(-t*420)*.25
def clap(): t=t_(.24); n=lp(hp(rng.randn(len(t)),.97),6500); e=np.exp(-t*24)+sum(np.exp(-np.abs(t-d)*600)*.6 for d in (.0,.011,.022)); return n*e*.5
def hat(d=.05): t=t_(d); return hp(hp(rng.randn(len(t))))*np.exp(-t*(3.2/d))*.16
def saw(f,t): return sum(np.sin(2*np.pi*f*k*t+rng.rand()*6)/k for k in range(1,14))
F=lambda n:440*2**((n-69)/12)
CH=[[57,60,64,67,71],[53,57,60,64,67],[48,55,60,64,67],[55,59,62,65,69]]; BS=[33,29,36,31]
side=np.ones(N+R*3)
def pad(ch,d,fc): t=t_(d); x=sum(saw(F(n)*(1+c),t) for n in ch for c in (-.0035,.0035)); return lp(x,fc)*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.05)
drum=[]; 
for k in range(int(T/b)):
    t=k*b
    if t>=2 and t<14: put(kick(),t,.95); drum.append(t)
    if t>=2 and t<14 and k%2: put(clap(),t,.62)
    for h in (.5,): 
        if t>=2 and t<14: put(hat(.09),t+h*b,1.1,.2)
    if t>=4 and t<14:
        for q in (.25,.75): put(hat(.03),t+q*b,.7,-.3)
for t in drum: i=int(t*R); m=int(R*.26); side[i:i+m]=np.minimum(side[i:i+m],.22+.78*np.linspace(0,1,m)**1.4)
P=np.zeros(N+R*3); Bs=np.zeros(N+R*3)
for bar in range(9):
    c=CH[bar%4]; t0=bar*2.0
    if t0>=T: break
    fc=700 if t0<2 else 2300 if t0<14 else 1500
    if t0<2 or t0>=14: x=pad(c,2.3,fc)*.5; i=int(t0*R); P[i:i+len(x)]+=x
    else:
        for s in (0,.75,1.5,2.5,3.25): x=pad(c,.30,fc+rng.rand()*500); i=int((t0+s*b)*R); P[i:i+len(x)]+=x
        for s in (0,.5,1.5,2,2.75,3.5): t=t_(.23); f=F(BS[bar%4]+(12 if s in(1.5,3.5) else 0)); x=(np.sin(2*np.pi*f*t)+.35*np.sign(np.sin(2*np.pi*f*t)))*np.exp(-t*5)*np.minimum(1,t/.004); i=int((t0+s*b)*R); Bs[i:i+len(x)]+=lp(x,700)
L+=(P*.034*side)+(Bs*.30*side); Rr+=(np.roll(P,int(.011*R))*.034*side)+(Bs*.30*side)
MEL=[76,79,83,81,79,76,74,76]
for k in range(8): 
    t=t_(.7); f=F(MEL[k]); x=(np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*12))*np.exp(-t*5.5)
    for e,g in ((0,.17),(.375,.07),(.75,.035)): put(x,2+k*1.0+e,g,(-1)**k*.45)
def whoosh(d=.42,up=True): t=t_(d); n=rng.randn(len(t)); e=np.sin(np.pi*t/d)**2; return (lp(n,1600)*(1-t/d)+hp(lp(n,7000))*(t/d))*e
for k in range(8): put(whoosh(),2+k*1.0-.05,.30,(-1)**k*.3)
put(whoosh(.9),1.15,.42); put(whoosh(.6),9.95,.34)
for a in (11.0,11.55): put(whoosh(.24),a,.22)
t=t_(.12); put(np.sin(2*np.pi*(180-600*t)*t)*np.exp(-t*30)+hp(rng.randn(len(t)))*np.exp(-t*60)*.25,13.62,.6); put(whoosh(.5),14.02,.4)
t=t_(1.8); put(np.sin(2*np.pi*(34+30*np.exp(-t*6))*t)*np.exp(-t*2.4),14.12,.7)
X=np.stack([L,Rr])[:,:N]; f=int(R*.9); X[:,-f:]*=np.linspace(1,0,f)**1.3; X=np.tanh(X*1.05); X*=.89/np.abs(X).max(); w=wave.open('m.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((X.T*32767).astype('<i2').tobytes()); w.close(); print('ok')
