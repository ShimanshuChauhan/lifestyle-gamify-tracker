# Exports the room layers to the contract in docs/art/room.md (180x320, each piece in place).
import os, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from room_art_px import *
from PIL import Image, ImageDraw
D=os.path.dirname(os.path.abspath(__file__)); OUT=sys.argv[1] if len(sys.argv)>1 else f"{D}/export"
os.makedirs(OUT,exist_ok=True)
W,H=180,320
R=random.Random(11)
WOOD=['#3a2419','#57361f','#7a4e2f','#9a6a42','#b98a5c']
FLOOR=['#3d2a22','#5e4232','#684a39','#71523f','#7c5c48','#8a6a54']
WALLC=['#232f5e','#2b3a73','#33458a','#3c519e','#4a60b2']
ORNG=['#7a2f16','#a8461f','#cc5f2c','#e57d3e','#f59c5a']
SHEET=['#6d7499','#959cc0','#bfc4de','#e3e6f4','#ffffff']
TEAL=['#10333b','#174a53','#20626c','#2c7c86','#3e979f']
METAL=['#1d1f28','#2c2f3c','#3e4254','#565b72','#7a809a']
DARK='#120d1a'
def layer(name, sprite, x, y):
    im=Image.new('RGBA',(W,H),(0,0,0,0)); im.alpha_composite(sprite if isinstance(sprite,Image.Image) else sprite.im,(x,y))
    im.save(f"{OUT}/{name}.png"); return im
# ---------------- room shell ----------------
def room():
    c=C(W,H)
    y=50
    while y<304:
        x=-R.randint(0,40)
        while x<W:
            bw=R.randint(34,60); base=R.choice(FLOOR[2:5])
            c.rect(x,y,bw,10,base); c.hl(x,y,bw,FLOOR[5]); c.hl(x,y+9,bw,FLOOR[0]); c.hl(x,y+8,bw,FLOOR[1])
            c.vl(x+bw-1,y,10,FLOOR[0]); c.vl(x,y+1,7,FLOOR[4])
            for _ in range(R.randint(1,3)):
                c.hl(x+R.randint(3,max(4,bw-10)),y+R.randint(2,6),R.randint(3,9),FLOOR[1] if R.random()<.5 else FLOOR[2])
            x+=bw
        y+=10
    # back wall 0..48 + skirting 44..50
    c.rect(0,0,W,4,DARK); c.rect(0,4,W,3,WOOD[2]); c.hl(0,4,W,WOOD[3]); c.hl(0,6,W,WOOD[1])
    c.rect(0,7,W,37,WALLC[2]); c.rect(0,7,W,2,WALLC[1])
    for x in range(10,W,22): c.vl(x,9,26,WALLC[1]); c.vl(x+1,9,26,WALLC[3])
    c.rect(0,35,W,9,WALLC[1]); c.hl(0,35,W,WALLC[3]); c.dither(0,37,W,7,WALLC[0],3)
    c.rect(0,44,W,5,WOOD[2]); c.hl(0,44,W,WOOD[4]); c.hl(0,45,W,WOOD[3]); c.hl(0,48,W,WOOD[1])
    c.rect(0,49,W,1,DARK); c.rect(0,50,W,1,FLOOR[0])
    # side edges
    c.rect(0,0,3,H,DARK); c.rect(W-3,0,3,H,DARK)
    # bottom wall 304..320 with door 20..58
    c.rect(0,304,W,16,DARK); c.hl(0,304,W,WOOD[1]); c.hl(0,303,W,FLOOR[0])
    c.rect(20,302,38,18,WOOD[0]); c.rect(22,303,34,17,WOOD[2]); c.hl(22,303,34,WOOD[3])
    c.rect(25,306,13,11,WOOD[1]); c.rect(40,306,13,11,WOOD[1]); c.hl(25,306,13,WOOD[3]); c.hl(40,306,13,WOOD[3])
    c.rect(50,311,2,2,'#e6b24a'); c.px(50,311,'#fff0a0')
    # doormat
    c.rect(24,294,30,8,'#8a7a52'); c.hl(24,294,30,'#a8966a'); c.dither(25,295,28,6,'#766844',2); c.hl(24,301,30,'#5e5236')
    # window frame 30,6,48,38 ; glass 33,9,42,32 transparent
    x0,y0=30,6
    c.rect(x0,y0,48,38,WOOD[2]); c.hl(x0,y0,48,WOOD[3]); c.vl(x0,y0,38,WOOD[3]); c.hl(x0,y0+37,48,WOOD[1]); c.vl(x0+47,y0,38,WOOD[1])
    c.rect(33,9,42,32,(0,0,0,0))
    c.rect(53,9,2,32,WOOD[2]); c.vl(53,9,32,WOOD[3]); c.rect(33,24,42,2,WOOD[2]); c.hl(33,24,42,WOOD[3])
    c.rect(28,42,52,3,WOOD[3]); c.hl(28,42,52,WOOD[4]); c.hl(28,44,52,WOOD[1])
    return c.im
def rug():
    w,h=82,58; c=C(w,h)
    rings=[TEAL[0],TEAL[1],TEAL[2],TEAL[3],TEAL[2],TEAL[3],TEAL[4],TEAL[3]]
    for i,col in enumerate(rings):
        kx=i*4; ky=i*4*h/w
        if 2*kx>=w-4: break
        c.ellipse([kx,ky,w-1-kx,h-1-ky],col)
    p=c.im.load()
    for y in range(h):
        for x in range(w):
            r,g,b,a=p[x,y]
            if a and (x*7+y*3)%9==0: p[x,y]=(min(255,r+10),min(255,g+12),min(255,b+12),a)
    return c.im
def desk():   # 36x50 incl. lamp and chair
    c=C(36,50)
    # top 0..? desk occupies y 8..32 within (abs 46..70); lamp above-right
    t=8
    c.rect(0,t,36,12,WOOD[3]); c.hl(0,t,36,WOOD[4])
    for _ in range(6): c.hl(R.randint(2,24),t+R.randint(2,9),R.randint(4,9),WOOD[2])
    c.hl(0,t+11,36,WOOD[2])
    c.rect(0,t+12,36,5,WOOD[1]); c.hl(0,t+12,36,WOOD[2])
    c.rect(22,t+12,14,13,WOOD[2]); c.vl(22,t+12,13,WOOD[3]); c.vl(35,t+12,13,WOOD[0]); c.hl(23,t+18,12,WOOD[1]); c.rect(27,t+20,4,1,'#e6b24a'); c.rect(27,t+14,4,1,'#e6b24a')
    c.rect(1,t+17,3,8,WOOD[1]); c.vl(1,t+17,8,WOOD[2])
    # laptop (open, screen facing away) + mug + books
    c.rect(8,t+1,14,8,METAL[2]); c.hl(8,t+1,14,METAL[3]); c.rect(9,t+2,12,5,METAL[1]); c.rect(7,t+8,16,2,METAL[3]); c.hl(7,t+9,16,METAL[2])
    c.rect(2,t+4,5,2,'#a83a3a'); c.rect(2,t+6,5,2,'#3a5aa8'); c.hl(2,t+4,5,'#d06a6a')
    c.rect(25,t+5,3,4,'#efe9dc'); c.px(28,t+6,'#efe9dc'); c.hl(25,t+5,3,'#5a3a2a')
    # lamp: bulb at abs 135,38 -> local 31,0
    c.poly([(28,0),(33,0),(35,5),(26,5)],'#e9c94a'); c.hl(28,0,5,'#fff0a0'); c.hl(26,5,10,'#b8962e')
    c.rect(30,6,2,3,METAL[2]); c.rect(28,8,6,2,METAL[1])
    # chair below desk: y 33..49
    ch=C(16,17)
    ch.rect(2,0,12,8,METAL[1]); ch.hl(3,0,10,METAL[3]); ch.rect(3,1,10,6,'#2e4a9a'); ch.hl(3,1,10,'#3f62c0')
    ch.rect(1,8,14,4,METAL[2]); ch.hl(1,8,14,METAL[3]); ch.rect(7,12,2,3,METAL[1])
    for x in (1,7,13): ch.rect(x,15,2,2,METAL[1])
    o=outline(c.im)            # 38x52
    o.alpha_composite(outline(ch.im),(10,32))
    return o
def nightstand():
    c=C(16,18)
    c.rect(0,4,16,5,WOOD[3]); c.hl(0,4,16,WOOD[4]); c.hl(0,8,16,WOOD[2])
    c.rect(0,9,16,7,WOOD[2]); c.vl(0,9,7,WOOD[3]); c.vl(15,9,7,WOOD[1]); c.rect(7,11,3,2,'#e6b24a')
    c.rect(1,16,2,2,WOOD[0]); c.rect(13,16,2,2,WOOD[0])
    c.rect(3,0,10,6,'#2a2236'); c.hl(3,0,10,'#4a3e5a'); c.rect(4,1,8,3,'#120c18')
    for x in (5,6,9,10): c.vl(x,1,3,'#ff4a4a')
    return outline(c.im)
def calendar():
    c=C(16,21)
    c.rect(0,2,16,19,'#efe9d8'); c.rect(0,2,16,5,'#c8453a'); c.hl(0,2,16,'#e06a5a')
    for x in (3,12): c.rect(x,0,2,3,METAL[3])
    for j in range(4):
        for i in range(4):
            col='#b9b0a0' if (i+j)%3 else '#8a7f70'
            if (i,j)==(2,1): col='#c8453a'
            c.rect(2+i*3,9+j*3,2,2,col)
    c.vl(15,2,19,'#cfc6b2'); c.hl(0,20,16,'#cfc6b2')
    return outline(c.im)
def poster():
    c=C(18,26)
    c.rect(0,0,18,26,'#26336a'); c.rect(0,0,18,5,'#e07a3a'); c.hl(0,0,18,'#f59c5a')
    c.poly([(2,22),(9,9),(16,22)],'#8fb4e8'); c.poly([(7,13),(9,9),(11,13)],'#e9eef8')
    c.vl(9,4,6,'#efe2c0'); c.rect(10,4,4,3,'#e07a3a')
    c.rect(1,22,16,3,'#3a4a8a'); c.hl(3,23,12,'#c9d4f0')
    return outline(c.im)
def board():
    c=C(28,22)
    c.rect(0,0,28,22,WOOD[2]); c.hl(0,0,28,WOOD[3]); c.hl(0,21,28,WOOD[1]); c.vl(27,0,22,WOOD[1]); c.vl(0,0,22,WOOD[3])
    c.rect(2,2,24,18,'#c49660'); c.dither(2,2,24,18,'#b0844f',3); c.dither(2,2,24,18,'#d4a874',5,1)
    return outline(c.im)
def bookshelf():
    w,h=32,60; c=C(w,h)
    c.rect(0,0,w,4,WOOD[3]); c.hl(0,0,w,WOOD[4]); c.hl(0,3,w,WOOD[2])
    c.rect(0,4,w,h-4,WOOD[1]); c.vl(0,4,h-4,WOOD[2]); c.vl(1,4,h-4,WOOD[2]); c.vl(w-1,4,h-4,WOOD[0])
    cols=['#a83a3a','#3f7f4a','#3a5aa8','#c9a33a','#7a4a9a','#d97a3a','#2f8a8a','#e0d8c0']
    for y in range(6,h-6,13):
        c.rect(2,y,w-4,11,'#2a1810')
        x=3
        while x<w-4:
            bw=R.choice([2,2,3,3,4]); bh=R.randint(7,10); col=R.choice(cols)
            if x+bw>w-3: break
            c.rect(x,y+11-bh,bw,bh,col); c.hl(x,y+11-bh,bw,(255,255,255,70)); c.vl(x+bw-1,y+11-bh,bh,(0,0,0,70))
            if bh>8: c.hl(x,y+11-bh+2,bw,(255,240,200,90))
            x+=bw+(1 if R.random()<.15 else 0)
        c.rect(2,y+11,w-4,2,WOOD[3]); c.hl(2,y+11,w-4,WOOD[4])
    c.rect(2,h-3,w-4,3,WOOD[0])
    return outline(c.im)
def bed():
    w,h=44,88; c=C(w,h)
    c.rect(0,0,w,14,WOOD[1]); c.rect(2,2,w-4,10,WOOD[2]); c.hl(2,2,w-4,WOOD[3]); c.hl(2,11,w-4,WOOD[1])
    for i in range(7,w-6,7): c.vl(i,4,6,WOOD[1]); c.vl(i+1,4,6,WOOD[3])
    for x in (0,w-4):
        c.rect(x,0,4,16,WOOD[2]); c.vl(x,0,16,WOOD[3]); c.vl(x+3,0,16,WOOD[1]); c.rect(x,0,4,2,WOOD[4])
    c.rect(2,14,w-4,h-20,SHEET[2])
    c.rect(5,16,w-10,11,SHEET[3]); c.hl(6,16,w-12,SHEET[4]); c.hl(5,26,w-10,SHEET[1]); c.vl(5,17,9,SHEET[2]); c.vl(w-6,17,9,SHEET[1]); c.hl(8,21,w-16,SHEET[2])
    by=31; bh=h-by-5
    for y in range(by,by+bh):
        for x in range(2,w-2):
            c.px(x,y,ORNG[3] if ((x-2)//6+(y-by)//6)%2 else ORNG[2])
    c.rect(2,by,w-4,5,SHEET[3]); c.hl(2,by,w-4,SHEET[4]); c.hl(2,by+4,w-4,SHEET[1]); c.hl(2,by+5,w-4,ORNG[1])
    c.vl(2,by+6,bh-6,ORNG[4]); c.vl(w-3,by+6,bh-6,ORNG[1]); c.vl(w-4,by+6,bh-6,ORNG[2])
    c.rect(2,h-7,w-4,3,ORNG[1]); c.hl(2,h-7,w-4,ORNG[2])
    c.rect(1,h-4,w-2,4,WOOD[1]); c.hl(1,h-4,w-2,WOOD[3]); c.vl(1,14,h-18,WOOD[2]); c.vl(w-2,14,h-18,WOOD[1])
    return outline(c.im)
def cushion():
    c=C(18,12)
    c.ellipse([0,2,17,11],'#4a2560'); c.ellipse([0,0,17,9],'#7a3f8a'); c.ellipse([3,1,13,6],'#955aa6'); c.ellipse([5,1,9,3],'#b07ac0'); c.rect(8,4,2,2,'#e6b24a')
    return outline(c.im)
def guitar():
    c=C(20,52)
    c.rect(4,48,12,2,METAL[1]); c.hl(4,48,12,METAL[3]); c.rect(9,38,2,10,METAL[2])
    c.rect(8,0,4,5,'#2a170e'); c.hl(8,0,4,'#4a2a18')
    for y in (1,3): c.px(7,y,'#d8d0c0'); c.px(12,y,'#d8d0c0')
    c.rect(9,5,2,17,'#5a3a24'); c.vl(10,5,17,'#3a2418')
    for y in range(7,22,3): c.hl(9,y,2,'#b0a890')
    c.ellipse([4,19,15,31],'#8a3f18'); c.ellipse([2,27,17,45],'#8a3f18')
    c.ellipse([5,20,14,30],'#c56a2c'); c.ellipse([3,28,16,44],'#c56a2c')
    c.ellipse([4,29,11,38],'#e08a44'); c.ellipse([5,30,8,34],'#f0a866')
    c.ellipse([8,27,12,31],'#1e100a'); c.rect(7,37,6,2,'#2a170e'); c.vl(10,5,33,'#efe2c0')
    return outline(c.im)
def treadmill():
    w,h=78,34; c=C(w,h)
    c.rect(0,10,w-12,20,METAL[2]); c.hl(0,10,w-12,METAL[3])
    c.rect(4,13,w-20,14,METAL[0])
    for x in range(6,w-18,5): c.vl(x,13,14,'#262834')
    c.rect(0,30,w-12,4,METAL[1]); c.hl(0,30,w-12,METAL[2])
    c.rect(w-14,0,14,12,METAL[1]); c.hl(w-14,0,14,METAL[3]); c.rect(w-12,2,10,5,'#1a3a34'); c.rect(w-11,3,8,3,'#3fd0a0'); c.hl(w-10,4,4,'#c8fff0')
    c.rect(w-10,8,2,2,'#e0c040'); c.rect(w-6,8,2,2,'#e05050')
    c.rect(w-13,12,2,20,METAL[2]); c.rect(w-5,12,2,20,METAL[2]); c.hl(w-28,10,16,METAL[4]); c.hl(w-28,29,16,METAL[4])
    return outline(c.im)
def shoes():
    c=C(18,10)
    for ox,oy in ((0,0),(9,1)):
        c.ellipse([ox,oy,ox+8,oy+8],'#c8453a'); c.ellipse([ox+1,oy,ox+7,oy+5],'#e06a5a'); c.hl(ox+1,oy+7,7,'#f4f0e8'); c.rect(ox+3,oy+2,3,2,'#f4f0e8')
    return outline(c.im)

layer('room', room(), 0, 0)
layer('rug', rug(), 45, 163)
layer('desk', with_shadow(desk(),2,2,70), 103, 37)
layer('nightstand', with_shadow(nightstand(),2,2,70), 52, 54)
layer('calendar', calendar(), 6, 11)
layer('poster', poster(), 84, 8)
layer('board', board(), 108, 8)
layer('bookshelf', with_shadow(bookshelf(),2,2,70), 143, 0)
layer('bed', with_shadow(bed(),2,2,70), 5, 53)
layer('cushion', cushion(), 76, 183)
layer('guitar', with_shadow(guitar(),2,2,70), 151, 112)
layer('treadmill', with_shadow(treadmill(),2,2,70), 95, 267)
layer('shoes', shoes(), 59, 287)
print('exported to', OUT)
