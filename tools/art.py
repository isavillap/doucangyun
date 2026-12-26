"""Draws every image in the app: the logo cut-outs, the green bean backdrop and the dot art.
Usage: python3 tools/art.py path/to/logo.png path/to/beans-photo"""
import sys, math, random, numpy as np, cv2, cairocffi as C
from PIL import Image
OUT = 'images/'
def surf(w, h):
    s = C.ImageSurface(C.FORMAT_ARGB32, w, h); return s, C.Context(s)
def arr(s): return np.frombuffer(s.get_data(), np.uint8).reshape(s.get_height(), s.get_width(), 4).copy()
def rgba(ctx, c, a=1): ctx.set_source_rgba(*c, a)
def leaf(ctx, x, y, L, ang, lit, dark, vein, wide=.21, bend=.12):
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang)
    n = 40; mid = [(L*t, L*bend*math.sin(math.pi*t)) for t in [i/n for i in range(n+1)]]
    # wavy margin and drawn-out tip, as on arabica leaves
    w = [L*wide*(math.sin(math.pi*(i/n)**.85)**.9)*(1+.06*math.sin(i*1.5))*(1-.35*(i/n)**4) for i in range(n+1)]
    for side, col in ((-1, lit), (1, dark)):
        ctx.move_to(*mid[0])
        for (px, py), ww in zip(mid, w): ctx.line_to(px, py+side*ww)
        for p in reversed(mid): ctx.line_to(*p)
        ctx.close_path(); g = C.LinearGradient(0, 0, L, side*L*wide)
        g.add_color_stop_rgba(0, *[c*.6 for c in col], 1); g.add_color_stop_rgba(.55, *col, 1); g.add_color_stop_rgba(1, *[c*.75 for c in col], 1)
        ctx.set_source(g); ctx.fill()
    rgba(ctx, vein); ctx.set_line_width(L*.02); ctx.move_to(*mid[0]); [ctx.line_to(*p) for p in mid]; ctx.stroke()
    ctx.set_line_width(L*.011)
    for i in range(5, n-4, 5):
        for s in (-1, 1):
            j = min(n, i+5); ctx.move_to(*mid[i]); ctx.line_to(mid[j][0], mid[j][1]+s*w[j]*.82); ctx.stroke()
    ctx.restore()
def ball(ctx, x, y, r, hi, lo):
    g = C.RadialGradient(x-r*.35, y-r*.4, r*.05, x, y, r)
    g.add_color_stop_rgba(0, *hi, 1); g.add_color_stop_rgba(1, *lo, 1)
    ctx.arc(x, y, r, 0, 7); ctx.set_source(g); ctx.fill()
    ctx.arc(x+r*.25, y+r*.62, r*.17, 0, 7); rgba(ctx, [c*.4 for c in lo]); ctx.fill()
def stem(ctx, pts, w, col):
    rgba(ctx, col); ctx.set_line_width(w); ctx.set_line_cap(C.LINE_CAP_ROUND); ctx.move_to(*pts[0]); ctx.curve_to(*pts[1], *pts[2], *pts[3]); ctx.stroke()
G = lambda v: (v, v, v)

def branch(ctx):
    stem(ctx, [(560, 30), (430, 170), (330, 380), (190, 760)], 11, G(.62))
    for x, y, L, a in [(500,105,250,2.75),(470,150,250,.62),(395,260,290,2.95),(385,285,270,.75),(300,450,250,3.0),(290,480,270,.95),(222,650,190,2.7),(200,730,190,1.35)]:
        leaf(ctx, x, y, L, a, G(.98), G(.5), G(.12))
    for cx, cy in [(425,215),(335,372),(255,565)]:
        for dx, dy, r in [(-34,6,31),(28,-14,33),(4,38,34),(48,40,27),(-22,-40,24)]: ball(ctx, cx+dx, cy+dy, r, G(1), G(.3))
def blossom(ctx):
    stem(ctx, [(330, 780), (250, 640), (420, 560), (350, 390)], 9, G(.7))
    leaf(ctx, 300, 640, 260, 2.8, G(.95), G(.45), G(.12)); leaf(ctx, 330, 600, 250, .35, G(.95), G(.45), G(.12))
    def flower(x, y, R, rot):
        for k in range(5):
            leaf(ctx, x, y, R, rot+k*math.tau/5, G(1), G(.66), G(.4), .17, .05)
        for k in range(5):
            a = rot+.63+k*math.tau/5; ctx.move_to(x, y); ctx.line_to(x+R*.42*math.cos(a), y+R*.42*math.sin(a)); rgba(ctx, G(.9)); ctx.set_line_width(5); ctx.stroke()
            ctx.arc(x+R*.44*math.cos(a), y+R*.44*math.sin(a), 9, 0, 7); rgba(ctx, G(1)); ctx.fill()
        ctx.arc(x, y, R*.09, 0, 7); rgba(ctx, G(.15)); ctx.fill()
    flower(345, 250, 225, -.4); flower(150, 480, 120, .3); flower(520, 490, 105, .9)
def beans(ctx):
    def bean(x, y, r, a):
        ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.save(); ctx.scale(1, .68)
        g = C.RadialGradient(-r*.3, -r*.45, r*.05, 0, 0, r*1.05); g.add_color_stop_rgba(0, 1, 1, 1, 1); g.add_color_stop_rgba(.55, .72, .72, .72, 1); g.add_color_stop_rgba(1, .22, .22, .22, 1)
        ctx.arc(0, 0, r, 0, 7); ctx.set_source(g); ctx.fill(); ctx.restore()
        ctx.move_to(-r*.96, r*.04); ctx.curve_to(-r*.4, -r*.34, r*.3, r*.36, r*.96, -r*.03); ctx.set_operator(C.OPERATOR_CLEAR); ctx.set_line_width(r*.13); ctx.stroke(); ctx.set_operator(C.OPERATOR_OVER); ctx.restore()
    for b in [(420,150,128,-.7),(190,300,140,.5),(470,410,135,.2),(250,560,130,-.9),(500,660,105,-.3),(130,90,62,.9),(90,720,75,.4)]: bean(*b)
def brewer(ctx):
    # a ribbed cone dripper on a round glass server
    def grad(x0, x1, st):
        g = C.LinearGradient(x0, 0, x1, 0); [g.add_color_stop_rgba(t, v, v, v, 1) for t, v in st]; return g
    def poly(p, g): ctx.move_to(*p[0]); [ctx.line_to(*q) for q in p[1:]]; ctx.close_path(); ctx.set_source(g); ctx.fill()
    ctx.arc(492, 610, 78, -1.5, 1.6); rgba(ctx, G(.8)); ctx.set_line_width(20); ctx.stroke()
    ctx.save(); ctx.translate(320, 600); ctx.scale(1, .82); ctx.arc(0, 0, 190, 0, 7); ctx.restore(); ctx.set_source(grad(130, 510, [(0,.8),(.15,.26),(.6,.2),(1,.6)])); ctx.fill()
    ctx.save(); ctx.rectangle(100, 610, 440, 170); ctx.clip(); ctx.translate(320, 600); ctx.scale(1, .82); ctx.arc(0, 0, 178, 0, 7); ctx.restore(); ctx.set_source(grad(140, 500, [(0,1),(.3,.78),(.75,.5),(1,.9)])); ctx.fill(); ctx.reset_clip()
    poly([(255,425),(385,425),(400,470),(240,470)], grad(240, 400, [(0,.9),(.5,.35),(1,.8)]))
    poly([(205,398),(435,398),(435,424),(205,424)], grad(205, 435, [(0,1),(1,.7)]))
    poly([(130,215),(510,215),(385,398),(255,398)], grad(130, 510, [(0,1),(.3,.7),(.7,.42),(1,.75)]))
    ctx.set_line_width(9)
    for i in range(1, 7): ctx.move_to(130+i*54, 240); ctx.line_to(255+i*18.5, 392); rgba(ctx, G(.08)); ctx.stroke()
    ctx.arc(486, 290, 50, -1.6, 1.9); rgba(ctx, G(.9)); ctx.set_line_width(16); ctx.stroke()
    poly([(118,192),(522,192),(522,216),(118,216)], grad(118, 522, [(0,1),(1,.85)]))
    for x, s in ((270, 1), (350, -1)): stem(ctx, [(x, 165), (x+65*s, 120), (x-65*s, 85), (x+15*s, 20)], 17, G(.75))
    leaf(ctx, 60, 745, 190, -.55, G(1), G(.5), G(.1)); ball(ctx, 70, 752, 34, G(1), G(.3)); ball(ctx, 126, 765, 28, G(1), G(.3))

def dots(name, fn, W=640, H=800, cell=10):
    s, ctx = surf(W, H); fn(ctx); a = arr(s).astype(np.float32)/255
    gw, gh = W//cell, H//cell; small = lambda m: cv2.resize(m, (gw, gh), interpolation=cv2.INTER_AREA)
    L, A = small(a[..., 0]), small(a[..., 3]); o, c = surf(W, H)
    for j in range(gh):
        for i in range(gw):
            if A[j, i] < .42: continue
            v = L[j, i]/A[j, i]
            if v < .16: continue
            r = cell*(.13+.37*min(1, v**1.15)); c.save(); c.translate((i+.5)*cell, (j+.5)*cell)
            if v < .6: c.rotate(math.pi/4); r *= .86       # diamonds in shade, squares in light
            rgba(c, (1, .945, .80), .72+.28*v); c.rectangle(-r, -r, 2*r, 2*r); c.fill(); c.restore()
    o.write_to_png(OUT+name+'.png')
    Image.open(OUT+name+'.png').convert('RGBA').quantize(48, method=Image.Quantize.FASTOCTREE).save(OUT+name+'.png')

def beans_photo(path, w=750, h=1500):
    """The bean photo as a deep green duotone, calmer behind the headline."""
    im = cv2.imread(path); H, W = im.shape[:2]; ch = int(H*.80); cw = int(ch*w/h); x, y = int(W*.20), int(H*.12)
    g = cv2.cvtColor(cv2.resize(im[y:y+ch, x:x+cw], (w, h), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32)/255
    g = np.clip(g/np.percentile(g, 99.3), 0, 1)**.80; g = g[..., None]
    lo, mid, hi = [np.array(c, np.float32)/255 for c in ((5, 15, 10), (22, 58, 41), (92, 142, 112))]
    c = np.where(g < .5, lo+(mid-lo)*g*2, mid+(hi-mid)*(g*2-1))
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); c *= 1-.50*(np.clip(1-yy/(h*.34), 0, 1)**.6*np.clip(1.25-xx/w, 0, 1))[..., None]
    cv2.imwrite(OUT+'bg.jpg', (np.clip(c, 0, 1)[..., ::-1]*255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 76])

def noise(h, w, sx, sy=None, seed=0):
    n = np.random.default_rng(seed).normal(0, 1, (h, w)).astype(np.float32); n = cv2.GaussianBlur(n, (0, 0), sigmaX=sx, sigmaY=sy or sx); return n/n.std()

def logo(path):
    im = cv2.imread(path, cv2.IMREAD_UNCHANGED); ys, xs = np.where(im[..., 3] > 8); p = 6
    im = im[max(0,ys.min()-p):ys.max()+p, max(0,xs.min()-p):xs.max()+p]; h, w = im.shape[:2]
    sm = cv2.resize(im, (320, round(320*h/w)), interpolation=cv2.INTER_AREA); cv2.imwrite(OUT+'logo.png', sm)
    lt = sm.copy(); lt[..., :3] = (204, 241, 255); cv2.imwrite(OUT+'logo-light.png', lt)
    # pressed into green card, lit from the lower right, for the preview page
    H = W = 760; m = np.zeros((H, W), np.float32); r = cv2.resize(im[..., 3], (430, round(h*430/w)), interpolation=cv2.INTER_AREA)/255.; y0, x0 = (H-r.shape[0])//2, (W-430)//2; m[y0:y0+r.shape[0], x0:x0+430] = r
    b = cv2.GaussianBlur(m, (0, 0), 2.6); sh = lambda d: np.roll(b, (d, d), (0, 1)); rng = np.random.default_rng(5); 
    dark = np.clip(m-sh(9), 0, 1); hi = np.clip(m-sh(-5), 0, 1); card = np.array((42, 58, 27), np.float32)
    L = np.clip(1+noise(H, W, 14)*.02+rng.normal(0, .06, (H, W))-.14*m-.6*dark, 0, 2)[..., None]; c = card*L+np.array((96, 124, 84), np.float32)*hi[..., None]
    d = np.minimum(np.arange(W), W-1-np.arange(W)); e = np.clip(np.minimum(d[None], d[:, None])/110., 0, 1)[..., None]; e = e*e*(3-2*e)
    cv2.imwrite('preview/pressed.jpg', np.clip(c*e+card*(1-e), 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 84])
logo(sys.argv[1]); beans_photo(sys.argv[2])
for n, f in (('branch', branch), ('blossom', blossom), ('beans', beans), ('brewer', brewer)): dots(n, f)
