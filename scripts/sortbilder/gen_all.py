"""Alle übrigen Bildkarten für „Gleich sortiert“ im Sticker-Stil aus gen.py."""
import math
import sys

from gen import INK, MOTIVE, S, render, s

WHITE = '#f8f9fa'


def heart(cx, cy, k, fill):
    return (f'<path d="M{cx} {cy + k * .9} C{cx - k * 1.4} {cy + k * .1} {cx - k * .8} {cy - k * .9} {cx} {cy - k * .35} '
            f'C{cx + k * .8} {cy - k * .9} {cx + k * 1.4} {cy + k * .1} {cx} {cy + k * .9} Z" fill="{fill}" {S}/>')


def star(cx, cy, r, fill, w=6):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * .45
        pts.append(f'{cx + rr * math.cos(a):.1f},{cy + rr * math.sin(a):.1f}')
    return f'<polygon points="{" ".join(pts)}" fill="{fill}" {s(w)}/>'


def note(x, y, fill='#ffd166'):
    return (f'<ellipse cx="{x}" cy="{y}" rx="16" ry="12" fill="{fill}" {s(5)} transform="rotate(-20 {x} {y})"/>'
            f'<path d="M{x + 13} {y - 4} L{x + 13} {y - 62} Q{x + 34} {y - 52} {x + 36} {y - 32}" fill="none" {s(6)}/>')


def cloud(cx, cy, k=1.0, fill=WHITE):
    return (f'<path d="M{cx - 70 * k} {cy} C{cx - 95 * k} {cy} {cx - 95 * k} {cy - 40 * k} {cx - 62 * k} {cy - 42 * k} '
            f'C{cx - 58 * k} {cy - 78 * k} {cx - 8 * k} {cy - 84 * k} {cx + 4 * k} {cy - 52 * k} '
            f'C{cx + 30 * k} {cy - 74 * k} {cx + 70 * k} {cy - 58 * k} {cx + 66 * k} {cy - 30 * k} '
            f'C{cx + 96 * k} {cy - 28 * k} {cx + 96 * k} {cy} {cx + 70 * k} {cy} Z" fill="{fill}" {S}/>')


def prohibited(cx, cy, r):
    d = r * .7071
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{INK}" stroke-width="38"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#e63946" stroke-width="26"/>'
            f'<path d="M{cx - d} {cy - d} L{cx + d} {cy + d}" stroke="{INK}" stroke-width="38" stroke-linecap="round"/>'
            f'<path d="M{cx - d} {cy - d} L{cx + d} {cy + d}" stroke="#e63946" stroke-width="26" stroke-linecap="round"/>')


# ---------- Neujahrsvorsätze ----------

def sport():
    return f'''
<g transform="translate(-10 -125)">
<!-- Sneaker (Seitenansicht, Spitze rechts) -->
<path d="M200 398 L592 398 C614 398 616 432 592 434 L206 434 C186 434 184 398 200 398 Z" fill="{WHITE}" {S}/>
<path d="M210 400 L210 298 C210 278 226 266 248 270 L298 278 C318 300 342 306 362 296 L384 288 C440 300 520 330 572 360 C604 378 600 400 580 400 Z" fill="#ef476f" {S}/>
<path d="M248 270 C262 290 284 296 298 278" fill="#9d0208" {s(5)}/>
<path d="M505 338 C545 350 580 372 584 400 L505 400 Z" fill="#ffccd5" {s(5)}/>
<path d="M240 372 C320 380 400 368 470 340" fill="none" stroke="#ffd166" stroke-width="14" stroke-linecap="round"/>
<path d="M372 304 l-12 26 M400 308 l-12 28 M428 316 l-12 28" {s(7, WHITE)}/>
<path d="M214 416 L588 416" stroke="#ced4da" stroke-width="5"/>
</g>
<!-- Hantel -->
<rect x="250" y="440" width="300" height="22" rx="8" fill="#adb5bd" {S}/>
<rect x="196" y="398" width="42" height="106" rx="10" fill="#3d405b" {S}/>
<rect x="238" y="414" width="28" height="74" rx="8" fill="#5c6185" {S}/>
<rect x="562" y="398" width="42" height="106" rx="10" fill="#3d405b" {S}/>
<rect x="534" y="414" width="28" height="74" rx="8" fill="#5c6185" {S}/>
<!-- Schweißtropfen -->
<path d="M610 250 C596 272 596 288 610 288 C624 288 624 272 610 250 Z" fill="#4cc9f0" {S}/>
<path d="M650 300 C640 316 640 328 650 328 C660 328 660 316 650 300 Z" fill="#4cc9f0" {s(5)}/>
'''


def gesund():
    leaves = [(300, 360, -30, '#7bc950'), (350, 340, 10, '#57a639'), (420, 336, -15, '#7bc950'), (480, 350, 30, '#57a639'), (520, 372, 50, '#7bc950'), (270, 380, -60, '#57a639')]
    l = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="48" ry="26" fill="{c}" {S} transform="rotate({r} {x} {y})"/>' for x, y, r, c in leaves)
    return f'''
<!-- Karotte -->
<path d="M60 496 L170 458 C187 452 195 476 179 484 Z" fill="#f77f00" {S}/>
<path d="M78 482 l12 4 M110 472 l12 4 M140 462 l12 4" stroke="#c85a00" stroke-width="4" stroke-linecap="round"/>
<path d="M178 466 l24 -24 M182 474 l32 -8 M174 462 l6 -32" {s(7, '#57a639')}/>
<!-- Salatschüssel -->
{l}
<circle cx="380" cy="352" r="24" fill="#e63946" {S}/><circle cx="372" cy="345" r="6" fill="#fff" opacity=".6"/>
<circle cx="460" cy="360" r="20" fill="#e63946" {S}/>
<circle cx="320" cy="340" r="20" fill="#d8f3dc" {S}/><circle cx="320" cy="340" r="9" fill="#95d5b2"/>
<circle cx="500" cy="330" r="18" fill="#d8f3dc" {S}/><circle cx="500" cy="330" r="8" fill="#95d5b2"/>
<path d="M210 382 L590 382 C590 470 505 510 400 510 C295 510 210 470 210 382 Z" fill="#118ab2" {S}/>
<path d="M240 410 C270 470 330 488 400 490" fill="none" stroke="#4cc9f0" stroke-width="10" stroke-linecap="round" opacity=".7"/>
<!-- Apfel -->
<path d="M650 400 C620 380 580 400 585 445 C590 490 625 510 650 498 C675 510 710 490 715 445 C720 400 680 380 650 400 Z" fill="#e63946" {S}/>
<path d="M650 400 L656 372" {s(7)}/>
<path d="M658 380 C670 360 695 362 700 372 C690 386 670 388 658 380 Z" fill="#57a639" {s(5)}/>
<ellipse cx="615" cy="430" rx="8" ry="16" fill="#fff" opacity=".5"/>
'''


def handy():
    icons = []
    colors = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5', '#f77f00', '#06d6a0', '#ef476f', '#ffd166']
    for i, c in enumerate(colors):
        x = 345 + (i % 3) * 40
        y = 215 + (i // 3) * 44
        icons.append(f'<rect x="{x}" y="{y}" width="28" height="28" rx="7" fill="{c}" {s(3)}/>')
    return f'''
<rect x="315" y="140" width="170" height="320" rx="28" fill="#2b2d42" {S}/>
<rect x="333" y="170" width="134" height="262" rx="10" fill="#8ecae6"/>
<rect x="378" y="152" width="44" height="8" rx="4" fill="#111"/>
{''.join(icons)}
<rect x="345" y="362" width="108" height="46" rx="10" fill="{WHITE}" {s(3)}/>
<circle cx="365" cy="385" r="9" fill="#ef476f"/><rect x="382" y="378" width="60" height="6" rx="3" fill="#adb5bd"/><rect x="382" y="390" width="40" height="5" rx="2" fill="#ced4da"/>
<circle cx="478" cy="160" r="22" fill="#e63946" {s(5)}/>
<text x="478" y="168" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="800" fill="#fff">99</text>
{prohibited(400, 300, 190)}
'''


def alkohol():
    return f'''
<!-- Bierkrug -->
<path d="M392 300 C450 300 452 420 392 420" fill="none" {s(26)}/>
<path d="M392 300 C450 300 452 420 392 420" fill="none" stroke="#e9c46a" stroke-width="14"/>
<rect x="250" y="262" width="150" height="220" rx="16" fill="#ffb703" {S}/>
<path d="M280 300 L280 450 M320 300 L320 450 M360 300 L360 450" stroke="#fff" stroke-opacity=".45" stroke-width="10" stroke-linecap="round"/>
<path d="M242 270 C232 240 262 222 282 236 C290 212 330 210 340 232 C356 214 392 222 392 248 C412 250 412 280 392 282 L252 282 C236 282 236 272 242 270 Z" fill="{WHITE}" {S}/>
<!-- Weinglas -->
<path d="M470 210 L600 210 C604 290 580 330 535 334 C490 330 466 290 470 210 Z" fill="#f1faee" fill-opacity=".35" {S}/>
<path d="M474 262 L596 262 C592 304 572 326 535 328 C498 326 478 304 474 262 Z" fill="#9b2335"/>
<path d="M535 334 L535 448" {s(8)}/>
<path d="M535 334 L535 448" stroke="#f1faee" stroke-width="2"/>
<ellipse cx="535" cy="454" rx="50" ry="12" fill="#f1faee" {S}/>
<path d="M488 222 C486 262 494 290 506 306" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>
{prohibited(415, 340, 205)}
'''


# ---------- Party-Musik ----------

def schlager():
    return f'''
{heart(220, 230, 42, '#ef476f')}{heart(600, 190, 32, '#ff8fab')}{heart(610, 360, 46, '#ef476f')}{heart(190, 400, 30, '#ff8fab')}
{star(300, 140, 24, '#ffd166', 5)}{star(530, 470, 18, '#ffd166', 5)}
<!-- Mikrofon im Retro-Stil -->
<ellipse cx="400" cy="488" rx="100" ry="22" fill="#495057" {S}/>
<rect x="390" y="320" width="20" height="170" rx="8" fill="#adb5bd" {S}/>
<rect x="338" y="140" width="124" height="190" rx="62" fill="#dee2e6" {S}/>
<path d="M350 190 L450 190 M346 220 L454 220 M346 250 L454 250 M350 280 L450 280" stroke="#868e96" stroke-width="5"/>
<rect x="336" y="228" width="128" height="26" rx="8" fill="#ffd166" {S}/>
<ellipse cx="372" cy="178" rx="10" ry="22" fill="#fff" opacity=".7"/>
{note(690, 270, '#ffd166')}
{note(120, 300, '#ff8fab')}
'''


def techno():
    return f'''
<!-- Lichtstrahlen -->
<path d="M150 60 L300 330 L250 330 Z" fill="#06d6a0" opacity=".35"/>
<path d="M650 60 L520 330 L570 330 Z" fill="#ef476f" opacity=".35"/>
<path d="M400 40 L360 330 L440 330 Z" fill="#9b5de5" opacity=".3"/>
<!-- Kopfhörer -->
<path d="M300 300 C300 150 500 150 500 300" fill="none" {s(30)}/>
<path d="M300 300 C300 150 500 150 500 300" fill="none" stroke="#3d405b" stroke-width="18"/>
<rect x="272" y="268" width="50" height="78" rx="20" fill="#ef476f" {S}/>
<rect x="478" y="268" width="50" height="78" rx="20" fill="#ef476f" {S}/>
<!-- DJ-Pult -->
<rect x="140" y="340" width="520" height="150" rx="22" fill="#2b2d42" {S}/>
<circle cx="260" cy="415" r="58" fill="#111" {S}/>
<circle cx="260" cy="415" r="44" fill="none" stroke="#333" stroke-width="3"/><circle cx="260" cy="415" r="30" fill="none" stroke="#333" stroke-width="3"/>
<circle cx="260" cy="415" r="16" fill="#06d6a0" {s(4)}/>
<circle cx="540" cy="415" r="58" fill="#111" {S}/>
<circle cx="540" cy="415" r="44" fill="none" stroke="#333" stroke-width="3"/><circle cx="540" cy="415" r="30" fill="none" stroke="#333" stroke-width="3"/>
<circle cx="540" cy="415" r="16" fill="#ef476f" {s(4)}/>
<rect x="345" y="362" width="110" height="110" rx="10" fill="#3d405b" {s(4)}/>
<circle cx="372" cy="388" r="9" fill="#ffd166"/><circle cx="400" cy="388" r="9" fill="#06d6a0"/><circle cx="428" cy="388" r="9" fill="#ef476f"/>
<rect x="364" y="412" width="8" height="46" rx="4" fill="#111"/><rect x="358" y="428" width="20" height="10" rx="3" fill="{WHITE}"/>
<rect x="396" y="412" width="8" height="46" rx="4" fill="#111"/><rect x="390" y="418" width="20" height="10" rx="3" fill="{WHITE}"/>
<rect x="428" y="412" width="8" height="46" rx="4" fill="#111"/><rect x="422" y="440" width="20" height="10" rx="3" fill="{WHITE}"/>
'''


def rock():
    return f'''
<!-- Blitz -->
<path d="M560 90 L470 270 L540 270 L450 470 L640 230 L560 230 L620 90 Z" fill="#ffd166" {S}/>
<g transform="rotate(32 400 330)">
  <rect x="384" y="95" width="32" height="230" fill="#b5651d" {S}/>
  <path d="M388 140 L412 140 M388 180 L412 180 M388 220 L412 220 M388 260 L412 260" stroke="#7f4214" stroke-width="3"/>
  <rect x="376" y="50" width="48" height="60" rx="10" fill="#2b2d42" {S}/>
  <circle cx="370" cy="64" r="7" fill="#adb5bd" {s(3)}/><circle cx="370" cy="92" r="7" fill="#adb5bd" {s(3)}/><circle cx="430" cy="64" r="7" fill="#adb5bd" {s(3)}/><circle cx="430" cy="92" r="7" fill="#adb5bd" {s(3)}/>
  <path d="M325 360 C290 330 292 288 335 280 C358 276 372 292 386 302 C412 292 432 278 458 284 C496 294 496 340 468 360 C506 392 510 452 462 482 C420 508 360 508 326 482 C286 452 290 392 325 360 Z" fill="#e63946" {S}/>
  <path d="M352 372 C330 400 332 450 360 470 L420 470 C400 440 400 400 420 372 Z" fill="{WHITE}" {s(4)}/>
  <rect x="372" y="340" width="56" height="16" rx="4" fill="#212529"/>
  <rect x="372" y="388" width="56" height="16" rx="4" fill="#212529"/>
  <rect x="366" y="436" width="68" height="14" rx="4" fill="#adb5bd" {s(3)}/>
  <path d="M392 60 L392 444 M400 60 L400 444 M408 60 L408 444" stroke="#e9ecef" stroke-width="1.5"/>
  <circle cx="452" cy="440" r="9" fill="#ffd166" {s(3)}/><circle cx="470" cy="414" r="9" fill="#ffd166" {s(3)}/>
</g>
'''


def charts():
    bars = [(190, 400, '#118ab2'), (290, 340, '#06d6a0'), (390, 270, '#ffd166'), (490, 190, '#ef476f')]
    b = ''.join(f'<rect x="{x}" y="{y}" width="80" height="{500 - y}" rx="8" fill="{c}" {S}/>' for x, y, c in bars)
    return f'''
{b}
<path d="M170 380 L270 320 L370 250 L460 160" fill="none" {s(18)}/>
<path d="M170 380 L270 320 L370 250 L460 160" fill="none" stroke="{WHITE}" stroke-width="8" stroke-linecap="round"/>
<path d="M430 150 L478 140 L468 188 Z" fill="{WHITE}" {S}/>
<!-- Krone auf Platz 1 -->
<path d="M494 176 L494 126 L514 148 L530 116 L546 148 L566 126 L566 176 Z" fill="#ffd166" {S}/>
<circle cx="530" cy="160" r="7" fill="#ef476f"/>
<text x="530" y="250" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="54" font-weight="900" fill="{WHITE}" stroke="{INK}" stroke-width="4" paint-order="stroke">1</text>
{note(640, 330, '#ffd166')}
{note(150, 250, '#06d6a0')}
'''


# ---------- Urlaub 2027 ----------

def strand():
    palms = [(-60, '#2d6a4f'), (-20, '#40916c'), (20, '#2d6a4f'), (60, '#40916c'), (100, '#2d6a4f'), (160, '#40916c')]
    leaves = ''.join(
        f'<path d="M330 235 Q{330 + 80 * math.cos(math.radians(a - 90)) + 20:.0f} {235 + 80 * math.sin(math.radians(a - 90)) - 30:.0f} '
        f'{330 + 130 * math.cos(math.radians(a - 90)):.0f} {235 + 130 * math.sin(math.radians(a - 90)) + 30:.0f} '
        f'Q{330 + 70 * math.cos(math.radians(a - 90)):.0f} {235 + 70 * math.sin(math.radians(a - 90)) + 20:.0f} 330 235 Z" fill="{c}" {S}/>'
        for a, c in palms)
    return f'''
<!-- Sonne -->
<circle cx="620" cy="150" r="48" fill="#ffd166" {S}/>
<path d="M620 82 L620 62 M620 218 L620 238 M552 150 L532 150 M688 150 L708 150 M572 102 L558 88 M668 198 L682 212 M668 102 L682 88 M572 198 L558 212" {s(8, '#ffd166')}/>
<!-- Meer + Insel -->
<ellipse cx="400" cy="482" rx="330" ry="62" fill="#4cc9f0" {S}/>
<path d="M120 480 q20 -10 40 0 t40 0 M600 492 q20 -10 40 0 t40 0" fill="none" stroke="{WHITE}" stroke-width="5" stroke-linecap="round"/>
<ellipse cx="400" cy="472" rx="240" ry="44" fill="#f4d58d" {S}/>
<!-- Palme -->
<path d="M300 470 C310 400 300 320 330 235" fill="none" {s(26)}/>
<path d="M300 470 C310 400 300 320 330 235" fill="none" stroke="#a0522d" stroke-width="16" stroke-linecap="round"/>
{leaves}
<circle cx="322" cy="248" r="12" fill="#7f4f24" {s(4)}/><circle cx="342" cy="252" r="12" fill="#7f4f24" {s(4)}/>
<!-- Sonnenschirm -->
<path d="M505 470 L525 300" {s(10)}/>
<path d="M505 470 L525 300" stroke="{WHITE}" stroke-width="4"/>
<path d="M425 310 C430 240 610 230 625 300 Z" fill="#ef476f" {S}/>
<path d="M470 302 C480 256 510 248 525 250 C540 250 565 262 575 300" fill="none" stroke="{WHITE}" stroke-width="12"/>
<!-- Handtuch -->
<path d="M400 470 L470 456 L490 480 L420 494 Z" fill="#06d6a0" {s(5)}/>
'''


def staedtetrip():
    buildings = [(170, 300, 70, '#3a506b'), (240, 240, 60, '#5c677d'), (300, 330, 60, '#1c7293'), (520, 260, 70, '#5c677d'), (590, 320, 60, '#3a506b')]
    b = []
    for x, y, w, c in buildings:
        b.append(f'<rect x="{x}" y="{y}" width="{w}" height="{490 - y}" fill="{c}" {S}/>')
        for wy in range(y + 20, 470, 34):
            for wx in range(x + 12, x + w - 16, 22):
                b.append(f'<rect x="{wx}" y="{wy}" width="12" height="16" rx="2" fill="#ffd166" opacity=".9"/>')
    return f'''
{''.join(b)}
<!-- Fernsehturm -->
<path d="M440 490 L440 210 M460 490 L460 210" {S}/>
<rect x="440" y="210" width="20" height="280" fill="#adb5bd" {S}/>
<circle cx="450" cy="200" r="30" fill="#ced4da" {S}/>
<path d="M450 170 L450 110" {s(8)}/>
<circle cx="450" cy="106" r="6" fill="#ef476f" {s(3)}/>
<!-- Koffer -->
<path d="M370 370 L370 345 C370 334 430 334 430 345 L430 370" fill="none" {s(10)}/>
<rect x="320" y="368" width="160" height="128" rx="16" fill="#ef476f" {S}/>
<path d="M360 372 L360 492 M440 372 L440 492" stroke="#c9184a" stroke-width="10"/>
<circle cx="345" cy="502" r="9" fill="#212529" {s(4)}/><circle cx="455" cy="502" r="9" fill="#212529" {s(4)}/>
<circle cx="400" cy="420" r="18" fill="#ffd166" {s(4)}/>
<rect x="378" y="452" width="44" height="18" rx="4" fill="#06d6a0" {s(4)}/>
<!-- Pin -->
<path d="M640 150 C610 150 600 180 610 200 L640 250 L670 200 C680 180 670 150 640 150 Z" fill="#e63946" {S}/>
<circle cx="640" cy="185" r="12" fill="{WHITE}"/>
'''


def camping():
    bulbs = []
    for i in range(9):
        t = i / 8
        x = 110 + 580 * t
        y = 150 + 80 * (1 - (2 * t - 1) ** 2)
        c = ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0'][i % 4]
        bulbs.append(f'<ellipse cx="{x:.0f}" cy="{y + 18:.0f}" rx="10" ry="14" fill="{c}" {s(4)}/>')
    return f'''
<path d="M100 150 Q400 310 700 150" fill="none" {s(4)}/>
{''.join(bulbs)}
<!-- Zelt -->
<path d="M200 490 L370 250 L540 490 Z" fill="#f77f00" {S}/>
<path d="M370 250 L330 490 L410 490 Z" fill="#9c4a00" {S}/>
<path d="M370 250 L370 220" {s(6)}/>
<path d="M370 222 L408 232 L370 244 Z" fill="#ef476f" {s(4)}/>
<path d="M200 490 L160 500 M540 490 L590 500" {s(4)}/>
<!-- Lagerfeuer -->
<path d="M580 498 L690 470 M585 470 L690 498" {s(22)}/>
<path d="M580 498 L690 470 M585 470 L690 498" stroke="#8d5524" stroke-width="12" stroke-linecap="round"/>
<path d="M635 470 C600 440 615 400 640 370 C648 400 670 410 665 440 C675 430 680 420 678 410 C700 440 680 470 635 470 Z" fill="#ff8c2b" {S}/>
<path d="M640 465 C625 448 632 428 642 414 C650 432 660 440 652 462 Z" fill="#ffd95a"/>
'''


def ski():
    flakes = ''.join(f'<path d="M{x - 10} {y} L{x + 10} {y} M{x} {y - 10} L{x} {y + 10} M{x - 7} {y - 7} L{x + 7} {y + 7} M{x - 7} {y + 7} L{x + 7} {y - 7}" stroke="{WHITE}" stroke-width="3" stroke-linecap="round"/>'
                     for x, y in [(160, 150), (640, 120), (700, 260), (110, 320), (560, 200)])
    return f'''
{flakes}
<!-- Berge -->
<path d="M120 470 L300 190 L480 470 Z" fill="#577590" {S}/>
<path d="M300 190 L245 275 L275 262 L300 285 L328 260 L355 275 Z" fill="{WHITE}" {s(5)}/>
<path d="M330 470 L520 150 L700 470 Z" fill="#43597a" {S}/>
<path d="M520 150 L462 248 L494 232 L520 258 L548 232 L580 250 Z" fill="{WHITE}" {s(5)}/>
<path d="M110 470 C250 440 550 440 700 470 L700 500 L110 500 Z" fill="{WHITE}" {S}/>
<!-- gekreuzte Ski -->
<g transform="rotate(-28 400 420)">
  <rect x="210" y="404" width="380" height="26" rx="13" fill="#e63946" {S}/>
  <path d="M580 404 C610 404 615 430 590 430" fill="#e63946" {S}/>
  <rect x="380" y="396" width="44" height="40" rx="6" fill="#2b2d42" {s(4)}/>
</g>
<g transform="rotate(28 400 420)">
  <rect x="210" y="404" width="380" height="26" rx="13" fill="#118ab2" {S}/>
  <rect x="380" y="396" width="44" height="40" rx="6" fill="#2b2d42" {s(4)}/>
</g>
<!-- Stöcke -->
<path d="M240 260 L300 500 M560 260 L500 500" {s(8)}/>
<circle cx="296" cy="484" r="12" fill="none" {s(4)}/><circle cx="504" cy="484" r="12" fill="none" {s(4)}/>
'''


def kreuzfahrt():
    windows = ''.join(f'<rect x="{x}" y="335" width="22" height="14" rx="3" fill="#8ecae6"/>' for x in range(250, 540, 36))
    windows += ''.join(f'<rect x="{x}" y="285" width="20" height="13" rx="3" fill="#8ecae6"/>' for x in range(290, 490, 34))
    port = ''.join(f'<circle cx="{x}" cy="420" r="9" fill="#ffd166" {s(3)}/>' for x in range(250, 580, 46))
    return f'''
{cloud(170, 200, .8)}{cloud(640, 150, .7)}
<!-- Schornsteine -->
<rect x="410" y="200" width="46" height="66" rx="6" fill="#e63946" {S}/><rect x="410" y="200" width="46" height="16" fill="#212529" {s(4)}/>
<rect x="470" y="212" width="40" height="56" rx="6" fill="#e63946" {S}/><rect x="470" y="212" width="40" height="14" fill="#212529" {s(4)}/>
<!-- Decks -->
<rect x="270" y="266" width="260" height="50" rx="8" fill="{WHITE}" {S}/>
<rect x="225" y="314" width="340" height="56" rx="8" fill="{WHITE}" {S}/>
{windows}
<!-- Rumpf -->
<path d="M160 370 L650 370 L600 470 L205 470 Z" fill="#1d3557" {S}/>
<path d="M175 392 L640 392" stroke="#e63946" stroke-width="10"/>
{port}
<circle cx="600" cy="420" r="16" fill="none" stroke="{WHITE}" stroke-width="7"/>
<!-- Wellen -->
<path d="M110 470 q30 -24 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 L700 510 L110 510 Z" fill="#4cc9f0" {S}/>
<path d="M150 492 q20 -10 40 0 M380 496 q20 -10 40 0 M580 492 q20 -10 40 0" fill="none" stroke="{WHITE}" stroke-width="5" stroke-linecap="round"/>
'''


# ---------- Superkräfte ----------

def zeitreisen():
    rings = ''.join(f'<circle cx="400" cy="310" r="{r}" fill="none" stroke="{c}" stroke-width="12" stroke-dasharray="{d}" opacity=".8" transform="rotate({a} 400 310)"/>'
                    for r, c, d, a in [(220, '#9b5de5', '120 60', 0), (190, '#4cc9f0', '90 50', 40), (162, '#9b5de5', '70 40', 80)])
    ticks = ''.join(f'<path d="M{400 + 92 * math.cos(math.radians(a)):.0f} {310 + 92 * math.sin(math.radians(a)):.0f} L{400 + 108 * math.cos(math.radians(a)):.0f} {310 + 108 * math.sin(math.radians(a)):.0f}" {s(6)}/>'
                    for a in range(0, 360, 30))
    return f'''
{rings}
<!-- Taschenuhr -->
<rect x="385" y="150" width="30" height="34" rx="8" fill="#ffd166" {S}/>
<circle cx="400" cy="146" r="16" fill="none" {s(8)}/>
<circle cx="400" cy="146" r="16" fill="none" stroke="#ffd166" stroke-width="3"/>
<circle cx="400" cy="310" r="135" fill="#ffd166" {S}/>
<circle cx="400" cy="310" r="115" fill="{WHITE}" {S}/>
{ticks}
<path d="M400 310 L400 230" {s(10)}/>
<path d="M400 310 L462 350" {s(8)}/>
<circle cx="400" cy="310" r="11" fill="#e63946" {s(4)}/>
<!-- Bewegungsbögen -->
<path d="M225 170 C190 210 180 260 186 300" fill="none" stroke="{WHITE}" stroke-width="7" stroke-linecap="round" opacity=".7"/>
<path d="M580 460 C620 420 630 370 622 330" fill="none" stroke="{WHITE}" stroke-width="7" stroke-linecap="round" opacity=".7"/>
{star(640, 170, 18, '#ffd166', 5)}{star(160, 450, 14, '#4cc9f0', 4)}
'''


def fliegen():
    return f'''
{cloud(250, 480, 1.1)}{cloud(560, 470, .9)}{cloud(650, 210, .6)}
<!-- Geschwindigkeitslinien -->
<path d="M110 220 L230 220 M90 270 L210 270 M120 320 L220 320" stroke="{WHITE}" stroke-width="7" stroke-linecap="round" opacity=".7"/>
<!-- Umhang -->
<path d="M470 250 C400 220 320 180 230 200 C270 230 260 250 220 280 C290 290 330 320 300 350 C380 340 440 310 480 290 Z" fill="#e63946" {S}/>
<!-- Beine -->
<rect x="240" y="262" width="120" height="28" rx="14" fill="#3a86ff" {S}/>
<rect x="250" y="292" width="112" height="26" rx="13" fill="#3a86ff" {S}/>
<rect x="222" y="260" width="40" height="32" rx="12" fill="#e63946" {S}/>
<rect x="232" y="290" width="38" height="30" rx="12" fill="#e63946" {S}/>
<!-- Körper -->
<rect x="340" y="250" width="170" height="64" rx="30" fill="#3a86ff" {S}/>
<rect x="352" y="266" width="22" height="34" rx="6" fill="#ffd166" {s(4)}/>
<path d="M440 266 l14 16 l14 -16 l-6 22 l-16 0 Z" fill="#ffd166" {s(4)}/>
<!-- Arm + Faust -->
<rect x="500" y="246" width="120" height="28" rx="14" fill="#3a86ff" {S}/>
<circle cx="628" cy="260" r="20" fill="#f4c095" {S}/>
<!-- Kopf -->
<circle cx="540" cy="232" r="32" fill="#f4c095" {S}/>
<path d="M512 222 C516 196 560 190 572 216 C556 210 530 212 512 222 Z" fill="#3d2c1e" {s(4)}/>
'''


def unsichtbar():
    return f'''
<!-- gestrichelte Silhouette -->
<g fill="none" stroke="{WHITE}" stroke-width="5" stroke-dasharray="14 12" opacity=".75">
  <circle cx="400" cy="200" r="52"/>
  <path d="M320 470 L320 330 C320 280 350 262 400 262 C450 262 480 280 480 330 L480 470"/>
  <path d="M320 300 C290 330 285 360 300 385 M480 300 C510 330 515 360 500 385"/>
</g>
<!-- Hut -->
<rect x="350" y="108" width="100" height="62" rx="6" fill="#212529" {S}/>
<rect x="350" y="148" width="100" height="14" fill="#e63946" {s(4)}/>
<rect x="320" y="164" width="160" height="16" rx="8" fill="#212529" {S}/>
<!-- Brille -->
<circle cx="378" cy="210" r="20" fill="#bde0fe" fill-opacity=".4" {S}/>
<circle cx="422" cy="210" r="20" fill="#bde0fe" fill-opacity=".4" {S}/>
<path d="M398 210 L402 210" {s(6)}/>
<!-- Schal -->
<path d="M352 262 C380 280 420 280 448 262 L448 282 C420 300 380 300 352 282 Z" fill="#ef476f" {S}/>
<path d="M430 290 L440 350 L462 344 L452 284 Z" fill="#ef476f" {S}/>
<!-- Handschuhe -->
<path d="M282 380 C270 400 280 420 300 418 C318 416 322 396 314 382 Z" fill="{WHITE}" {S}/>
<path d="M518 380 C530 400 520 420 500 418 C482 416 478 396 486 382 Z" fill="{WHITE}" {S}/>
<!-- Schuhe -->
<path d="M300 500 C300 476 340 470 360 478 L364 500 Z" fill="#6f4518" {S}/>
<path d="M500 500 C500 476 460 470 440 478 L436 500 Z" fill="#6f4518" {S}/>
'''


def gedanken():
    return f'''
<!-- Kopf im Profil -->
<path d="M290 495 L290 410 C238 388 228 300 252 248 C280 180 358 150 430 166 C502 182 540 242 534 300 L560 346 L534 358 L540 392 C540 414 518 418 498 414 L494 495 Z" fill="#7b2cbf" {S}/>
<!-- Gehirn -->
<path d="M290 270 C280 220 330 190 370 200 C390 180 440 182 456 208 C494 210 506 250 488 272 C500 300 470 326 440 316 C424 336 380 336 366 316 C330 330 290 310 290 270 Z" fill="#ff8fab" {S}/>
<path d="M330 240 C350 230 360 252 380 244 M400 222 C410 246 440 236 446 260 M330 288 C350 276 372 300 396 286 M420 290 C434 300 450 292 462 280" fill="none" stroke="#c9184a" stroke-width="5" stroke-linecap="round"/>
<!-- Wellen -->
<path d="M575 260 C595 280 595 320 575 340" fill="none" stroke="#4cc9f0" stroke-width="8" stroke-linecap="round"/>
<path d="M605 240 C635 270 635 330 605 360" fill="none" stroke="#4cc9f0" stroke-width="8" stroke-linecap="round" opacity=".75"/>
<path d="M635 220 C675 260 675 340 635 380" fill="none" stroke="#4cc9f0" stroke-width="8" stroke-linecap="round" opacity=".5"/>
<!-- Gedankenblase -->
<circle cx="560" cy="205" r="10" fill="{WHITE}" {s(4)}/>
<circle cx="582" cy="176" r="15" fill="{WHITE}" {s(4)}/>
{cloud(640, 145, .85)}
<text x="640" y="128" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="58" font-weight="900" fill="#7b2cbf">?</text>
{star(250, 140, 16, '#ffd166', 4)}{star(200, 230, 10, '#ffd166', 4)}
'''


# ---------- Um 3 Uhr nachts ----------

def tanzflaeche():
    colors = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5']
    tiles = []
    rows = [(400, 432), (432, 468), (468, 508)]
    for ri, (y0, y1) in enumerate(rows):
        w0 = 380 + (y0 - 400) * 2.2
        w1 = 380 + (y1 - 400) * 2.2
        for ci in range(5):
            xa0 = 400 - w0 / 2 + w0 * ci / 5
            xb0 = 400 - w0 / 2 + w0 * (ci + 1) / 5
            xa1 = 400 - w1 / 2 + w1 * ci / 5
            xb1 = 400 - w1 / 2 + w1 * (ci + 1) / 5
            c = colors[(ri * 2 + ci) % 5]
            tiles.append(f'<path d="M{xa0:.0f} {y0} L{xb0:.0f} {y0} L{xb1:.0f} {y1} L{xa1:.0f} {y1} Z" fill="{c}" {s(4)}/>')
    facets = []
    for yy in range(-70, 80, 22):
        for xx in range(-80, 90, 22):
            if xx * xx + yy * yy < 78 * 78:
                shade = WHITE if (xx + yy) // 22 % 2 == 0 else '#adb5bd'
                facets.append(f'<rect x="{400 + xx - 10}" y="{190 + yy - 10}" width="20" height="20" fill="{shade}"/>')
    return f'''
<path d="M400 190 L180 400 L250 400 Z" fill="#ffd166" opacity=".3"/>
<path d="M400 190 L620 400 L550 400 Z" fill="#06d6a0" opacity=".3"/>
<path d="M400 190 L370 400 L450 400 Z" fill="#ef476f" opacity=".3"/>
{''.join(tiles)}
<path d="M400 40 L400 105" {s(6)}/>
<clipPath id="ball"><circle cx="400" cy="190" r="84"/></clipPath>
<circle cx="400" cy="190" r="84" fill="#ced4da"/>
<g clip-path="url(#ball)">{''.join(facets)}</g>
<circle cx="400" cy="190" r="84" fill="none" {S}/>
{star(320, 120, 14, '#fff3c4', 3)}{star(500, 260, 12, '#fff3c4', 3)}{star(470, 110, 10, '#fff3c4', 3)}
'''


def bett():
    return f'''
<!-- Mond + Zzz -->
<path d="M640 110 C600 120 590 180 630 205 C580 210 548 160 570 120 C585 96 615 92 640 110 Z" fill="#ffd166" {S}/>
<text x="470" y="190" font-family="Helvetica, Arial, sans-serif" font-size="56" font-weight="900" fill="{WHITE}" stroke="{INK}" stroke-width="4" paint-order="stroke">Z</text>
<text x="520" y="150" font-family="Helvetica, Arial, sans-serif" font-size="40" font-weight="900" fill="{WHITE}" stroke="{INK}" stroke-width="4" paint-order="stroke">z</text>
<text x="555" y="120" font-family="Helvetica, Arial, sans-serif" font-size="28" font-weight="900" fill="{WHITE}" stroke="{INK}" stroke-width="4" paint-order="stroke">z</text>
<!-- Nachttisch mit Wecker auf 3 Uhr -->
<rect x="90" y="400" width="110" height="100" rx="8" fill="#8d5524" {S}/>
<path d="M90 450 L200 450" {s(4)}/>
<circle cx="145" cy="360" r="38" fill="#ef476f" {S}/>
<circle cx="145" cy="360" r="28" fill="{WHITE}" {s(4)}/>
<path d="M145 360 L145 340 M145 360 L163 360" {s(5)}/>
<path d="M122 328 L112 318 M168 328 L178 318" {s(6)}/>
<!-- Bett -->
<rect x="230" y="300" width="36" height="200" rx="10" fill="#8d5524" {S}/>
<rect x="250" y="390" width="440" height="80" rx="14" fill="#f1faee" {S}/>
<rect x="676" y="370" width="30" height="130" rx="10" fill="#8d5524" {S}/>
<ellipse cx="320" cy="372" rx="60" ry="30" fill="{WHITE}" {S}/>
<circle cx="335" cy="350" r="34" fill="#f4c095" {S}/>
<path d="M318 350 q8 6 14 0 M342 350 q8 6 14 0" fill="none" {s(4)}/>
<path d="M304 330 C310 300 350 296 368 318 C370 340 390 350 400 342" fill="#118ab2" {S}/>
<circle cx="404" cy="340" r="10" fill="{WHITE}" {s(4)}/>
<path d="M360 380 C420 340 600 340 670 380 L670 440 L360 440 Z" fill="#4361ee" {S}/>
<path d="M400 400 L640 400" stroke="#4cc9f0" stroke-width="6" stroke-linecap="round" opacity=".7"/>
'''


def gespraeche():
    return f'''
<!-- Sprechblasen -->
<path d="M150 120 L430 120 C450 120 460 130 460 150 L460 250 C460 270 450 280 430 280 L270 280 L220 330 L230 280 L150 280 C130 280 120 270 120 250 L120 150 C120 130 130 120 150 120 Z" fill="#4cc9f0" {S}/>
<path d="M160 170 L420 170 M160 205 L390 205 M160 240 L330 240" stroke="{WHITE}" stroke-width="10" stroke-linecap="round"/>
<path d="M380 200 L650 200 C670 200 680 210 680 230 L680 320 C680 340 670 350 650 350 L590 350 L600 395 L545 350 L380 350 C360 350 350 340 350 320 L350 230 C350 210 360 200 380 200 Z" fill="#ff8fab" {S}/>
<path d="M390 250 L640 250 M390 285 L600 285" stroke="{WHITE}" stroke-width="10" stroke-linecap="round"/>
<text x="625" y="330" font-family="Helvetica, Arial, sans-serif" font-size="40" font-weight="900" fill="{WHITE}" stroke="{INK}" stroke-width="3" paint-order="stroke">?</text>
<!-- Kerze + zwei Gläser -->
<rect x="385" y="430" width="30" height="70" rx="6" fill="{WHITE}" {S}/>
<path d="M400 430 C390 415 392 400 400 390 C408 400 410 415 400 430 Z" fill="#ffb703" {s(4)}/>
<path d="M260 400 L330 400 C332 440 318 460 295 462 C272 460 258 440 260 400 Z" fill="#f1faee" fill-opacity=".35" {S}/>
<path d="M262 424 L328 424 C324 446 314 456 295 458 C276 456 266 446 262 424 Z" fill="#9b2335"/>
<path d="M295 462 L295 495 M270 500 L320 500" {s(6)}/>
<path d="M470 400 L540 400 C542 440 528 460 505 462 C482 460 468 440 470 400 Z" fill="#f1faee" fill-opacity=".35" {S}/>
<path d="M472 424 L538 424 C534 446 524 456 505 458 C486 456 476 446 472 424 Z" fill="#9b2335"/>
<path d="M505 462 L505 495 M480 500 L530 500" {s(6)}/>
'''


def kuehlschrank():
    return f'''
<!-- Lichtkegel -->
<path d="M500 160 L760 520 L500 500 Z" fill="#fff3b0" opacity=".25"/>
<!-- Kühlschrank -->
<rect x="250" y="110" width="250" height="390" rx="20" fill="#e9ecef" {S}/>
<rect x="268" y="128" width="214" height="354" rx="10" fill="#fff3b0" {s(4)}/>
<path d="M268 240 L482 240 M268 340 L482 340 M268 420 L482 420" stroke="#ced4da" stroke-width="7"/>
<!-- Inhalt -->
<rect x="290" y="168" width="38" height="70" rx="8" fill="{WHITE}" {S}/><rect x="290" y="168" width="38" height="18" fill="#118ab2" {s(4)}/>
<path d="M350 236 L420 236 L420 200 Z" fill="#ffd166" {S}/><circle cx="400" cy="224" r="5" fill="#e9c46a"/>
<circle cx="452" cy="216" r="20" fill="#e63946" {S}/>
<path d="M290 336 L380 336 L380 300 C380 280 290 280 290 300 Z" fill="#ffafcc" {S}/>
<path d="M290 304 L380 304" stroke="{WHITE}" stroke-width="8"/>
<circle cx="335" cy="282" r="8" fill="#e63946" {s(3)}/>
<path d="M400 336 L470 336 L435 280 Z" fill="#f6c443" {S}/><circle cx="430" cy="315" r="6" fill="#d6372f"/><circle cx="444" cy="324" r="5" fill="#d6372f"/>
<rect x="290" y="372" width="70" height="46" rx="8" fill="#06d6a0" {S}/>
<rect x="380" y="378" width="90" height="40" rx="18" fill="#f4a261" {S}/>
<!-- offene Tür -->
<path d="M500 110 L600 140 L600 470 L500 500 Z" fill="#dee2e6" {S}/>
<path d="M518 200 L582 214 M518 300 L582 306 M518 400 L582 396" stroke="#adb5bd" stroke-width="8" stroke-linecap="round"/>
<rect x="520" y="240" width="22" height="50" rx="6" fill="#e63946" {s(4)}/>
<!-- Snack-Krümel / Sterne -->
{star(190, 200, 16, '#fff3c4', 4)}{star(660, 120, 12, '#fff3c4', 4)}
'''


NEW = {
    'sort-sport': sport, 'sort-gesund': gesund, 'sort-handy': handy, 'sort-alkohol': alkohol,
    'sort-schlager': schlager, 'sort-techno': techno, 'sort-rock': rock, 'sort-charts': charts,
    'sort-strand': strand, 'sort-staedtetrip': staedtetrip, 'sort-camping': camping, 'sort-ski': ski, 'sort-kreuzfahrt': kreuzfahrt,
    'sort-zeitreisen': zeitreisen, 'sort-fliegen': fliegen, 'sort-unsichtbar': unsichtbar, 'sort-gedanken': gedanken,
    'sort-tanzflaeche': tanzflaeche, 'sort-bett': bett, 'sort-gespraeche': gespraeche, 'sort-kuehlschrank': kuehlschrank,
}
ALL = {**MOTIVE, **NEW}

if __name__ == '__main__':
    for n in sys.argv[1:] or list(ALL):
        print(render(n, ALL[n]))
