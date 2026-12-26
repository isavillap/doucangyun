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

def cut(ctx, draw, w=16):
    """Clear a margin around a shape, so neighbours stay apart on the coarse grid."""
    ctx.save(); ctx.set_operator(C.OPERATOR_CLEAR); draw(w); ctx.restore(); draw(0)
def beans(ctx):
    def bean(x, y, r, a):
        def body(w):
            ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, .68); ctx.arc(0, 0, r+w, 0, 7)
            if not w:
                g = C.RadialGradient(-r*.3, -r*.5, r*.05, 0, 0, r*1.05); [g.add_color_stop_rgba(t, v, v, v, 1) for t, v in ((0, 1), (.6, .75), (1, .28))]; ctx.set_source(g)
            ctx.fill(); ctx.restore()
        cut(ctx, body)
        ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.move_to(-r*1.02, r*.05); ctx.curve_to(-r*.4, -r*.32, r*.3, r*.34, r*1.02, -r*.04); ctx.set_operator(C.OPERATOR_CLEAR); ctx.set_line_width(r*.2); ctx.stroke(); ctx.restore()
    for b in [(430, 200, 205, -.75), (200, 470, 175, .45), (500, 590, 170, -.25)]: bean(*b)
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

def dots(name, fn, scale, W=640, H=560, cell=20):
    """Chunky pixels: three square sizes on a coarse grid, never touching."""
    s, ctx = surf(W, H); ctx.translate(W-640*scale, 0); ctx.scale(scale, scale); fn(ctx); a = arr(s).astype(np.float32)/255
    gw, gh = W//cell, H//cell; small = lambda m: cv2.resize(m, (gw, gh), interpolation=cv2.INTER_AREA)
    L, A = small(a[..., 0]), small(a[..., 3]); o, c = surf(W, H); rgba(c, (1, .945, .80))
    for j in range(gh):
        for i in range(gw):
            if A[j, i] < .4: continue
            v = L[j, i]/A[j, i]
            if v < .2: continue
            d = 14 if v > .66 else 10 if v > .42 else 6
            c.rectangle(i*cell+(cell-d)/2, j*cell+(cell-d)/2, d, d)
    c.fill(); o.write_to_png(OUT+name+'.png')
    Image.open(OUT+name+'.png').convert('RGBA').quantize(16, method=Image.Quantize.FASTOCTREE).save(OUT+name+'.png')

def latte(name='latte', W=640, H=560, cell=16):
    """A flat white on its saucer, seen at an angle and placed cell by cell."""
    o, c = surf(W, H); rgba(c, (1, .945, .80)); cx, cy = 25, 8
    leaf = ['..#.#.#.#....', '...#.#.#.#...', '#############', '...#.#.#.#...', '..#.#.#.#....']
    for j in range(H//cell):
        for i in range(W//cell):
            x, y = i-cx, j-cy; top = math.hypot(x/10.6, y/5.6); d = 0
            half = 10.6*math.sqrt(max(0, 1-(max(0, y)/12.9)**2.6)) if y <= 12 else -1        # bowl outline
            h1, h2 = math.hypot((x+11.5)/4.6, (y-5)/4.4), math.hypot((x+11.5)/2.3, (y-5)/2.2)
            plate = math.hypot(x/15.4, (y-12.2)/5.2)
            if top <= 1:
                inner = math.hypot(x/9.1, y/4.4); lx, ly = x+6, y+2
                poured = 0 <= ly < 5 and 0 <= lx < 13 and leaf[ly][lx] == '#'
                near = any(0 <= ly+b < 5 and 0 <= lx+a < 13 and leaf[ly+b][lx+a] == '#' for a in (-1, 0, 1) for b in (-1, 0, 1))
                d = 12 if inner > 1 or poured else 0 if near else 5
            elif x < 0 and h1 <= 1 and h2 > 1 and x < -9.6: d = 12                   # handle
            elif y > 0 and top < 1.09 and abs(x) < 9: d = 0                                                  # shadow under the rim
            elif y > 0 and abs(x) <= half: d = 12 if x < 4 else 9                            # body, lit from the left
            elif plate <= 1 and y > 6 and (y > 12 or abs(x) > half+1.4) and not h1 <= 1.25: d = 9 if plate > .8 else 5   # saucer
            if d: c.rectangle(i*cell+(cell-d)/2, j*cell+(cell-d)/2, d, d)
    c.fill(); o.write_to_png(OUT+name+'.png')
    Image.open(OUT+name+'.png').convert('RGBA').quantize(16, method=Image.Quantize.FASTOCTREE).save(OUT+name+'.png')

def sack(name='sack', W=640, H=560, cell=16):
    """An open burlap sack heaped with beans, placed cell by cell."""
    o, c = surf(W, H); rgba(c, (1, .945, .80)); cx = 26
    for j in range(H//cell):
        for i in range(W//cell):
            x, y = i-cx, j; d = 0
            half = 7.2+4.3*max(0, min(1, (y-10)/9))**.6-(1.6 if y == 26 else 0)
            bean = math.hypot(x/4.2, (y-19)/3.1); crease = abs((y-19)-.9*math.sin(x*.75)) < .55
            lip = 8+round(.9*math.sin(x*.55))                                                  # floppy, uneven opening
            if lip <= y <= lip+2 and abs(x) <= 8.6: d = 12                       # rolled rim
            elif y < lip and math.hypot(x/7.4, (y-9)/4.6) <= 1:                             # heap of beans
                d = 12 if (x+2*(y % 4 < 2)) % 4 < 3 and y % 2 else 5
            elif lip+3 <= y <= 26 and abs(x) <= half:
                if bean <= 1: d = 0 if crease else 12
                elif bean <= 1.45: d = 0
                else: d = 9 if (i+j) % 2 else 6                                                # weave
            if d: c.rectangle(i*cell+(cell-d)/2, j*cell+(cell-d)/2, d, d)
    c.fill(); o.write_to_png(OUT+name+'.png')
    Image.open(OUT+name+'.png').convert('RGBA').quantize(16, method=Image.Quantize.FASTOCTREE).save(OUT+name+'.png')

def beans_photo(path, w=750, h=1500):
    """The bean photo as a deep green duotone, calmer behind the headline."""
    im = cv2.imread(path); H, W = im.shape[:2]; ch = int(H*.80); cw = int(ch*w/h); x, y = int(W*.20), int(H*.12)
    g = cv2.cvtColor(cv2.resize(im[y:y+ch, x:x+cw], (w, h), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32)/255
    g = np.clip(g/np.percentile(g, 99.3), 0, 1)**.80; g = g[..., None]
    lo, mid, hi = [np.array(c, np.float32)/255 for c in ((5, 15, 10), (22, 58, 41), (92, 142, 112))]
    c = np.where(g < .5, lo+(mid-lo)*g*2, mid+(hi-mid)*(g*2-1))
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); c *= 1-.58*(np.clip(1-yy/(h*.42), 0, 1)**.5)[..., None]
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
for n, f, k in (('beans', beans, .74), ('brewer', brewer, .70)): dots(n, f, k)
latte()
sack()
