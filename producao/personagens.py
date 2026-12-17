"""Especificações dos avatares (cores, roupas, cabelo, rosto)."""
EXPR=["neutral","happy","sweat","smug","calm","shock"]
SPECS={
 "chefe":dict(outfit="vest",shirt=(205,235,60),sleeve=(250,250,250),pants=(28,36,62),shoes=(25,25,28),skin=(232,190,150),cap=True,hair=None,long=True,exprs=["neutral","happy"]),
 "p0":dict(outfit="hoodie",shirt=(200,60,60),pants=(70,95,150),shoes=(245,245,245),skin=(255,224,189),hair=(60,40,30),hairstyle="spiky",freckles=True,exprs=["neutral","sweat","happy"]),
 "p1":dict(outfit="tee",shirt=(60,150,90),acc=(240,240,240),pants=(150,120,80),shorts=True,shoes=(40,60,110),skin=(240,200,150),hair=(230,195,60),hairstyle="curly",exprs=["neutral","happy"]),
 "p2":dict(outfit="dress",shirt=(235,140,50),acc=(255,255,255),shoes=(120,40,40),skin=(200,150,110),hair=(110,60,30),hairstyle="long",fem=True,exprs=["neutral","sweat","happy"]),
 "p3":dict(outfit="suit",shirt=(95,100,110),acc=(190,40,50),pants=(60,64,74),shoes=(15,15,18),skin=(255,220,180),hair=(40,30,25),glasses=True,beard=(60,45,35),long=True,exprs=["neutral","happy"]),
 "p4":dict(outfit="overalls",shirt=(60,110,200),acc=(235,200,50),pants=(60,110,200),shoes=(110,70,40),skin=(140,95,65),hair=None,beard=(35,25,20),sleeve=(235,200,50),long=True,exprs=["neutral","sweat","happy"]),
 "p5":dict(outfit="jacket",shirt=(225,110,150),acc=(255,240,200),pants=(35,35,45),shoes=(240,240,240),skin=(255,224,189),hair=(150,90,40),hairstyle="ponytail",fem=True,long=True,exprs=["neutral","sweat","happy"]),
 "drv":dict(outfit="jacket",shirt=(70,110,160),acc=(230,200,70),pants=(50,70,120),shoes=(30,30,34),skin=(250,215,175),hair=(120,80,50),hairstyle="short",long=True,exprs=["smug","calm"]),
}
