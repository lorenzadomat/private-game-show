"""Bildkarten für „Gleich sortiert“: einheitlicher Silvester-Stil, Motiv als flache Sticker-Illustration."""
import subprocess
import sys
from pathlib import Path

OUT = Path(__file__).parent / 'out'
OUT.mkdir(exist_ok=True)

INK = '#1d1633'  # Konturfarbe für alle Motive
def s(w=6, c=INK):
    return f'stroke="{c}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"'


S = s()


def background() -> str:
    confetti = [
        (90, 470, '#ffd166', 0), (140, 540, '#ef476f', 30), (700, 90, '#06d6a0', 15), (735, 520, '#ffd166', 50),
        (660, 560, '#118ab2', 20), (60, 300, '#ef476f', 70), (745, 300, '#ffd166', 10), (250, 560, '#06d6a0', 40),
        (560, 40, '#ef476f', 25), (300, 40, '#ffd166', 65), (180, 90, '#118ab2', 5), (620, 150, '#ffd166', 35),
    ]
    sparkles = [(120, 200, 14), (690, 210, 18), (600, 520, 12), (200, 470, 10), (430, 50, 12), (760, 420, 10)]
    out = [
        '<defs>',
        '<radialGradient id="bg" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#2b3170"/><stop offset="1" stop-color="#0b0e2b"/></radialGradient>',
        '<radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd27a" stop-opacity=".38"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>',
        '</defs>',
        '<rect width="800" height="600" fill="url(#bg)"/>',
        '<circle cx="400" cy="320" r="300" fill="url(#glow)"/>',
    ]
    for x, y, c, r in confetti:
        out.append(f'<rect x="{x - 7}" y="{y - 3}" width="14" height="6" rx="2" fill="{c}" opacity=".85" transform="rotate({r} {x} {y})"/>')
    for x, y, s in sparkles:
        out.append(
            f'<path d="M{x} {y - s} Q{x} {y} {x + s} {y} Q{x} {y} {x} {y + s} Q{x} {y} {x - s} {y} Q{x} {y} {x} {y - s}Z" fill="#fff3c4" opacity=".8"/>'
        )
    out.append('<ellipse cx="400" cy="512" rx="270" ry="26" fill="#000" opacity=".35"/>')
    return '\n'.join(out)


# ---------- Motive ----------

def raclette() -> str:
    return f'''
<!-- Kartoffeln + Käseecke im Hintergrund -->
<ellipse cx="118" cy="478" rx="40" ry="30" fill="#c98b4a" {S}/>
<ellipse cx="168" cy="500" rx="34" ry="25" fill="#d99a57" {S}/>
<path d="M620 505 L730 505 L730 445 Z" fill="#ffcf3f" {S}/>
<circle cx="702" cy="483" r="7" fill="#e5a91c"/><circle cx="720" cy="463" r="5" fill="#e5a91c"/>
<!-- Gerät -->
<rect x="225" y="430" width="22" height="40" rx="6" fill="#2a2d3d" {S}/>
<rect x="553" y="430" width="22" height="40" rx="6" fill="#2a2d3d" {S}/>
<rect x="200" y="300" width="400" height="140" rx="22" fill="#424863" {S}/>
<rect x="200" y="300" width="400" height="34" rx="12" fill="#353a52" {S}/>
<!-- heiße Platte mit Grillgut -->
<rect x="165" y="236" width="470" height="62" rx="16" fill="#6b5a50" {S}/>
<ellipse cx="260" cy="250" rx="34" ry="12" fill="#e2563f" {S}/>
<ellipse cx="345" cy="252" rx="26" ry="11" fill="#7dbb4c" {S}/>
<ellipse cx="430" cy="250" rx="30" ry="12" fill="#f1e2c6" {S}/>
<ellipse cx="520" cy="252" rx="34" ry="12" fill="#e9a03b" {S}/>
<!-- Dampf -->
<path d="M300 205 q-14 -20 0 -40 q14 -20 0 -40" fill="none" stroke="#ffffff" stroke-opacity=".45" stroke-width="7" stroke-linecap="round"/>
<path d="M480 205 q-14 -20 0 -40 q14 -20 0 -40" fill="none" stroke="#ffffff" stroke-opacity=".45" stroke-width="7" stroke-linecap="round"/>
<!-- zwei Pfännchen mit geschmolzenem Käse -->
<path d="M235 372 L375 372 L362 410 L248 410 Z" fill="#1f2230" {S}/>
<path d="M248 372 Q305 356 362 372 L358 384 Q305 372 252 384 Z" fill="#ffc83a"/>
<path d="M240 374 Q305 352 370 374" fill="none" stroke="#ffc83a" stroke-width="12" stroke-linecap="round"/>
<path d="M300 380 q4 18 -2 30" fill="none" stroke="#ffc83a" stroke-width="9" stroke-linecap="round"/>
<path d="M248 404 L190 430" {s(14)}/>
<path d="M248 404 L190 430" stroke="#1f2230" stroke-width="7" stroke-linecap="round"/>
<path d="M425 372 L565 372 L552 410 L438 410 Z" fill="#1f2230" {S}/>
<path d="M430 374 Q495 352 560 374" fill="none" stroke="#ffc83a" stroke-width="12" stroke-linecap="round"/>
<path d="M512 380 q4 16 -2 28" fill="none" stroke="#ffc83a" stroke-width="9" stroke-linecap="round"/>
<path d="M552 404 L610 430" {s(14)}/>
<path d="M552 404 L610 430" stroke="#1f2230" stroke-width="7" stroke-linecap="round"/>
<circle cx="275" cy="368" r="5" fill="#f39c12"/><circle cx="470" cy="368" r="5" fill="#f39c12"/><circle cx="535" cy="370" r="4" fill="#f39c12"/>
'''


def fondue() -> str:
    return f'''
<!-- Gestell -->
<path d="M285 350 L250 490" {s(14)}/>
<path d="M285 350 L250 490" stroke="#4a4f66" stroke-width="7" stroke-linecap="round"/>
<path d="M515 350 L550 490" {s(14)}/>
<path d="M515 350 L550 490" stroke="#4a4f66" stroke-width="7" stroke-linecap="round"/>
<!-- Brenner mit Flamme -->
<rect x="355" y="450" width="90" height="44" rx="10" fill="#8a8fa8" {S}/>
<path d="M400 452 C370 430 378 400 400 372 C422 400 430 430 400 452 Z" fill="#ff8c2b" {S}/>
<path d="M400 446 C388 432 390 414 400 398 C410 414 412 432 400 446 Z" fill="#ffd95a"/>
<!-- Topf (Caquelon) -->
<path d="M240 250 L560 250 C560 330 520 380 400 380 C280 380 240 330 240 250 Z" fill="#d8453c" {S}/>
<path d="M262 300 C290 350 330 362 400 364" fill="none" stroke="#a92f2a" stroke-width="12" stroke-linecap="round"/>
<path d="M555 272 L680 236" {s(22)}/>
<path d="M555 272 L680 236" stroke="#9a6235" stroke-width="14" stroke-linecap="round"/>
<!-- Käse -->
<ellipse cx="400" cy="250" rx="160" ry="30" fill="#ffcf4a" {S}/>
<circle cx="350" cy="248" r="7" fill="#f2b632"/><circle cx="440" cy="254" r="9" fill="#f2b632"/><circle cx="395" cy="242" r="5" fill="#f2b632"/>
<!-- Gabeln mit Brot -->
<path d="M210 110 L345 238" {s(12)}/>
<path d="M210 110 L345 238" stroke="#c9ccd8" stroke-width="5" stroke-linecap="round"/>
<circle cx="205" cy="105" r="13" fill="#3a86ff" {S}/>
<rect x="318" y="208" width="44" height="40" rx="8" fill="#e8b46a" {S} transform="rotate(-12 340 228)"/>
<path d="M600 90 L470 180" {s(12)}/>
<path d="M600 90 L470 180" stroke="#c9ccd8" stroke-width="5" stroke-linecap="round"/>
<circle cx="606" cy="86" r="13" fill="#2ec4b6" {S}/>
<rect x="440" y="160" width="46" height="42" rx="8" fill="#e8b46a" {S} transform="rotate(10 463 181)"/>
<path d="M452 200 q-4 18 4 34 M470 202 q2 12 -2 22" fill="none" stroke="#ffcf4a" stroke-width="9" stroke-linecap="round"/>
<!-- Dampf -->
<path d="M330 205 q-12 -18 0 -36" fill="none" stroke="#ffffff" stroke-opacity=".45" stroke-width="7" stroke-linecap="round"/>
<path d="M400 200 q-12 -18 0 -36 q12 -18 0 -36" fill="none" stroke="#ffffff" stroke-opacity=".45" stroke-width="7" stroke-linecap="round"/>
'''


def kartoffelsalat() -> str:
    cubes = [
        (215, 368, -8), (255, 352, 6), (295, 360, -4), (335, 350, 10), (235, 395, 4), (275, 388, -10), (318, 384, 8),
        (358, 378, -6), (260, 420, 12), (300, 412, -2), (340, 408, 6), (380, 402, -8), (230, 335, 3), (275, 325, -6), (318, 330, 9),
    ]
    c = '\n'.join(f'<rect x="{x - 19}" y="{y - 16}" width="38" height="32" rx="9" fill="#f4dc8c" {s(4)} transform="rotate({r} {x} {y})"/>' for x, y, r in cubes)
    herbs = [(250, 340), (300, 372), (345, 396), (228, 380), (285, 405), (330, 340), (370, 365), (262, 365)]
    h = '\n'.join(f'<rect x="{x}" y="{y}" width="9" height="5" rx="2" fill="#3fa34d" transform="rotate({(x * 7) % 90} {x} {y})"/>' for x, y in herbs)
    return f'''
<!-- Teller -->
<ellipse cx="400" cy="420" rx="290" ry="100" fill="#f4f1ea" {S}/>
<ellipse cx="400" cy="412" rx="225" ry="70" fill="#e6e1d6"/>
<!-- Kartoffelsalat -->
<path d="M170 430 C160 360 210 300 300 300 C380 300 420 360 410 430 Z" fill="#ead07a" {S}/>
{c}
{h}
<!-- Würstchen -->
<g transform="rotate(-14 530 380)">
  <rect x="420" y="352" width="230" height="52" rx="26" fill="#d8845c" {S}/>
  <path d="M445 366 L620 366" stroke="#f3b393" stroke-width="7" stroke-linecap="round"/>
</g>
<g transform="rotate(-6 545 430)">
  <rect x="430" y="404" width="230" height="52" rx="26" fill="#cf7650" {S}/>
  <path d="M455 418 L630 418" stroke="#efa886" stroke-width="7" stroke-linecap="round"/>
</g>
<!-- Senf -->
<path d="M600 470 C580 470 575 450 595 444 C600 430 625 430 628 446 C648 450 640 472 620 470 Z" fill="#e8b400" {S}/>
'''


def pizza_bestellen() -> str:
    peps = [(300, 395), (360, 375), (420, 392), (330, 425), (395, 430), (455, 420), (265, 420)]
    p = '\n'.join(f'<ellipse cx="{x}" cy="{y}" rx="17" ry="10" fill="#d6372f" {s(3)}/>' for x, y in peps)
    return f'''
<!-- Deckel -->
<path d="M175 330 L195 140 L515 140 L535 330 Z" fill="#c8945a" {S}/>
<path d="M205 310 L220 165 L490 165 L505 310 Z" fill="#d9a96c"/>
<!-- Karton unten -->
<path d="M140 470 L180 330 L530 330 L570 470 Z" fill="#d9a96c" {S}/>
<rect x="140" y="470" width="430" height="30" rx="4" fill="#b98448" {S}/>
<!-- Pizza -->
<ellipse cx="355" cy="402" rx="175" ry="58" fill="#e09a4a" {S}/>
<ellipse cx="355" cy="400" rx="148" ry="45" fill="#f6c443"/>
{p}
<path d="M345 410 l14 -8 M405 402 l12 8 M290 405 l12 6" stroke="#3fa34d" stroke-width="8" stroke-linecap="round"/>
<!-- Handy mit Bestellung -->
<rect x="585" y="200" width="140" height="260" rx="24" fill="#23273b" {S}/>
<rect x="600" y="228" width="110" height="200" rx="10" fill="#7fd1f2"/>
<path d="M655 250 L690 330 L620 330 Z" fill="#f6c443" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M620 330 L690 330" stroke="#e09a4a" stroke-width="9" stroke-linecap="round"/>
<circle cx="650" cy="300" r="6" fill="#d6372f"/><circle cx="665" cy="318" r="5" fill="#d6372f"/>
<circle cx="655" cy="385" r="26" fill="#2ecc71" stroke="{INK}" stroke-width="4"/>
<path d="M643 386 L652 395 L669 376" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<!-- Tipp-Finger-Signal -->
<path d="M740 230 l18 -10 M745 255 l22 0 M740 280 l18 10" stroke="#ffd166" stroke-width="6" stroke-linecap="round"/>
'''


MOTIVE = {
    'sort-raclette': raclette,
    'sort-fondue': fondue,
    'sort-kartoffelsalat': kartoffelsalat,
    'sort-pizza-bestellen': pizza_bestellen,
}


def render(name: str, motiv) -> Path:
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">\n{background()}\n{motiv()}\n</svg>'
    (OUT / f'{name}.svg').write_text(svg)
    png = OUT / f'{name}.png'
    subprocess.run(['rsvg-convert', '-w', '800', '-h', '600', '-o', str(png), str(OUT / f'{name}.svg')], check=True)
    return png


if __name__ == '__main__':
    names = sys.argv[1:] or list(MOTIVE)
    for n in names:
        print(render(n, MOTIVE[n]))
