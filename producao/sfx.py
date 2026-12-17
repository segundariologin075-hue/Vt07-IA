"""Design de som sintético (numpy) dirigido por out/eventos.json. Retorna (fx_estéreo [ambiência/motor/passagens], hit_estéreo [impactos])."""
import numpy as np
def build(T,SR,eventos):
    n=int(T*SR); t=np.arange(n)/SR; rng=np.random.default_rng(3)
    fx=np.zeros((n,2)); hit=np.zeros((n,2))
    def band(lo,hi,N):
        x=np.fft.rfft(rng.standard_normal(N)); f=np.fft.rfftfreq(N,1/SR); x[(f<lo)|(f>hi)]=0; y=np.fft.irfft(x,N); return y/(np.max(np.abs(y))+1e-9)
    def put(buf,x,t0,pan=0.0):
        i0=int(t0*SR)
        if i0<0:
            x=x[-i0:]; pan=pan[-i0:] if np.ndim(pan) else pan; i0=0
        m=min(len(x),n-i0)
        if m<=0: return
        p=np.asarray(pan)[:m] if np.ndim(pan) else pan
        a=(p+1)*np.pi/4; buf[i0:i0+m,0]+=x[:m]*np.cos(a); buf[i0:i0+m,1]+=x[:m]*np.sin(a)
    amb=(band(40,220,n)*.9+band(300,1800,n)*.35)*(0.75+0.25*np.sin(2*np.pi*.37*t)); put(fx,amb*.30,0,0)
    def passby(t0,dur,f0,f1,d,lv=1.0):
        N=int(dur*SR); x=np.arange(N)/SR; b=np.sin(np.pi*x/dur)**1.6; fr=f0+(f1-f0)/(1+np.exp(-9*(x/dur-.5))); ph=np.cumsum(2*np.pi*fr/SR)
        w=(sum(np.sin(h*ph)/h for h in(1,2,3,4))*.5+band(250,3000,N)*.6+band(60,200,N)*.5)*b*lv; put(fx,w,t0,np.linspace(-d,d,N))
    def horn(t0,dur=.3,lv=.4,pan=0.0,buf=None):
        N=int(dur*SR); x=np.arange(N)/SR; w=sum(np.tanh(2.5*np.sin(2*np.pi*f*x)) for f in(415,520))*.5*np.minimum(x/.01,1)*np.minimum((dur-x)/.03,1); put(hit if buf is None else buf,w*lv,t0,pan)
    def whistle(t0):
        for off,dur in((0,.16),(.22,.42)):
            N=int(dur*SR); x=np.arange(N)/SR; f=2850+60*np.sin(2*np.pi*38*x)+250*np.sin(2*np.pi*7*x)
            w=(np.sin(np.cumsum(2*np.pi*f/SR))*.7+band(2000,6000,N)*.35)*np.minimum(x/.015,1)*np.minimum((dur-x)/.04,1); put(hit,w*.5,t0+off,.1)
    def whoosh(t0):
        N=int(.5*SR); x=np.arange(N)/SR; put(hit,band(400,6000,N)*np.sin(np.pi*x/.5)**2*.5,t0-.25,np.linspace(-.8,.8,N))
    def boom(t0):
        N=int(1.0*SR); x=np.arange(N)/SR; w=np.sin(np.cumsum(2*np.pi*(46*np.exp(-x*3)+30)/SR))*np.exp(-x*3.2)+band(80,900,N)*np.exp(-x*14)*.5; put(hit,w*.9,t0,0)
    def clicks(t0,k=6):
        for i in range(int(k)):
            N=int(.03*SR); x=np.arange(N)/SR; lv=.3+.05*i; put(hit,(band(1500,7000,N)*np.exp(-x*220)+np.sin(2*np.pi*900*x)*np.exp(-x*150)*.4)*lv,t0+i*.07,.2)
    def ding(t0,f=1568,lv=.35):
        N=int(1.2*SR); x=np.arange(N)/SR; put(hit,(np.sin(2*np.pi*f*x)+.4*np.sin(2*np.pi*f*2.76*x)+.2*np.sin(2*np.pi*f*5.4*x))*np.exp(-x*5)*np.minimum(x/.002,1)*lv,t0,0)
    def engine(t0,dur):
        N=int(dur*SR); x=np.arange(N)/SR; ph=np.cumsum(2*np.pi*(62+6*np.sin(2*np.pi*3*x))/SR); put(fx,(sum(np.sin(h*ph)/h for h in(1,2,3,5))*.45+band(40,300,N)*.4)*np.minimum(x/.2,1)*np.minimum((dur-x)/.2,1),t0,0)
    def screech(t0,dur=.8):
        N=int(dur*SR); x=np.arange(N)/SR; fr=1300-500*x/dur; w=(band(1700,5200,N)*(0.7+0.3*np.sin(2*np.pi*90*x))+np.sin(np.cumsum(2*np.pi*fr/SR))*.35)*np.minimum(x/.03,1)*np.minimum((dur-x)/.12,1); put(hit,w*.55,t0,.15)
    def crash(t0):
        N=int(1.4*SR); x=np.arange(N)/SR
        w=band(100,6000,N)*np.exp(-x*7)*1.0+np.sin(2*np.pi*58*x)*np.exp(-x*6)*1.2+(np.sin(2*np.pi*820*x)+.7*np.sin(2*np.pi*1310*x)+.5*np.sin(2*np.pi*2150*x))*np.exp(-x*9)*.25
        for k in range(6): put(hit,band(1500,8000,int(.06*SR))*np.exp(-np.arange(int(.06*SR))/SR*60)*.4,t0+.35+k*.09+rng.random()*.04,rng.uniform(-.6,.6))
        put(hit,w*.9,t0,-.1)
    def murmur(t0,dur):
        N=int(dur*SR); x=np.arange(N)/SR; put(fx,band(250,1400,N)*(0.5+0.5*np.abs(np.sin(2*np.pi*3.2*x)*np.sin(2*np.pi*1.3*x)))*np.minimum(x/.3,1)*.5,t0,0)
    def applause(t0,dur):
        N=int(dur*SR); x=np.arange(N)/SR; w=np.zeros(N)
        for k in range(int(dur*90)):
            i=int(rng.random()*(N-800)); w[i:i+700]+=band(1200,8000,700)*np.exp(-np.arange(700)/SR*400)*rng.uniform(.4,1)
        put(hit,w*np.minimum(x/.25,1)*np.minimum((dur-x)/.4,1)*.55,t0,0)
    D=dict(passby=passby,horn=horn,whistle=whistle,whoosh=whoosh,boom=boom,clicks=clicks,ding=ding,engine=engine,screech=screech,crash=crash,murmur=murmur,applause=applause)
    for e in eventos: D[e["tipo"]](e["t"],*e.get("args",[]))
    return fx,hit
