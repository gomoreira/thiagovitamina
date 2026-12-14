#!/usr/bin/env python3
"""Página "em breve" da Andante: sem nenhuma foto, só a identidade (logo, A vermelho, tipografia).
Gera embreve/dist/ pronto para subir na Hostinger no lugar do site."""
import json, pathlib, shutil, subprocess
from PIL import Image, ImageDraw, ImageFont
HERE = pathlib.Path(__file__).parent; SRC = HERE.parent / "src"; OUT = HERE / "dist"
site = json.loads((SRC / "data/site.json").read_text())
digits = "".join(c for c in site["whatsapp"] if c.isdigit())
logo = (SRC / "partials/logo.svg").read_text().strip()
symbol = (SRC / "partials/symbol.svg").read_text().strip()
shutil.rmtree(OUT, ignore_errors=True); (OUT / "fonts").mkdir(parents=True)
for f in ["outfit-latin-400-normal.woff2", "outfit-latin-600-normal.woff2", "instrument-serif-latin-400-italic.woff2"]:
    shutil.copy(SRC / "assets/fonts" / f, OUT / "fonts" / f)
for f in ["favicon.ico", "favicon.svg", "apple-touch-icon.png"]:
    shutil.copy(SRC / "assets/icons" / f, OUT / f)
html = f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Andante · Viagens bem vividas</title>
<meta name="description" content="Viagens em pequenos grupos. Site em breve.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#000000">
<meta property="og:type" content="website">
<meta property="og:title" content="Andante · Viagens bem vividas">
<meta property="og:description" content="Viagens em pequenos grupos. Site em breve.">
<meta property="og:image" content="https://{site["dominio"]}/og.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="any"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/outfit-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>
@font-face{{font-family:"Outfit";src:url("/fonts/outfit-latin-400-normal.woff2") format("woff2");font-weight:400;font-display:swap}}
@font-face{{font-family:"Outfit";src:url("/fonts/outfit-latin-600-normal.woff2") format("woff2");font-weight:600;font-display:swap}}
@font-face{{font-family:"Instrument Serif";src:url("/fonts/instrument-serif-latin-400-italic.woff2") format("woff2");font-style:italic;font-display:swap}}
:root{{--ink:#000;--paper:#fff;--red:#f00000;--sans:"Outfit",system-ui,-apple-system,"Segoe UI",sans-serif;--serif:"Instrument Serif",Georgia,serif;--edge:20px;--ease:cubic-bezier(.2,.8,.2,1)}}
@media (min-width:600px){{:root{{--edge:32px}}}}
@media (min-width:820px){{:root{{--edge:40px}}}}
@media (min-width:1100px){{:root{{--edge:48px}}}}
@media (min-width:1440px){{:root{{--edge:64px}}}}
*{{box-sizing:border-box}}
html,body{{margin:0;height:100%}}
body{{background:var(--ink);color:var(--paper);font-family:var(--sans);font-size:16px;line-height:1.4;-webkit-font-smoothing:antialiased;overflow:hidden}}
::selection{{background:var(--red);color:var(--paper)}}
.page{{position:relative;min-height:100svh;padding:calc(env(safe-area-inset-top) + 24px) var(--edge) calc(env(safe-area-inset-bottom) + 24px);display:flex;flex-direction:column}}
.logo{{display:block;width:clamp(180px,22vw,300px);height:auto;color:var(--paper)}}
.frame{{position:relative;flex:1;margin-top:24px;border:1px solid var(--red);padding:clamp(24px,4vw,64px);display:flex;flex-direction:column;justify-content:space-between;gap:48px;overflow:hidden}}
h1{{margin:0;font-weight:400;font-size:clamp(34px,6.4vw,88px);line-height:.98;letter-spacing:-.01em}}
h1 .it{{display:block;font-family:var(--serif);font-style:italic}}
h1 .caps{{display:block;font-weight:600;text-transform:uppercase;letter-spacing:-.005em}}
.soon{{margin:16px 0 0;font-size:clamp(16px,1.6vw,22px);max-width:34ch}}
.contact{{position:relative;z-index:1;display:flex;flex-wrap:wrap;gap:12px 32px;align-self:flex-end;text-align:right;justify-content:flex-end}}
.contact a{{color:var(--paper);text-decoration:underline;text-decoration-color:var(--red);text-underline-offset:4px;font-size:15px;padding:6px 0}}
.contact a:focus-visible{{outline:2px solid var(--red);outline-offset:4px}}
@media (hover:hover){{.contact a:hover{{color:var(--red)}}}}
.symbol{{--w:clamp(190px,26vw,380px);position:absolute;left:clamp(16px,4vw,64px);bottom:calc(var(--w) * -.3);width:var(--w);height:auto;color:var(--red);pointer-events:none}}
@media (max-width:599px){{.frame{{justify-content:flex-start;gap:24px}} .contact{{align-self:flex-start;flex-direction:column;align-items:flex-start;text-align:left;gap:4px}}}}
@media (max-height:520px){{.symbol{{display:none}} body{{overflow:auto}}}}
@media (prefers-reduced-motion:no-preference){{.frame>*:not(.symbol){{animation:in .8s var(--ease) both}} .symbol{{animation:rise 1s var(--ease) .15s both}}}}
@keyframes in{{from{{opacity:0;transform:translateY(8px)}}}}
@keyframes rise{{from{{transform:translateY(24px);opacity:0}}}}
</style>
</head>
<body>
<main class="page">
  <a href="/" aria-label="Andante">{logo}</a>
  <section class="frame" aria-labelledby="t">
    <div>
      <h1 id="t"><span class="it">Viagens</span><span class="caps">bem vividas</span></h1>
      <p class="soon">Site em breve.</p>
    </div>
    {symbol}
    <nav class="contact" aria-label="Contato">
      <a href="https://wa.me/{digits}">WhatsApp {site["whatsapp"]}</a>
      <a href="mailto:{site["email"]}">{site["email"]}</a>
    </nav>
  </section>
</main>
</body>
</html>
'''
(OUT / "index.html").write_text(html)
(OUT / "robots.txt").write_text("User-agent: *\nDisallow: /\n")
# card de compartilhamento sem foto
W, H = 1200, 630
im = Image.new("RGB", (W, H), "black"); d = ImageDraw.Draw(im)
d.rectangle((32, 32, W - 33, H - 33), outline=(240, 0, 0), width=2)
def svgpng(svg, h, color):
    svg = svg.replace('fill="currentColor"', f'fill="{color}"')
    p = OUT / "_t.svg"; q = OUT / "_t.png"; p.write_text(svg)
    subprocess.run(["rsvg-convert", "-h", str(h), str(p), "-o", str(q)], check=True)
    r = Image.open(q).convert("RGBA"); p.unlink(); q.unlink(); return r
lg = svgpng(logo, 44, "#ffffff"); im.paste(lg, (72, 72), lg)
sy = svgpng(symbol, 420, "#f00000"); im.paste(sy, (W - 72 - sy.width, H - sy.height + 150), sy)
F = HERE.parent / "og/fonts"
d.text((72, 250), "Viagens", font=ImageFont.truetype(str(F / "InstrumentSerif-Italic.ttf"), 96), fill="white", anchor="ls")
d.text((72, 335), "BEM VIVIDAS", font=ImageFont.truetype(str(F / "Outfit-SemiBold.ttf"), 88), fill="white", anchor="ls")
d.text((72, 395), "Site em breve.", font=ImageFont.truetype(str(F / "Outfit-Medium.ttf"), 30), fill="white", anchor="ls")
im.save(OUT / "og.png")
print("ok", sorted(p.name for p in OUT.iterdir()))
