"""Draws one cover per course into public/images/courses/<slug>.svg.

Run: python3 scripts/course-covers.py
Artwork stays inside the middle 560 x 400 of a 1600 x 900 canvas so cards and banners can crop it safely.
"""
import math
import os

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'images', 'courses')
CYAN, SKY, WHITE, GREEN, RED = '#22e3f7', '#1fa8ff', '#eaf6fb', '#2fd39a', '#ff6b6b'
GOLD, GOLD2, SILVER, SILVER2, COPPER, COPPER2 = '#f7c948', '#c98a12', '#dfe8f0', '#8fa3b8', '#f0935a', '#a9502a'
PANEL, LINE = '#0d2c56', '#3a6a9c'


def rect(x, y, w, h, fill, r=0, extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" {extra}/>'


def line(pts, stroke, w=8, extra=''):
    return f'<polyline points="{" ".join(f"{x},{y}" for x, y in pts)}" fill="none" stroke="{stroke}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'


def path(d, fill='none', stroke='none', w=0, extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'


def circle(x, y, r, fill='none', stroke='none', w=0, extra=''):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{w}" {extra}/>'


def text(x, y, s, size, fill=WHITE, anchor='middle'):
    return f'<text x="{x}" y="{y}" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="{size}" fill="{fill}" text-anchor="{anchor}">{s}</text>'


def bar(x, y, w, light, dark):
    """A metal ingot, w wide, with a lit top face."""
    h, t = w * .34, w * .16
    return (path(f'M{x + w * .12} {y}H{x + w * .88}L{x + w} {y + t}H{x}Z', WHITE, extra='opacity=".85"')
            + path(f'M{x} {y + t}H{x + w}L{x + w * .92} {y + t + h}H{x + w * .08}Z', light)
            + path(f'M{x + w * .08} {y + t + h}H{x + w * .92}L{x + w * .945} {y + t + h * .7}H{x + w * .055}Z', dark)
            + rect(x + w * .3, y + t + h * .28, w * .4, h * .22, dark, 4, 'opacity=".55"'))


def barrel(x, y, w, h, fill=SKY, dark='#0b5fa5'):
    e = w * .16
    side = f'M{x} {y}V{y + h}A{w / 2} {e} 0 0 0 {x + w} {y + h}V{y}Z'
    rings = ''.join(path(f'M{x} {y + h * f}A{w / 2} {e} 0 0 0 {x + w} {y + h * f}', stroke=dark, w=9) for f in (.33, .66))
    return path(side, fill) + rings + f'<ellipse cx="{x + w / 2}" cy="{y}" rx="{w / 2}" ry="{e}" fill="{dark}"/><ellipse cx="{x + w * .68}" cy="{y}" rx="{w * .1}" ry="{e * .35}" fill="{WHITE}"/>'


def drop(x, y, s, fill=CYAN):
    return path(f'M{x} {y - s}C{x + s * .2} {y - s * .5} {x + s * .7} {y - s * .1} {x + s * .7} {y + s * .35}A{s * .7} {s * .7} 0 0 1 {x - s * .7} {y + s * .35}C{x - s * .7} {y - s * .1} {x - s * .2} {y - s * .5} {x} {y - s}Z', fill)


def candle(x, top, bot, hi, lo, up=True, w=44):
    c = GREEN if up else RED
    return line([(x, hi), (x, lo)], c, 7) + rect(x - w / 2, top, w, bot - top, c, 6)


def coil(x, y, r):
    return circle(x, y, r, COPPER) + ''.join(circle(x, y, r * f, stroke=COPPER2, w=6) for f in (.85, .7, .55)) + circle(x, y, r * .36, '#071c3d')


def person(x, y, s, fill):
    return circle(x, y, s * .42, fill) + path(f'M{x - s * .8} {y + s * 1.45}C{x - s * .8} {y + s * .3} {x + s * .8} {y + s * .3} {x + s * .8} {y + s * 1.45}Z', fill)


def panel(x=540, y=260, w=520, h=380):
    return rect(x, y, w, h, PANEL, 28, f'stroke="{LINE}" stroke-width="4"')


def arrow(x1, y1, x2, y2, c=CYAN, w=10):
    a = math.atan2(y2 - y1, x2 - x1)
    head = [(x2 - 34 * math.cos(a + s), y2 - 34 * math.sin(a + s)) for s in (.55, -.55)]
    return line([(x1, y1), (x2, y2)], c, w) + line([head[0], (x2, y2), head[1]], c, w)


def wave(x0, x1, y, amp, n, phase=0.0, tilt=0.0):
    return [(round(x0 + (x1 - x0) * i / 40, 1), round(y + amp * math.sin(phase + n * math.pi * 2 * i / 40) + tilt * i / 40, 1)) for i in range(41)]


COVERS = {
    # slug: (glow colour, artwork)
    'introduction-to-mcx': (CYAN, ''.join(line([(800, 450), p], LINE, 6) for p in ((800, 300), (650, 570), (950, 570)))
        + circle(800, 450, 74, PANEL, CYAN, 6) + text(800, 468, 'MCX', 50) + circle(800, 285, 66, PANEL, LINE, 5) + bar(756, 262, 88, GOLD, GOLD2)
        + circle(640, 580, 66, PANEL, LINE, 5) + drop(640, 582, 40) + circle(960, 580, 66, PANEL, LINE, 5) + coil(960, 580, 40)),
    'mcx-gold-silver-crude-and-copper': (GOLD, bar(560, 290, 220, GOLD, GOLD2) + bar(560, 480, 220, SILVER, SILVER2) + barrel(840, 280, 140, 170) + coil(910, 580, 76)),
    'mcx-mini-and-micro-contracts': (GOLD, bar(540, 400, 270, GOLD, GOLD2) + bar(840, 452, 150, GOLD, GOLD2) + bar(1010, 492, 66, GOLD, GOLD2)
        + line([(530, 560), (1086, 560)], LINE, 6) + text(675, 620, '1 lot', 40) + text(915, 620, 'mini', 34) + text(1043, 620, 'micro', 26)),
    'mcx-orders-and-expiry': (CYAN, panel(590, 270, 420, 370) + path('M590 350V298a28 28 0 0 1 28-28H982a28 28 0 0 1 28 28V350Z', CYAN)
        + ''.join(rect(630 + c * 90, 385 + r * 80, 60, 50, LINE, 10) for r in range(3) for c in range(4) if (r, c) != (2, 2))
        + circle(840, 570, 46, GOLD) + line([(820, 570), (835, 586), (862, 554)], '#04122b', 9) + ''.join(line([(x, 245), (x, 295)], WHITE, 14) for x in (690, 910))),
    'options-on-mcx-futures': (SKY, line([(560, 270), (560, 630), (1050, 630)], LINE, 7) + line([(560, 500), (1040, 500)], LINE, 4, 'stroke-dasharray="4 16"')
        + line([(570, 565), (790, 565), (1020, 300)], CYAN, 14) + circle(790, 565, 18, GOLD) + line([(790, 590), (790, 630)], GOLD, 5) + text(790, 675, 'strike', 34, GOLD)),
    'nsc-and-mcx': (GOLD, circle(715, 450, 150, GOLD, extra='opacity=".88"') + circle(885, 450, 150, CYAN, extra='opacity=".78"') + text(660, 463, 'Spot', 42, '#04122b') + text(950, 463, 'MCX', 42, '#04122b')),
    'indian-markets-nse-cash-and-indices': (GREEN, ''.join(rect(570 + i * 80, 640 - h, 56, h, PANEL, 8, f'stroke="{LINE}" stroke-width="4"') + ''.join(rect(584 + i * 80, y, 28, 8, SKY, 3) for y in range(662 - h, 630, 30)) for i, h in enumerate((130, 190, 160, 260, 220, 310)))
        + line([(560, 480), (660, 420), (740, 455), (840, 345), (920, 385), (1050, 265)], GREEN, 12) + circle(1050, 265, 16, GREEN)),
    'bullion-prices-in-india': (GOLD, bar(560, 530, 210, GOLD, GOLD2) + bar(790, 530, 210, GOLD, GOLD2) + bar(675, 420, 210, GOLD, GOLD2)
        + circle(950, 345, 88, '#ffe08a', GOLD2, 10) + path('M918 306H984M918 332H984M918 306C970 304 970 362 918 360L966 398', stroke='#7a4e00', w=11)),
    'candlestick-patterns-for-commodities': (GREEN, candle(620, 440, 580, 390, 630, False, 70) + candle(735, 500, 530, 420, 640, True, 70) + candle(850, 370, 520, 320, 560, True, 70) + candle(965, 300, 420, 255, 470, True, 70)),
    'charts-for-mcx-commodities': (SKY, panel() + line([(590, 520), (680, 440), (760, 480), (850, 370), (920, 410), (1010, 310)], CYAN, 11)
        + ''.join(rect(585 + i * 54, 610 - h, 34, h, SKY, 5, 'opacity=".55"') for i, h in enumerate((30, 48, 36, 62, 44, 70, 52, 58)))),
    'support-resistance-and-trend': (SKY, line([(550, 310), (1050, 310)], RED, 8, 'stroke-dasharray="26 18"') + line([(550, 600), (1050, 600)], GREEN, 8, 'stroke-dasharray="26 18"')
        + line([(560, 470), (630, 588), (735, 324), (830, 588), (930, 324), (1000, 500), (1040, 450)], WHITE, 12)),
    'indicators-in-context': (CYAN, panel() + line(wave(580, 1020, 390, 48, 1.6, 0, -40), WHITE, 9) + line(wave(580, 1020, 395, 24, 1.6, -.7, -40), GOLD, 8)
        + line([(560, 500), (1040, 500)], LINE, 4) + line(wave(580, 1020, 568, 34, 3), CYAN, 8) + ''.join(line([(580, y), (1020, y)], LINE, 3, 'stroke-dasharray="4 14"') for y in (540, 596))),
    'what-moves-mcx-prices': (SKY, circle(800, 450, 140, PANEL, SKY, 8) + ''.join(f'<ellipse cx="800" cy="450" rx="{r}" ry="140" fill="none" stroke="{LINE}" stroke-width="5"/>' for r in (55, 105)) + line([(660, 450), (940, 450)], LINE, 5)
        + arrow(610, 560, 610, 340, GREEN, 14) + arrow(990, 340, 990, 560, RED, 14)),
    'crude-oil-drivers': (SKY, barrel(660, 330, 210, 270) + drop(960, 420, 90, CYAN) + line([(930, 600), (980, 555), (1040, 580)], GOLD, 10)),
    'gold-and-silver-drivers': (GOLD, bar(560, 480, 230, GOLD, GOLD2) + bar(820, 480, 230, SILVER, SILVER2) + arrow(675, 440, 675, 300, GREEN, 14) + arrow(935, 300, 935, 440, RED, 14)),
    'mcx-lots-margin-and-mark-to-market': (CYAN, panel(645, 240, 310, 420) + rect(680, 275, 240, 84, '#04122b', 12) + text(905, 334, '5,000', 48, CYAN, 'end')
        + ''.join(rect(680 + c * 86, 390 + r * 82, 68, 62, GOLD if (r, c) == (2, 2) else LINE, 12) for r in range(3) for c in range(3))),
    'risk-management-fundamentals': (GOLD, path('M800 235L965 295V430C965 540 895 615 800 665C705 615 635 540 635 430V295Z', PANEL, CYAN, 12) + line([(800, 345), (800, 485)], GOLD, 26) + circle(800, 555, 18, GOLD)),
    'position-sizing': (GREEN, circle(790, 455, 165, PANEL, LINE, 6) + path('M790 455V290A165 165 0 0 1 932.9 372.5Z', GREEN, extra='transform="translate(16 -14)"') + circle(790, 455, 78, '#071c3d') + text(790, 474, '%', 58)),
    'gaps-price-limits-and-event-risk': (RED, line([(550, 275), (1050, 275)], GOLD, 7, 'stroke-dasharray="26 18"') + line([(550, 645), (1050, 645)], GOLD, 7, 'stroke-dasharray="26 18"')
        + candle(600, 330, 400, 305, 425, True, 52) + candle(690, 310, 370, 295, 400, True, 52) + candle(860, 505, 590, 490, 615, False, 52) + candle(950, 535, 605, 515, 628, False, 52)
        + rect(735, 405, 90, 80, RED, 10, 'opacity=".28"') + arrow(780, 400, 780, 492, RED, 9)),
    'trading-psychology': (SKY, path('M720 660V585C650 560 610 500 610 420C610 310 695 240 805 240C920 240 985 320 985 410L1020 480H985V545C985 575 965 590 930 590H890V660Z', PANEL, SKY, 9)
        + line([(665, 425), (725, 425), (755, 360), (800, 490), (840, 395), (860, 425), (925, 425)], CYAN, 11)),
    'trading-journal-and-routine': (GOLD, rect(640, 245, 300, 400, WHITE, 22) + rect(640, 245, 48, 400, SKY, 22) + ''.join(line([(720, y), (740, y + 18), (772, y - 18)], GREEN, 9) + line([(800, y), (900, y)], SILVER2, 9) for y in (325, 405, 485, 565))
        + path('M985 330L1025 350L935 585L902 610L900 565Z', GOLD)),
    'introduction-to-metatrader-5': (SKY, panel(560, 250, 480, 310) + rect(585, 275, 110, 260, '#071c3d', 10) + ''.join(rect(600, 295 + i * 40, 80, 14, LINE, 5) for i in range(6)) + rect(715, 275, 300, 170, '#071c3d', 10)
        + line([(735, 410), (800, 360), (860, 385), (995, 300)], CYAN, 8) + rect(715, 465, 300, 70, '#071c3d', 10) + rect(730, 488, 120, 14, LINE, 5) + rect(760, 560, 80, 60, LINE) + rect(690, 615, 220, 20, LINE, 10)),
    'the-mcx-trading-screen': (CYAN, panel() + text(665, 325, 'Bid', 36, GREEN) + text(935, 325, 'Ask', 36, RED)
        + ''.join(rect(785 - w, 350 + i * 52, w, 34, GREEN, 6, 'opacity=".8"') + rect(815, 350 + i * 52, v, 34, RED, 6, 'opacity=".8"') for i, (w, v) in enumerate(((90, 150), (140, 110), (190, 170), (120, 205), (165, 90))))),
    'order-types-and-validity': (GOLD, panel(570, 270, 330, 370) + ''.join(circle(620, y, 16, CYAN if i == 0 else 'none', CYAN, 6) + rect(660, y - 10, w, 20, LINE, 8) for i, (y, w) in enumerate(((330, 180), (400, 140), (470, 200)))) + rect(605, 540, 260, 62, CYAN, 14)
        + circle(945, 500, 98, '#071c3d', GOLD, 12) + line([(945, 440), (945, 500), (985, 530)], GOLD, 11)),
    'commodity-participants': (CYAN, line([(640, 380), (800, 520), (960, 380)], LINE, 7) + person(640, 350, 80, GOLD) + person(960, 350, 80, SKY) + person(800, 470, 100, CYAN)),
    'hedging-basics-for-businesses': (GREEN, path('M600 440A200 200 0 0 1 1000 440C970 405 925 405 900 440C875 405 825 405 800 440C775 405 725 405 700 440C675 405 630 405 600 440Z', CYAN) + line([(800, 235), (800, 250)], WHITE, 12)
        + path('M800 440V500', stroke=WHITE, w=11) + bar(700, 520, 200, GOLD, GOLD2)),
}


def cover(glow, art):
    grid = ''.join(f'<path d="M0 {y}H1600"/>' for y in range(90, 900, 90)) + ''.join(f'<path d="M{x} 0V900"/>' for x in range(100, 1600, 100))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="160 90 1280 720"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0b2a55"/><stop offset="1" stop-color="#04122b"/></linearGradient>'
            f'<radialGradient id="g"><stop stop-color="{glow}" stop-opacity=".42"/><stop offset="1" stop-color="{glow}" stop-opacity="0"/></radialGradient></defs>'
            f'<rect width="1600" height="900" fill="url(#b)"/><g stroke="#5fa8d8" stroke-opacity=".1" stroke-width="2">{grid}</g><ellipse cx="800" cy="450" rx="620" ry="440" fill="url(#g)"/>{art}</svg>\n')


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for slug, (glow, art) in COVERS.items():
        with open(os.path.join(OUT, f'{slug}.svg'), 'w', encoding='utf-8') as file:
            file.write(cover(glow, art))
    print(f'{len(COVERS)} covers written')
