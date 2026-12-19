# Tiny pixel-art toolkit
import random
from PIL import Image, ImageDraw
def hx(h,a=255):
    h=h.lstrip('#'); return (int(h[0:2],16),int(h[2:4],16),int(h[4:6],16),a)
OUT=hx('#1a1424')
class C:
    def __init__(s,w,h): s.im=Image.new('RGBA',(w,h),(0,0,0,0)); s.p=s.im.load(); s.w=w; s.h=h
    def px(s,x,y,c):
        if 0<=x<s.w and 0<=y<s.h: s.p[x,y]=hx(c) if isinstance(c,str) else c
    def rect(s,x,y,w,h,c):
        for j in range(y,y+h):
            for i in range(x,x+w): s.px(i,j,c)
    def hl(s,x,y,w,c): s.rect(x,y,w,1,c)
    def vl(s,x,y,h,c): s.rect(x,y,1,h,c)
    def get(s,x,y): return s.p[x,y] if 0<=x<s.w and 0<=y<s.h else (0,0,0,0)
    def ellipse(s,box,c):
        ImageDraw.Draw(s.im).ellipse(box,fill=hx(c) if isinstance(c,str) else c)
    def poly(s,pts,c): ImageDraw.Draw(s.im).polygon(pts,fill=hx(c) if isinstance(c,str) else c)
    def dither(s,x,y,w,h,c,mod=2,ph=0):
        for j in range(y,y+h):
            for i in range(x,x+w):
                if (i+j+ph)%mod==0: s.px(i,j,c)
    def blit(s,o,x,y): s.im.alpha_composite(o.im if isinstance(o,C) else o,(x,y)); s.p=s.im.load()
def outline(im,col=OUT,pad=1):
    w,h=im.size; o=Image.new('RGBA',(w+2*pad,h+2*pad),(0,0,0,0)); o.alpha_composite(im,(pad,pad))
    src=o.copy().load(); p=o.load()
    for y in range(o.height):
        for x in range(o.width):
            if src[x,y][3]==0:
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    xx,yy=x+dx,y+dy
                    if 0<=xx<o.width and 0<=yy<o.height and src[xx,yy][3]>200: p[x,y]=col; break
    return o
def with_shadow(im,dx=2,dy=2,alpha=80):
    w,h=im.size; o=Image.new('RGBA',(w+dx,h+dy),(0,0,0,0))
    a=im.split()[3].point(lambda v:alpha if v>0 else 0)
    sh=Image.new('RGBA',im.size,(16,10,24,0)); sh.putalpha(a)
    o.alpha_composite(sh,(dx,dy)); o.alpha_composite(im,(0,0)); return o
