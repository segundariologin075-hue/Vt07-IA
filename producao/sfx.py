"""Design de som sintético (numpy): ambiência de cidade, carros passando (doppler), buzina, apito, contador, freada, batida, whooshes."""
import numpy as np
def build(T,SR,CUTS):
    n=int(T*SR); t=np.arange(n)/SR; rng=np.random.default_rng(3)
    fx=np.zeros((n,2)); hit=np.zeros((n,2))
    def band(lo,hi,N=n):
        x=np.fft.rfft(rng.standard_normal(N)); f=np.fft.rfftfreq(N,1/SR); x[(f<lo)|(f>hi)]=0; y=np.fft.irfft(x,N); return y/np.max(np.abs(y)+1e-9)
    def put(buf,x,t0,pan=0.0):
        i0=int(t0*SR); m=min(len(x),n-i0)
        if m<=0: return
        p=np.broadcast_to(pan,(len(x),))[:m] if np.ndim(pan) else pan
        a=(p+1)*np.pi/4; buf[i0:i0+m,0]+=x[:m]*np.cos(a); buf[i0:i0+m,1]+=x[:m]*np.sin(a)
    def env(N,a,d): x=np.arange(N)/SR; return np.minimum(x/a,1)*np.exp(-x/d)
    # ambiência de cidade: rumor grave + ruído de tráfego com oscilação lenta
    amb=(band(40,220)*.9+band(300,1800)*.35)*(0.75+0.25*np.sin(2*np.pi*.37*t)); put(fx,amb*.35,0,0)
    def passby(t0,dur,f0,f1,d,level=1.0):
        N=int(dur*SR); x=np.arange(N)/SR; b=np.sin(np.pi*x/dur)**1.6
        fr=f0+(f1-f0)*(1/(1+np.exp(-9*(x/dur-.5)))); ph=np.cumsum(2*np.pi*fr/SR)
        eng=sum(np.sin(h*ph)/h for h in(1,2,3,4))*0.5; road=band(250,3000,N)*.6+band(60,200,N)*.5
        w=(eng+road)*b*level; put(fx,w,t0,np.linspace(-d,d,N))
    passby(.5,1.6,150,95,1); passby(1.4,1.4,130,85,-1,.8); passby(4.1,1.5,160,100,1,.9); passby(6.4,1.4,140,90,-1,.6)
    def horn(t0,dur,level=.5,pan=0.0,buf=None):
        N=int(dur*SR); x=np.arange(N)/SR; w=sum(np.tanh(2.5*np.sin(2*np.pi*f*x)) for f in(415,520))*.5*np.minimum(x/.01,1)*np.minimum((dur-x)/.03,1)
        put(hit if buf is None else buf,w*level,t0,pan)
    horn(2.2,.35,.25,.6,fx); horn(3.05,.22,.38,-.4); horn(3.34,.4,.38,-.4)
    def whistle(t0,dur,level=.5):
        N=int(dur*SR); x=np.arange(N)/SR; f=2850+60*np.sin(2*np.pi*38*x)+250*np.sin(2*np.pi*7*x)
        w=(np.sin(np.cumsum(2*np.pi*f/SR))*.7+band(2000,6000,N)*.35)*np.minimum(x/.015,1)*np.minimum((dur-x)/.04,1); put(hit,w*level,t0,.1)
    whistle(3.9,.16); whistle(4.12,.42)
    def whoosh(t0):
        N=int(.5*SR); x=np.arange(N)/SR; w=band(400,6000,N)*np.sin(np.pi*x/.5)**2; put(hit,w*.5,t0-.25,np.linspace(-.8,.8,N))
    for c in CUTS: whoosh(c)
    def boom(t0):
        N=int(1.0*SR); x=np.arange(N)/SR; w=np.sin(np.cumsum(2*np.pi*(46*np.exp(-x*3)+30)/SR))*np.exp(-x*3.2)+band(80,900,N)*np.exp(-x*14)*.5; put(hit,w*.9,t0,0)
    boom(CUTS[1])
    def click(t0,lv=.5):
        N=int(.03*SR); x=np.arange(N)/SR; w=band(1500,7000,N)*np.exp(-x*220)+np.sin(2*np.pi*900*x)*np.exp(-x*150)*.4; put(hit,w*lv,t0,.2)
    for i in range(7): click(5.45+i*.075,.35+.05*i)
    def ding(t0,f=1568,lv=.35):
        N=int(1.2*SR); x=np.arange(N)/SR; w=(np.sin(2*np.pi*f*x)+.4*np.sin(2*np.pi*f*2.76*x)+.2*np.sin(2*np.pi*f*5.4*x))*np.exp(-x*5)*np.minimum(x/.002,1); put(hit,w*lv,t0,0)
    ding(6.05)
    # interior: motor rodando
    N=int((T-CUTS[2]+.2)*SR); x=np.arange(N)/SR; ph=np.cumsum(2*np.pi*(62+6*np.sin(2*np.pi*3*x))/SR)
    put(fx,(sum(np.sin(h*ph)/h for h in(1,2,3,5))*.45+band(40,300,N)*.4)*np.minimum(x/.2,1),CUTS[2]-.1,0)
    # freada + batidinha + buzina curta
    N=int(.7*SR); x=np.arange(N)/SR; fr=1300-500*x/.7; w=(band(1700,5200,N)*(0.7+0.3*np.sin(2*np.pi*90*x))+np.sin(np.cumsum(2*np.pi*fr/SR))*.35)*np.minimum(x/.03,1)*np.minimum((.7-x)/.12,1)
    put(hit,w*.55,8.05,.15)
    N=int(.5*SR); x=np.arange(N)/SR; w=np.sin(2*np.pi*70*x)*np.exp(-x*14)+band(120,1200,N)*np.exp(-x*22)*.7; put(hit,w*.9,8.78,0)
    horn(8.82,.3,.3,.3)
    # "ZERO": impacto grave + ding
    N=int(1.0*SR); x=np.arange(N)/SR; put(hit,np.sin(2*np.pi*55*x)*np.exp(-x*4)*.9+band(60,500,N)*np.exp(-x*20)*.4,9.0,0)
    ding(9.02,1318,.3)
    return fx,hit
