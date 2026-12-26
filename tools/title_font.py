"""Makes fonts/title.woff2 from Shodo by Yasuaki Yasumelt, which has no comma, curly quotes or accents.
Each missing character is assembled from the font's own strokes. Usage: python3 tools/title_font.py Shodo_font190430-Regular.ttf"""
import math, os, sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen

font = TTFont(sys.argv[1]); cmap = dict(font.getBestCmap()); glyphs = font.getGlyphSet(); TRIM = 36

def strokes(ch):
    pen = DecomposingRecordingPen(glyphs); glyphs[cmap[ord(ch)]].draw(pen); out = []
    for op, pts in pen.value:
        if op == 'moveTo': out.append([])
        out[-1].append((op, pts))
    return out
def points(cs): return [p for c in cs for _, ps in c for p in ps if p]
def box(cs):
    xs, ys = zip(*points(cs)); return min(xs), min(ys), max(xs), max(ys)
def warp(cs, f): return [[(op, tuple(f(*p) for p in ps)) for op, ps in c] for c in cs]
def place(cs, cx, y, w=1, h=None, turn=0):
    """Scale, rotate, then centre on cx with the lowest point at y."""
    h = w if h is None else h; a = math.radians(turn); c, s = math.cos(a), math.sin(a)
    cs = warp(cs, lambda px, py: (px*w*c-py*h*s, px*w*s+py*h*c)); x0, y0, x1, _ = box(cs)
    return warp(cs, lambda px, py: (px-(x0+x1)/2+cx, py-y0+y))

made = {}
def add(ch, cs, width):
    pen = TTGlyphPen(None)
    for c in cs:
        for op, ps in c: getattr(pen, op)(*[(round(x), round(y)) for x, y in ps])
    made[ch] = (pen.glyph(), round(width))
def width(ch): return font['hmtx'][cmap[ord(ch)]][0]

semi = sorted(strokes(';'), key=lambda c: box([c])[1]); comma, dot, dash = [semi[0]], strokes('.'), strokes('-')
cx0, cy0, cx1, cy1 = box(comma); cw = cx1-cx0+108
add(',', place(comma, cw/2, 20), cw)
quote = lambda x, turn=0: place(comma, x, 455, .95, turn=turn+22)
for ch, turn in ("’", 0), ("'", 0), ("‘", 180): add(ch, quote(cw/2-14, turn), cw-34)
for ch, turn in ("”", 0), ("“", 180): add(ch, quote(cw/2, turn)+quote(cw/2+130, turn), cw+130)
add('·', place(dot, width('.')/2, 270), width('.'))
for ch, w in ('–', 1.7), ('—', 2.6): add(ch, place(dash, 52+120*w, 240, w, 1), 104+240*w)
bold = strokes('/')
mark = {
  'acute': lambda x, y: place(bold, x+14, y, .42, .30), 'grave': lambda x, y: place(warp(bold, lambda a, b: (-a, b))[::1], x-14, y, .42, .30),
  'uml': lambda x, y: place(dot, x-72, y+20, .85)+place(dot, x+72, y+20, .85),
  'tilde': lambda x, y: warp(place(dash, x, y+30, 1.1, .75), lambda a, b: (a, b+26*math.sin((a-x)/132*math.pi))),
}
mark['circ'] = lambda x, y: mark['acute'](x-50, y)+mark['grave'](x+50, y)
i = strokes('i'); plain = {'i': [c for c in i if box([c])[1] < 450]}
for m, pairs in {'acute': 'aáeéiíoóuúAÁEÉIÍOÓUÚ', 'grave': 'aàeè', 'circ': 'aâeêoô', 'uml': 'uüoö', 'tilde': 'nñaãoõNÑ'}.items():
    for base, ch in zip(pairs[::2], pairs[1::2]):
        cs = plain.get(base) or strokes(base); x0, _, x1, y1 = box(cs)
        add(ch, cs+mark[m]((x0+x1)/2, y1+38), width(base))
cs = strokes('c'); x0, y0, x1, _ = box(cs); add('ç', cs+place(comma, (x0+x1)/2, y0-120, .8), width('c'))
x0, y0, x1, y1 = box(strokes('0')); o = strokes('O'); a0, b0, a1, b1 = box(o)   # the original zero is slashed and reads as Ø
add('0', warp(o, lambda x, y: (x0+(x-a0)*(x1-x0)/(a1-a0), y0+(y-b0)*(y1-y0)/(b1-b0))), width('0'))

order = font.getGlyphOrder()[:]
for ch, (g, w) in made.items():
    n = cmap.get(ord(ch)) if ch == '0' else f'uni{ord(ch):04X}'
    if n not in order: order.append(n)
    font.setGlyphOrder(order); font['glyf'][n] = g; g.recalcBounds(font['glyf']); font['hmtx'][n] = (w, getattr(g, 'xMin', 0)); cmap[ord(ch)] = n
for t in font['cmap'].tables:
    if t.isUnicode(): t.cmap.update({k: v for k, v in cmap.items() if k < 65536})
for n in order:                                                                # the original is spaced very widely
    g = font['glyf'][n]; w, l = font['hmtx'][n]
    if g.numberOfContours > 0:
        g.coordinates.translate((-TRIM, 0)); g.recalcBounds(font['glyf']); font['hmtx'][n] = (w-2*TRIM, g.xMin)
    elif n == cmap[32]: font['hmtx'][n] = (205, 0)
for t in 'DSIG', 'fpgm', 'prep', 'cvt ', 'gasp':
    if t in font: del font[t]
for n in order: 
    if hasattr(font['glyf'][n], 'program'): font['glyf'][n].removeHinting()
font['hhea'].ascent, font['hhea'].descent, font['hhea'].lineGap = 640, -160, 0
font['head'].unitsPerEm = 800                                                  # drawn small, so enlarge it 1.25 times
o2 = font['OS/2']; o2.sTypoAscender, o2.sTypoDescender, o2.sTypoLineGap, o2.usWinAscent, o2.usWinDescent = 640, -160, 0, 950, 220
font.flavor = 'woff2'; font.save(os.path.join(os.path.dirname(__file__), '../fonts/title.woff2'))
