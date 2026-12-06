# The Salitag drawing: "nag-facebook" as three plastic toy bricks, drawn to
# look like a product photo (soft light, round studs, a shadow). The blue
# "facebook" brick still hovers above its place: the work isn't done.
# Writes the inline SVG to the path given.
import sys, colorsys
out = sys.argv[1]

U = 44            # one stud's pitch, in px
H = 1.2 * U       # brick height
E = (0.3, -0.55)  # depth direction (per px of depth): seen from above, a little to the right
DEPTH = 2 * U     # every brick is two studs deep
R = 0.3 * U       # stud radius
SH = 0.2 * U      # stud height

def shade(hex_, f):
    """lighten (f > 0) or darken (f < 0) a colour"""
    r, g, b = (int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5))
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    l = max(0, min(1, l + f))
    r, g, b = colorsys.hls_to_rgb(h, l, s)
    return "#%02x%02x%02x" % (round(r * 255), round(g * 255), round(b * 255))

defs, body = [], []

def pt(x, y):
    return f"{x:.1f} {y:.1f}"

def brick(key, x, y, n, color, word=None, size=30):
    """a brick n studs long, its front face's top-left corner at (x, y)"""
    w = n * U
    dx, dy = E[0] * DEPTH, E[1] * DEPTH
    top, front, side = shade(color, 0.08), color, shade(color, -0.14)
    defs.append(f'''<linearGradient id="{key}-f" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{shade(color, 0.04)}"/><stop offset="1" stop-color="{shade(color, -0.05)}"/></linearGradient>
    <linearGradient id="{key}-s" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="{side}"/><stop offset="1" stop-color="{shade(color, -0.2)}"/></linearGradient>
    <linearGradient id="{key}-c" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="{shade(color, 0.02)}"/><stop offset=".55" stop-color="{shade(color, 0.07)}"/><stop offset="1" stop-color="{shade(color, -0.12)}"/></linearGradient>''')
    g = [f'<g class="brick brick-{key}">']
    # faces: top, right side, front
    g.append(f'<path d="M{pt(x, y)} L{pt(x + w, y)} L{pt(x + w + dx, y + dy)} L{pt(x + dx, y + dy)} Z" fill="{top}"/>')
    g.append(f'<path d="M{pt(x + w, y)} L{pt(x + w + dx, y + dy)} L{pt(x + w + dx, y + dy + H)} L{pt(x + w, y + H)} Z" fill="url(#{key}-s)"/>')
    g.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w}" height="{H:.1f}" fill="url(#{key}-f)"/>')
    # a soft shine along the front's top edge
    g.append(f'<rect x="{x + 2:.1f}" y="{y + 1.5:.1f}" width="{w - 4}" height="3" fill="#ffffff" opacity=".28"/>')
    # studs, back row first
    k = R * (1 + E[0] ** 2) ** 0.5   # half-width of a stud seen at this angle
    for j in (1, 0):
        for i in range(n):
            cx = x + (i + 0.5) * U + E[0] * (j + 0.5) * U
            cy = y + E[1] * (j + 0.5) * U
            m = f"matrix(1 0 {E[0]} {E[1]} {cx:.1f} {{}})"
            g.append(f'<circle r="{R:.1f}" transform="{m.format(f"{cy:.1f}")}" fill="{side}"/>')
            g.append(f'<rect x="{cx - k:.1f}" y="{cy - SH:.1f}" width="{2 * k:.1f}" height="{SH:.1f}" fill="url(#{key}-c)"/>')
            g.append(f'<circle r="{R:.1f}" transform="{m.format(f"{cy - SH:.1f}")}" fill="{shade(color, 0.12)}"/>')
            g.append(f'<circle r="{R * 0.62:.1f}" transform="{m.format(f"{cy - SH:.1f}")}" fill="#ffffff" opacity=".12"/>')
    if word:
        g.append(f'<text x="{x + w / 2:.1f}" y="{y + H / 2 + size * 0.36:.1f}" text-anchor="middle" class="brick-word" style="font-size:{size}px">{word}</text>')
    g.append("</g>")
    return g

GROUND = 250
LIFT = 112         # how high the unfinished brick still hovers
y = GROUND - H
x0 = 24
# soft shadows on the ground (the hovering brick's is fainter and wider)
defs.append('<filter id="brick-blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>')
def shadow(x, n, opacity, spread=0):
    w = n * U
    dx, dy = E[0] * DEPTH, E[1] * DEPTH
    return (f'<path d="M{pt(x - spread, GROUND)} L{pt(x + w + spread, GROUND)} L{pt(x + w + dx + spread, GROUND + dy)} '
            f'L{pt(x + dx - spread, GROUND + dy)} Z" transform="translate(6 6)" fill="#1a1a1a" opacity="{opacity}" filter="url(#brick-blur)"/>')

xn, xh, xf = x0, x0 + 4 * U, x0 + 5 * U + 14
body.append(shadow(xn, 4, .35))
body.append(shadow(xh, 1, .35))
body.append(shadow(xf, 6, .18, 8))
body += brick("nag", xn, y, 4, "#f0683f", "nag", 34)
body += brick("dash", xh, y, 1, "#a7adb4", "–", 40)
body.append('<g class="brick-hover">')
body += brick("fb", xf, y - LIFT, 6, "#3b86d6", "facebook", 34)
body.append("</g>")
# what each part is, under it
cap = 'class="brick-cap"'
body.append(f'<text x="{xn + 2 * U:.1f}" y="{GROUND + 30}" text-anchor="middle" {cap}>FILIPINO</text>')
body.append(f'<text x="{xf + 3 * U:.1f}" y="{GROUND + 30}" text-anchor="middle" {cap}>ENGLISH</text>')

W = x0 + 11 * U + E[0] * DEPTH + 24
TOP = GROUND - H - LIFT + E[1] * DEPTH - SH - R - 8
svg = f'''<svg class="wip-svg" viewBox="0 {TOP:.0f} {W:.0f} {GROUND + 46 - TOP:.0f}" aria-hidden="true" focusable="false">
        <defs>{"".join(defs)}</defs>
        {"".join(body)}
      </svg>'''
open(out, "w", encoding="utf-8").write(svg)
