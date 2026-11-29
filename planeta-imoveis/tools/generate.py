#!/usr/bin/env python3
"""Gera o site estático da Planeta Imóveis a partir de data/imoveis.raw.json.

Saídas:
  index.html                       página principal
  imoveis/<slug>/index.html        página de cada imóvel (URL amigável + SEO)
  assets/js/imoveis-data.js        base de imóveis usada pela busca
  sitemap.xml, robots.txt

Uso: python3 tools/generate.py   (a partir da pasta planeta-imoveis)
"""
import html
import json
import os
import re
import subprocess
import unicodedata
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE_URL = "https://www.planetaimoveis.net/"
DATA_DATE = "29/11/2026"

EMPRESA = {
    "nome": "Planeta Imóveis",
    "creci": "CRECI PJ 2221",
    "endereco": "Av. Manoel Dias da Silva, 2364",
    "bairro": "Pituba",
    "cidade": "Salvador",
    "uf": "BA",
    "cep": "41830-001",
    "fone": "(71) 3017-6556",
    "fone_href": "+557130176556",
    "wa1": "(71) 99188-0740",
    "wa1_num": "5571991880740",
    "wa2": "(71) 99215-6549",
    "wa2_num": "5571992156549",
    "email": "planetaimoveis.am@gmail.com",
    "instagram": "https://www.instagram.com/planeta_imoveis/",
    "horario": "Segunda a sábado, 8h às 12h e 13h às 20h",
}
# Observação: o site atual informa "08:00 às 12:00 e das 13:00 às 20:00" sem dias;
# exibimos apenas os horários para não inventar dias de funcionamento.
EMPRESA["horario"] = "8h às 12h · 13h às 20h"

# Fotos escolhidas para capa (índice 1-based da galeria local)
COVER = {"4367129": 3, "4385059": 1, "4532399": 2, "3294356": 2, "4360557": 1, "4467818": 1}
# Imóveis cujas imagens são perspectivas da incorporadora
RENDER = {"4467818"}

# Fotos de "interior" usadas na animação de entrada (índices 0-based da galeria local)
INTERIOR = {"3294356": [2, 3], "4360557": [0, 3], "4367129": [5, 2], "4384427": [4, 1], "4385059": [3, 1],
            "4532399": [0, 3], "4467818": [2, 1], "4280626": [5, 0], "4391428": [1, 4]}

HERO = [("4367129", 3), ("4280626", 1), ("4391428", 1)]
CURATED = [("3294356", 2), ("4467818", 1), ("4384427", 1), ("4532399", 2), ("4360557", 3), ("4385059", 2)]

REGIOES = [
    {"key": "pituba", "nome": "Pituba", "bairros": ["Pituba"], "img": ("4420511", 1),
     "desc": "Bairro tradicional da orla, com comércio, serviços e escolas a poucos passos — e onde fica o escritório da Planeta."},
    {"key": "costa-azul", "nome": "Costa Azul", "bairros": ["Costa Azul"], "img": ("4517705", 1),
     "desc": "Apartamentos de dois e três quartos, muitos com vista para o mar, perto do Parque Costa Azul."},
    {"key": "armacao", "nome": "Armação", "bairros": ["Armação", "Jardim Armação"], "img": ("4467818", 6),
     "desc": "Orla atlântica com edifícios de frente para o mar e empreendimentos recentes, em Armação e Jardim Armação."},
    {"key": "stiep", "nome": "STIEP", "bairros": ["STIEP"], "img": ("4514764", 1),
     "desc": "Residencial e arborizado, vizinho de Costa Azul e Armação — um dos bairros com mais imóveis na carteira."},
    {"key": "caminho", "nome": "Caminho das Árvores e Itaigara", "bairros": ["Caminho das Árvores", "Itaigara"], "img": ("4280626", 4),
     "desc": "Studios com serviços para quem trabalha na região e casas amplas com piscina no Itaigara."},
    {"key": "imbui", "nome": "Imbuí e Boca do Rio", "bairros": ["Imbuí", "Boca do Rio"], "img": ("4542341", 1),
     "desc": "Apartamentos com boa relação entre espaço e valor, próximos à Avenida Paralela e à orla."},
    {"key": "litoral", "nome": "Litoral Norte e Região Metropolitana", "cidades_exceto": "Salvador", "img": ("4384427", 1),
     "desc": "Casas em condomínio em Abrantes, Alphaville, Jauá, Buraquinho e no entorno da Praia do Forte."},
]

PROPER = ["Salvador", "Bahia", "Pituba", "Costa Azul", "Jardim Armação", "Armação", "Ondina", "Itaigara", "Barra",
          "Abrantes", "Alphaville", "Praia do Forte", "Itaparica", "Paralela", "Wall Street", "Terrazza Balena",
          "Caminho das Árvores", "Vila Romana", "Busca Vida", "Imbuí", "Lauro de Freitas", "Camaçari", "Jardim Apipema",
          "Apê Horizon", "Connected Residence", "Litoral Norte", "Jauá", "Buraquinho", "Itacimirim", "Alagoinhas",
          "Stiep", "Boca do Rio", "Brotas", "Canela", "Patamares", "Mata de São João", "Vera Cruz", "Barra do Gil",
          "Shopping", "Salvador Shopping", "Iguatemi", "Ipitanga", "Monte Gordo", "Açu da Torre", "LGPD", "IPTU"]


def esc(s):
    return html.escape(str(s), quote=True)


def slugify(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def fix_bairro(b):
    b = re.sub(r"\((\w)", lambda m: "(" + m.group(1).upper(), b)
    b = b.replace("Caminho Das Árvores", "Caminho das Árvores").replace("Mata De São João", "Mata de São João")
    b = b.replace("Penha Barra Do Gil", "Penha, Barra do Gil")
    return b


def is_caps(s):
    letters = [c for c in s if c.isalpha()]
    return len(letters) > 6 and sum(c.isupper() for c in letters) / len(letters) > .75


def sentence(s):
    s = s.strip()
    low = s.lower()
    out = low[:1].upper() + low[1:]
    out = re.sub(r"([.!?]\s+)(\w)", lambda m: m.group(1) + m.group(2).upper(), out)
    for p in PROPER:
        out = re.sub(r"(?i)\b" + re.escape(p) + r"\b", p, out)
    out = out.replace("Stiep", "STIEP").replace(" ba ", " BA ").replace("/ba", "/BA")
    out = re.sub(r"\b(\d+)/4\b", r"\1/4", out)
    return out


def merge_lines(lines):
    out = []
    preps = {"no", "na", "do", "da", "de", "em", "o", "a", "e", "com", "para", "ao", "à", "dos", "das", "nos", "nas"}
    for raw in lines:
        l = raw.strip()
        if not l:
            continue
        if out:
            prev = out[-1]
            last = prev.split()[-1].lower() if prev.split() else ""
            if l[0] in ",.;:)" or (l[0].islower() and not prev.endswith((":", ".", "!", "?"))) or last in preps:
                sep = "" if l[0] in ",.;:)" else " "
                out[-1] = prev + sep + l
                continue
        out.append(l)
    return [re.sub(r"\s+([,.;:])", r"\1", x).strip(" ;") for x in out if x.strip(" .;")]


def desc_html(lines):
    """Converte o texto do anúncio em parágrafos, intertítulos e listas."""
    lines = merge_lines(lines)
    blocks, lst = [], []

    def flush():
        nonlocal lst
        if lst:
            blocks.append("<ul>" + "".join(f"<li>{esc(x)}</li>" for x in lst) + "</ul>")
            lst = []

    for i, l in enumerate(lines):
        l = l.lstrip("-–• ").strip()
        if not l:
            continue
        caps = is_caps(l)
        txt = sentence(l) if caps else l
        txt = txt.rstrip(";")
        short = len(txt) < 72 and not txt.endswith((".", "!", "?"))
        heading = txt.endswith(":") or (caps and len(txt) < 70 and i > 0)
        if heading:
            flush()
            blocks.append(f"<h3>{esc(txt.rstrip(':'))}</h3>")
        elif short and i > 0:
            lst.append(txt)
        else:
            flush()
            blocks.append(f"<p>{esc(txt)}</p>")
    flush()
    return "\n".join(blocks)


NOUN = {
    "Studio": ("Studio", "m"), "Casa": ("Casa", "f"), "Casa em Condomínio": ("Casa em condomínio", "f"),
    "Village": ("Village", "m"), "Sala Comercial": ("Sala comercial", "f"), "Loja Comercial": ("Loja comercial", "f"),
}


def title_for(o):
    tipo = o["tipo"]
    if tipo.startswith("Apartamento"):
        noun, g = "Apartamento", "m"
    else:
        noun, g = NOUN[tipo]
    txt = " ".join(o["descricao"]).lower()
    if re.search(r"vista (para o |pro )?mar|frente mar|vista mar", txt):
        suf = " com vista para o mar"
    elif o["categoria"].startswith("casa") and "piscina" in txt:
        suf = " com piscina"
    elif "mobiliad" in txt:
        suf = " mobiliada" if g == "f" else " mobiliado"
    elif "reformad" in txt:
        suf = " reformada" if g == "f" else " reformado"
    elif "nascente" in txt and o["categoria"] in ("apartamento", "studio"):
        suf = " nascente"
    elif o["quartos"] and o["categoria"] in ("apartamento", "casa", "casa-condominio"):
        suf = f" de {o['quartos']} quarto" + ("s" if o["quartos"] > 1 else "")
    else:
        suf = ""
    return noun + suf


def tags_for(o):
    txt = " ".join(o["descricao"] + o["caracteristicas"]).lower()
    t = []
    if re.search(r"vista (para o |pro )?mar|frente mar|vista mar", txt): t.append("Vista mar")
    if "piscina" in txt and o["categoria"].startswith("casa"): t.append("Piscina")
    if "nascente" in txt: t.append("Nascente")
    if "mobiliad" in txt: t.append("Mobiliado")
    if "energia solar" in txt: t.append("Energia solar")
    if "oportunidade" in txt and o["finalidade"] == "venda": t.append("Oportunidade")
    return t[:3]


def brl(v):
    if v is None:
        return "Consulte"
    s = f"{v:,.0f}".replace(",", ".")
    return f"R$ {s}"


def area_fmt(a):
    if not a:
        return ""
    s = f"{a:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
    s = s.rstrip("0").rstrip(",")
    return f"{s} m²"


PREP = {"Pituba": "na", "Barra": "na", "Canela": "na", "Paralela": "na", "Boca do Rio": "na", "STIEP": "no",
        "Costa Azul": "no", "Imbuí": "no", "Itaigara": "no", "Caminho das Árvores": "no", "Jardim Armação": "no",
        "Alphaville I": "no", "Alphaville (Abrantes)": "no", "Doron": "no"}


def em(bairro):
    return f"{PREP.get(bairro, 'em')} {bairro}"


def img_path(iid, n):
    return f"assets/img/imoveis/{iid}/{n}.webp"


def ensure_card(iid, n):
    """Cria uma versão 'card' a partir da foto escolhida."""
    src = os.path.join(ROOT, img_path(iid, n))
    dst = os.path.join(ROOT, f"assets/img/imoveis/{iid}/card.webp")
    if n != 1 and os.path.exists(src):
        subprocess.run(["convert", src, "-resize", "820x>", "-strip", "-quality", "62", dst], check=True)


# ---------------------------------------------------------------- dados
raw = json.load(open(os.path.join(ROOT, "data/imoveis.raw.json")))
IM = []
for r in raw:
    o = dict(r)
    o["bairro"] = fix_bairro(o["bairro"])
    o["titulo"] = title_for(o)
    o["tags"] = tags_for(o)
    o["slug2"] = slugify(f"{o['titulo']} {o['finalidade']} {o['bairro']} {o['cidade']} {o['id']}")
    o["path"] = f"imoveis/{o['slug2']}/"
    if o["id"] in COVER:
        ensure_card(o["id"], COVER[o["id"]])
    IM.append(o)
# Ordem de "relevância": residenciais com anúncio mais completo primeiro
CAT_W = {"casa": 3, "casa-condominio": 3, "apartamento": 2, "studio": 1, "comercial": 0}
IM.sort(key=lambda o: -(CAT_W[o["categoria"]] * 10 + min(o["nImgs"], 30) / 3 + len(o["tags"]) * 2))
BY = {o["id"]: o for o in IM}


def specs_list(o):
    s = []
    if o["quartos"]: s.append(f"{o['quartos']} {'quarto' if o['quartos'] == 1 else 'quartos'}")
    if o["suites"]: s.append(f"{o['suites']} {'suíte' if o['suites'] == 1 else 'suítes'}")
    if o["vagas"]: s.append(f"{o['vagas']} {'vaga' if o['vagas'] == 1 else 'vagas'}")
    if o["area"]: s.append(area_fmt(o["area"]))
    return s


def price_html(o):
    if o["finalidade"] == "locacao":
        return f'{brl(o["preco"])} <small>/mês</small>'
    return brl(o["preco"])


def fin_label(o):
    return "Locação" if o["finalidade"] == "locacao" else "Venda"


ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>'
ARROW_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>'
WA_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4c-1-1.6-1.5-3.4-1.5-5.2 0-5.4 4.4-9.8 9.8-9.8 2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8zm8.4-18.2C18.1 1.4 15.2.2 12 .2 5.5.2.2 5.5.2 12c0 2.1.5 4.1 1.6 5.9L.1 24l6.3-1.6c1.7.9 3.7 1.4 5.6 1.4 6.5 0 11.8-5.3 11.8-11.8 0-3.2-1.2-6.1-3.4-8.4z"/></svg>'
PHONE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 005 5L15 12l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z"/></svg>'
GRID_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>'


def brand_svg(cls="brand-mark"):
    # Monograma "PI" sob o telhado vermelho, redesenhado a partir da marca atual.
    return (f'<svg class="{cls}" viewBox="0 0 40 40" aria-hidden="true">'
            '<path d="M3 17.2 20 4.5l17 12.7h-3.6L20 7.3 6.6 17.2z" fill="#b3322b"/>'
            '<rect class="ink" x="28.4" y="5.2" width="3.4" height="7" fill="#161514"/>'
            '<path class="ink" d="M10.2 19.6h7.4c3.6 0 5.8 2 5.8 5.1s-2.2 5.1-5.8 5.1h-3.6v5.6h-3.8zm3.8 3.2v3.9h3.3c1.5 0 2.3-.7 2.3-2s-.8-1.9-2.3-1.9z" fill="#161514"/>'
            '<rect class="ink" x="25.6" y="19.6" width="3.8" height="15.8" fill="#161514"/>'
            '<rect x="8.6" y="37" width="22.8" height="1.2" fill="#b3322b"/></svg>')


def brand_block(prefix):
    return (f'<a class="brand" href="{prefix}index.html" aria-label="Planeta Imóveis — início">{brand_svg()}'
            '<span class="brand-name"><b>Planeta</b><span>Imóveis · Salvador</span></span></a>')


def wa_link(msg, num=None):
    from urllib.parse import quote
    return f"https://wa.me/{num or EMPRESA['wa1_num']}?text={quote(msg)}"


def card(o, prefix="", img=None, eager=False, reveal=True):
    src = prefix + (img_path(o["id"], img) if img else f"assets/img/imoveis/{o['id']}/card.webp")
    sp = "".join(f"<span>{esc(x)}</span>" for x in specs_list(o))
    tag = f'<span class="pc-tag">{esc(o["tags"][0])}</span>' if o["tags"] else ""
    rv = ' data-reveal="img"' if reveal else ""
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    return f'''<a class="pc" href="{prefix}{o['path']}" data-id="{o['id']}">
  <div class="pc-img"{rv}><img src="{src}" alt="{esc(o['titulo'])} em {esc(o['bairro'])}, {esc(o['cidade'])}" {load} decoding="async">{tag}<span class="pc-view">{ARROW}</span></div>
  <div class="pc-body">
    <span class="pc-loc">{fin_label(o)} · {esc(o['bairro'])}, {esc(o['cidade'])}</span>
    <h3 class="pc-title">{esc(o['titulo'])}</h3>
    <span class="pc-price">{price_html(o)}</span>
    <div class="pc-specs">{sp}</div>
    <span class="pc-code">Cód. {esc(o['code'])}</span>
  </div>
</a>'''


def head(title, desc, canonical, prefix, og_image, extra=""):
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{canonical}">
<meta name="theme-color" content="#f5f2ec">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Planeta Imóveis">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{SITE_URL}{og_image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="geo.region" content="BR-BA">
<meta name="geo.placename" content="Salvador">
<link rel="icon" href="{prefix}assets/img/brand/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{prefix}assets/css/site.css">
{extra}
</head>'''


def header(prefix, current=""):
    p = prefix
    on_light = "" if current == "home" else " on-light"
    def nl(href, label, key):
        cur = ' aria-current="true"' if key == current else ""
        return f'<a class="nl" href="{href}"{cur}>{label}</a>'
    return f'''<a class="skip" href="#conteudo">Pular para o conteúdo</a>
<header class="header{on_light}" id="top">
  <div class="wrap">
    {brand_block(p)}
    <nav class="nav" aria-label="Principal">
      {nl(p + 'index.html?finalidade=venda#imoveis', 'Comprar', 'comprar')}
      {nl(p + 'index.html?finalidade=locacao#imoveis', 'Alugar', 'alugar')}
      {nl(p + 'index.html#bairros', 'Bairros', 'bairros')}
      {nl(p + 'index.html#anunciar', 'Anunciar imóvel', 'anunciar')}
      {nl(p + 'index.html#imobiliaria', 'A Imobiliária', 'sobre')}
      {nl(p + 'index.html#contato', 'Contato', 'contato')}
    </nav>
    <div class="header-cta">
      <a class="tel" href="tel:{EMPRESA['fone_href']}">{EMPRESA['fone']}</a>
      <a class="btn" href="{wa_link('Olá, Planeta Imóveis! Vim pelo site e gostaria de atendimento.')}" target="_blank" rel="noopener" data-wa>{WA_ICON}<span>WhatsApp</span></a>
      <button class="menu-btn" aria-label="Abrir menu" aria-expanded="false" aria-controls="mmenu"><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="mobile-menu" id="mmenu" aria-hidden="true">
  <nav aria-label="Menu móvel">
    <a href="{p}index.html?finalidade=venda#imoveis">Comprar <small>01</small></a>
    <a href="{p}index.html?finalidade=locacao#imoveis">Alugar <small>02</small></a>
    <a href="{p}index.html#bairros">Bairros <small>03</small></a>
    <a href="{p}index.html#anunciar">Anunciar <small>04</small></a>
    <a href="{p}index.html#imobiliaria">A Imobiliária <small>05</small></a>
    <a href="{p}index.html#contato">Contato <small>06</small></a>
  </nav>
  <div class="mm-foot">
    <a href="tel:{EMPRESA['fone_href']}">{EMPRESA['fone']}</a>
    <a href="mailto:{EMPRESA['email']}">{EMPRESA['email']}</a>
    <span>{EMPRESA['endereco']} · {EMPRESA['bairro']}, Salvador</span>
  </div>
</div>'''


def footer(prefix):
    p = prefix
    return f'''<footer class="footer">
  <div class="wrap">
    <div class="footer-top">
      <div>
        {brand_block(p)}
        <p class="big">Seu lugar no mapa de <em>Salvador</em>.</p>
        <a class="btn line-light" href="{wa_link('Olá, Planeta Imóveis! Gostaria de atendimento.')}" target="_blank" rel="noopener" data-wa>{WA_ICON}<span>Falar no WhatsApp</span></a>
      </div>
      <div>
        <h4>Imóveis</h4>
        <ul>
          <li><a href="{p}index.html?finalidade=venda#imoveis">Imóveis à venda</a></li>
          <li><a href="{p}index.html?finalidade=locacao#imoveis">Imóveis para alugar</a></li>
          <li><a href="{p}index.html?tipo=casa-condominio#imoveis">Casas em condomínio</a></li>
          <li><a href="{p}index.html?tipo=studio#imoveis">Studios</a></li>
          <li><a href="{p}index.html?tipo=comercial#imoveis">Salas e lojas</a></li>
        </ul>
      </div>
      <div>
        <h4>Empresa</h4>
        <ul>
          <li><a href="{p}index.html#imobiliaria">A Imobiliária</a></li>
          <li><a href="{p}index.html#servicos">Financiamento</a></li>
          <li><a href="{p}index.html#anunciar">Anunciar meu imóvel</a></li>
          <li><a href="{p}index.html#bairros">Bairros atendidos</a></li>
          <li><a href="{EMPRESA['instagram']}" target="_blank" rel="noopener">Instagram</a></li>
        </ul>
      </div>
      <div>
        <h4>Contato</h4>
        <ul>
          <li><a href="tel:{EMPRESA['fone_href']}">{EMPRESA['fone']}</a></li>
          <li><a href="{wa_link('Olá, Planeta Imóveis!')}" target="_blank" rel="noopener">{EMPRESA['wa1']}</a></li>
          <li><a href="{wa_link('Olá, Planeta Imóveis!', EMPRESA['wa2_num'])}" target="_blank" rel="noopener">{EMPRESA['wa2']}</a></li>
          <li><a href="mailto:{EMPRESA['email']}">{EMPRESA['email']}</a></li>
          <li><span style="color:#a39b8f">{EMPRESA['endereco']}<br>{EMPRESA['bairro']} · Salvador/BA · {EMPRESA['cep']}</span></li>
        </ul>
      </div>
    </div>
    <p class="demo-note">Demonstração de novo site desenvolvida para a Planeta Imóveis. Imóveis, fotos, preços e informações institucionais foram reproduzidos do site atual (planetaimoveis.net) em {DATA_DATE} e estão sujeitos a alteração e confirmação pela imobiliária. Os formulários abrem uma conversa no WhatsApp comercial com a mensagem preenchida.</p>
    <div class="footer-bottom">
      <span>© {date.today().year} Planeta Imóveis · {EMPRESA['creci']}</span>
      <span>Salvador · Bahia</span>
    </div>
  </div>
</footer>
<a class="wa-float" href="{wa_link('Olá, Planeta Imóveis! Vim pelo site e gostaria de atendimento.')}" target="_blank" rel="noopener" data-wa aria-label="Conversar no WhatsApp">{WA_ICON}<span>Fale conosco</span></a>
<nav class="mbar" aria-label="Contato rápido">
  <a href="tel:{EMPRESA['fone_href']}">{PHONE_ICON}Ligar</a>
  <a href="{wa_link('Olá, Planeta Imóveis! Vim pelo site e gostaria de atendimento.')}" target="_blank" rel="noopener" data-wa>{WA_ICON}WhatsApp</a>
</nav>'''


def options_tipo():
    return '''<option value="">Todos os tipos</option>
<option value="apartamento">Apartamento</option>
<option value="studio">Studio</option>
<option value="casa">Casa</option>
<option value="casa-condominio">Casa em condomínio</option>
<option value="comercial">Sala ou loja comercial</option>'''


def options_local():
    regs = "".join(f'<option value="r:{r["key"]}">{esc(r["nome"])}</option>' for r in REGIOES)
    cidades = {}
    for o in IM:
        cidades.setdefault(o["cidade"], set()).add(o["bairro"])
    order = ["Salvador"] + sorted(c for c in cidades if c != "Salvador")
    groups = ""
    for c in order:
        bs = sorted(cidades[c], key=lambda b: slugify(b))
        groups += f'<optgroup label="{esc(c)}">' + "".join(
            f'<option value="b:{esc(b)}">{esc(b)}</option>' for b in bs) + "</optgroup>"
    return f'<option value="">Todas as regiões</option><optgroup label="Regiões">{regs}</optgroup>{groups}'


# ---------------------------------------------------------------- index
def build_index():
    p = ""
    hero_slides, hero_data = "", []
    for i, (iid, n) in enumerate(HERO):
        o = BY[iid]
        load = 'fetchpriority="high"' if i == 0 else 'loading="lazy"'
        hero_slides += f'<div class="hero-slide{" active" if i == 0 else ""}"><img src="{img_path(iid, n)}" alt="{esc(o["titulo"])} em {esc(o["bairro"])}" {load} decoding="async"></div>'
        hero_data.append({"k": f"{fin_label(o)} · {o['bairro']}, {o['cidade']}", "t": o["titulo"],
                          "p": (brl(o["preco"]) + (" / mês" if o["finalidade"] == "locacao" else "")) + " · " + " · ".join(specs_list(o)[:3]),
                          "u": o["path"], "id": iid})
    h0 = hero_data[0]

    curated = "\n".join(card(BY[i], p, img=n) for i, n in CURATED)

    initial = [o for o in IM][:9]
    grid_static = "\n".join(card(o, p, reveal=False) for o in initial)

    reg_items, reg_imgs = "", ""
    for i, r in enumerate(REGIOES):
        iid, n = r["img"]
        reg_items += f'''<li{' class="on"' if i == 0 else ''} data-idx="{i}"><button type="button" data-region="r:{r['key']}">
  <span class="n">{i + 1:02d}</span><span class="rn">{esc(r['nome'])}</span><span class="go">Ver imóveis {ARROW.replace('<svg', '<svg width="14" height="14"')}</span>
  <span class="rd">{esc(r['desc'])}</span></button></li>'''
        reg_imgs += f'<img src="{img_path(iid, n)}" alt="" loading="lazy" decoding="async"{" class=on" if i == 0 else ""} data-cap="Foto de imóvel da carteira · {esc(BY[iid]["bairro"])} · Cód. {esc(BY[iid]["code"])}">'

    total = len(IM)
    n_venda = sum(1 for o in IM if o["finalidade"] == "venda")
    n_loc = total - n_venda

    ld = {
        "@context": "https://schema.org", "@type": "RealEstateAgent", "@id": SITE_URL + "#imobiliaria",
        "name": "Planeta Imóveis", "url": SITE_URL, "logo": SITE_URL + "assets/img/brand/logo.svg",
        "image": SITE_URL + img_path(*HERO[0]), "telephone": "+55 71 3017-6556", "email": EMPRESA["email"],
        "description": "Imobiliária em Salvador/BA desde 2013. Compra, venda e locação de imóveis na Pituba, Costa Azul, Armação, STIEP e Litoral Norte.",
        "address": {"@type": "PostalAddress", "streetAddress": EMPRESA["endereco"], "addressLocality": "Salvador",
                    "addressRegion": "BA", "postalCode": EMPRESA["cep"], "addressCountry": "BR"},
        "areaServed": [{"@type": "City", "name": c} for c in ["Salvador", "Lauro de Freitas", "Camaçari", "Mata de São João"]],
        "openingHoursSpecification": [{"@type": "OpeningHoursSpecification", "opens": "08:00", "closes": "12:00"},
                                      {"@type": "OpeningHoursSpecification", "opens": "13:00", "closes": "20:00"}],
        "sameAs": [EMPRESA["instagram"]], "foundingDate": "2013",
        "identifier": {"@type": "PropertyValue", "name": "CRECI", "value": "PJ 2221"},
    }
    extra = f'<link rel="preload" as="image" href="{img_path(*HERO[0])}" fetchpriority="high">\n<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>'

    doc = head("Planeta Imóveis | Imobiliária em Salvador — Pituba, Costa Azul, Armação e STIEP",
               "Imóveis à venda e para alugar em Salvador e no Litoral Norte da Bahia. Apartamentos, casas, studios e salas comerciais com atendimento personalizado. CRECI PJ 2221.",
               SITE_URL, p, img_path(*HERO[0]), extra)
    doc += f'''
<body class="home">
<div class="intro" aria-hidden="true"><div class="intro-in">
  <svg viewBox="0 0 40 40"><path class="roof" d="M3 17.2 20 4.5l17 12.7"/><path class="mono" d="M10.2 19.6h7.4c3.6 0 5.8 2 5.8 5.1s-2.2 5.1-5.8 5.1h-3.6v5.6h-3.8zm3.8 3.2v3.9h3.3c1.5 0 2.3-.7 2.3-2s-.8-1.9-2.3-1.9zM25.6 19.6h3.8v15.8h-3.8z"/><rect class="base" x="8.6" y="37" width="22.8" height="1.2"/></svg>
  <div class="intro-word"><span>Planeta Imóveis</span></div>
</div></div>
<script>try{{if(sessionStorage.getItem('pi-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('no-intro')}}catch(e){{document.documentElement.classList.add('no-intro')}}</script>
{header(p, "home")}
<main id="conteudo">

<section class="hero" aria-label="Apresentação">
  <div class="hero-copy">
    <div class="wrap-inner">
      <span class="eyebrow fade-up d1">Imobiliária na Pituba · desde 2013</span>
      <h1 class="display"><span class="ln"><span>Seu lugar</span></span><span class="ln"><span>no mapa de</span></span><span class="ln"><span><em>Salvador.</em></span></span></h1>
      <p class="lead fade-up d2">Compra, venda e locação de imóveis na orla de Salvador e no Litoral Norte, com atendimento personalizado do primeiro contato à assinatura do contrato.</p>

      <form class="qsearch fade-up d3" id="qsearch" role="search" aria-label="Busca rápida de imóveis">
        <div class="qs-tabs" role="tablist">
          <button type="button" role="tab" aria-selected="true" data-fin="venda">Comprar</button>
          <button type="button" role="tab" aria-selected="false" data-fin="locacao">Alugar</button>
          <button type="button" class="qs-code" data-mode="code">Buscar por código</button>
        </div>
        <div class="qs-row" data-row="main">
          <div class="field"><label for="qs-local">Onde</label><select id="qs-local" name="local">{options_local()}</select></div>
          <div class="field"><label for="qs-tipo">Tipo</label><select id="qs-tipo" name="tipo">{options_tipo()}</select></div>
          <button class="btn" type="submit">Buscar <span class="arr">{ARROW.replace('<svg', '<svg width="16" height="16"')}</span></button>
        </div>
        <div class="qs-row" data-row="code" hidden>
          <div class="field" style="grid-column: span 2"><label for="qs-cod">Código do imóvel</label><input id="qs-cod" name="codigo" placeholder="Ex.: CASA 1609, AR 1941" autocomplete="off"></div>
          <button class="btn" type="submit">Localizar <span class="arr">{ARROW.replace('<svg', '<svg width="16" height="16"')}</span></button>
        </div>
      </form>
    </div>
  </div>

  <div class="hero-media">
    <div class="hero-progress" aria-hidden="true"><i></i></div>
    {hero_slides}
    <div class="hero-cap" aria-live="polite">
      <div class="cap-txt">
        <div class="cap-k">Em destaque · {esc(h0['k'])}</div>
        <div class="cap-t">{esc(h0['t'])}</div>
        <div class="cap-p">{esc(h0['p'])}</div>
      </div>
      <div class="hero-ctrl">
        <span class="count"><b>01</b> / {len(HERO):02d}</span>
        <button type="button" data-dir="-1" aria-label="Imóvel anterior">{ARROW_L}</button>
        <button type="button" data-dir="1" aria-label="Próximo imóvel">{ARROW}</button>
      </div>
      <a class="cap-link" href="{h0['u']}" data-id="{h0['id']}" aria-label="Ver imóvel em destaque"></a>
    </div>
  </div>
  <script type="application/json" id="hero-data">{json.dumps(hero_data, ensure_ascii=False)}</script>
</section>

<section class="facts" aria-label="A Planeta em números">
  <div class="wrap">
    <div class="fact" data-reveal><b>2013</b><span>Início das atividades no mercado imobiliário de Salvador</span></div>
    <div class="fact" data-reveal><b>PJ 2221</b><span>Imobiliária registrada no CRECI da Bahia</span></div>
    <div class="fact" data-reveal><b>476</b><span>Imóveis à venda nos dez bairros mais procurados do site atual*</span></div>
    <div class="fact" data-reveal><b>8h–20h</b><span>Atendimento diário pelo telefone e WhatsApp, com pausa das 12h às 13h</span></div>
  </div>
</section>

<section class="sec" id="selecao" aria-labelledby="t-selecao">
  <div class="wrap">
    <div class="sec-head">
      <div data-reveal>
        <span class="eyebrow">Seleção da carteira</span>
        <h2 class="h2" id="t-selecao">Escolhidos <em>a dedo</em>,<br>disponíveis hoje.</h2>
      </div>
      <p class="lead" data-reveal>De casas com piscina no Itaigara a apartamentos de frente para o mar em Armação: uma curadoria de imóveis reais que estão na carteira da Planeta neste momento.</p>
    </div>
    <div class="curated">
{curated}
    </div>
  </div>
</section>

<section class="sec catalog" id="imoveis" aria-labelledby="t-imoveis">
  <div class="wrap">
    <div class="sec-head">
      <div data-reveal>
        <span class="eyebrow">Encontre seu imóvel</span>
        <h2 class="h2" id="t-imoveis">{n_venda} para comprar,<br><em>{n_loc} para alugar.</em></h2>
      </div>
      <p class="lead" data-reveal>Filtre por finalidade, região, tipo, valor e número de quartos — ou digite o código que você viu no anúncio.</p>
    </div>
  </div>
  <div class="filters" id="filters">
    <div class="wrap">
      <form class="filters-in" id="ffilters" aria-label="Filtros de imóveis" onsubmit="return false">
        <div class="seg" role="group" aria-label="Finalidade">
          <button type="button" data-fin="venda" aria-pressed="false">Comprar</button>
          <button type="button" data-fin="locacao" aria-pressed="false">Alugar</button>
          <button type="button" data-fin="" aria-pressed="true">Todos</button>
        </div>
        <div class="field"><label for="f-local">Região ou bairro</label><select id="f-local" name="local">{options_local()}</select></div>
        <div class="field"><label for="f-tipo">Tipo</label><select id="f-tipo" name="tipo">{options_tipo()}</select></div>
        <div class="field"><label for="f-preco">Valor</label><select id="f-preco" name="preco"></select></div>
        <div class="field f-hide-md"><label for="f-quartos">Quartos</label><select id="f-quartos" name="quartos"><option value="">Qualquer</option><option value="1">1 ou mais</option><option value="2">2 ou mais</option><option value="3">3 ou mais</option><option value="4">4 ou mais</option></select></div>
        <div class="field f-hide-md"><label for="f-cod">Código</label><input id="f-cod" name="codigo" placeholder="Ex.: CA 1014" autocomplete="off"></div>
        <div class="f-actions"><button type="button" class="f-clear" id="f-clear">Limpar</button></div>
        <button type="button" class="f-toggle" aria-expanded="false" aria-controls="ffilters"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>Filtros</button>
      </form>
    </div>
  </div>
  <div class="wrap">
    <div class="results-bar">
      <p class="count" id="r-count" aria-live="polite">{total} imóveis <em>encontrados</em></p>
      <label class="sort">Ordenar por
        <select id="f-sort"><option value="">Relevância</option><option value="pa">Menor valor</option><option value="pd">Maior valor</option><option value="ad">Maior área</option></select>
      </label>
    </div>
    <div class="grid" id="grid">
{grid_static}
    </div>
    <div class="more"><button class="btn ghost" id="more" type="button">Mostrar mais imóveis</button></div>
  </div>
</section>

<section class="sec" id="bairros" aria-labelledby="t-bairros">
  <div class="wrap">
    <div class="sec-head">
      <div data-reveal>
        <span class="eyebrow">Onde atuamos</span>
        <h2 class="h2" id="t-bairros">Bairros que a gente<br><em>conhece de perto.</em></h2>
      </div>
      <p class="lead" data-reveal>A carteira da Planeta se concentra na orla atlântica de Salvador, entre a Pituba e Armação, e se estende ao Litoral Norte e a Lauro de Freitas.</p>
    </div>
    <div class="regions">
      <ul class="region-list" data-reveal>
{reg_items}
      </ul>
      <figure class="region-visual" data-reveal="img">{reg_imgs}<figcaption></figcaption></figure>
    </div>
  </div>
</section>

<section class="sec dark" id="imobiliaria" aria-labelledby="t-sobre">
  <div class="wrap">
    <div class="about">
      <div data-reveal>
        <span class="eyebrow">A Imobiliária</span>
        <h2 class="h2" id="t-sobre">Ética, transparência<br>e <em>atendimento</em><br>de corretor.</h2>
      </div>
      <div class="about-copy" data-reveal>
        <p>A Planeta Imóveis começou em 2013, quando seus corretores decidiram construir uma história sólida, confiável e duradoura no mercado imobiliário de Salvador.</p>
        <p>Desde então, o trabalho segue os mesmos princípios: ética profissional e transparência em cada negociação, e um atendimento personalizado que dá segurança a quem compra, vende ou aluga.</p>
        <p>Do escritório na Pituba, a equipe acompanha imóveis residenciais e comerciais em toda a orla e na Região Metropolitana — para morar, investir ou instalar o seu negócio.</p>
        <div class="sig">
          <div><b>Endereço</b><span>{EMPRESA['endereco']}<br>Pituba, Salvador</span></div>
          <div><b>Registro</b><span>{EMPRESA['creci']}</span></div>
          <div><b>Horário</b><span>{EMPRESA['horario']}</span></div>
        </div>
      </div>
    </div>

    <div class="steps">
      <div class="step" data-reveal><span class="sn">01</span><h3>Conversa</h3><p>Entendemos o momento da sua família ou do seu negócio: região, orçamento, prazo e o que não pode faltar.</p></div>
      <div class="step" data-reveal><span class="sn">02</span><h3>Seleção</h3><p>Separamos só os imóveis que fazem sentido para você, com fotos, valores e custos mensais claros.</p></div>
      <div class="step" data-reveal><span class="sn">03</span><h3>Visitas</h3><p>Agendamos as visitas nos horários que funcionam para você e acompanhamos cada uma delas.</p></div>
      <div class="step" data-reveal><span class="sn">04</span><h3>Negociação</h3><p>Conduzimos proposta, documentação e, quando necessário, o financiamento até a assinatura.</p></div>
    </div>

    <div class="services" id="servicos">
      <div class="service" data-reveal><b>Compra e venda</b><p>Apartamentos, casas, studios e terrenos em Salvador e no Litoral Norte.</p><a class="link" href="{wa_link('Olá! Estou procurando um imóvel para comprar e gostaria de ajuda.')}" target="_blank" rel="noopener" data-wa>Quero comprar <span class="arr">→</span></a></div>
      <div class="service" data-reveal><b>Locação</b><p>Imóveis residenciais e comerciais para alugar, com contrato e vistoria conduzidos pela imobiliária.</p><a class="link" href="{wa_link('Olá! Estou procurando um imóvel para alugar e gostaria de ajuda.')}" target="_blank" rel="noopener" data-wa>Quero alugar <span class="arr">→</span></a></div>
      <div class="service" data-reveal><b>Financiamento</b><p>Orientação sobre simulação, documentos e etapas do crédito imobiliário.</p><a class="link" href="{wa_link('Olá! Gostaria de orientação sobre financiamento imobiliário.')}" target="_blank" rel="noopener" data-wa>Simular <span class="arr">→</span></a></div>
      <div class="service" data-reveal><b>Correspondente bancário</b><p>Apoio na relação com o banco durante a análise e aprovação do crédito.</p><a class="link" href="{wa_link('Olá! Gostaria de saber mais sobre o serviço de correspondente bancário.')}" target="_blank" rel="noopener" data-wa>Saber mais <span class="arr">→</span></a></div>
    </div>
  </div>
</section>

<section class="owners" id="anunciar" aria-labelledby="t-anunciar">
  <div class="owners-media" data-parallax>
    <img src="{img_path('4367129', 4)}" alt="Área externa de casa em condomínio no Alphaville, Litoral Norte" loading="lazy" decoding="async">
    <div class="stamp"><b>Seu imóvel, bem apresentado.</b><span>Divulgação com fotos, descrição completa e atendimento direto aos interessados.</span></div>
  </div>
  <div class="owners-form">
    <span class="eyebrow" data-reveal>Para proprietários</span>
    <h2 class="h2" id="t-anunciar" data-reveal>Quer vender ou <em>alugar</em> seu imóvel?</h2>
    <p class="lead" data-reveal>Conte o básico sobre o imóvel. Um corretor da Planeta retorna para combinar a avaliação e os próximos passos.</p>
    <form class="form" data-wa-form="anunciar" novalidate data-reveal>
      <div class="fx"><input id="a-nome" name="Nome" placeholder=" " required autocomplete="name"><label for="a-nome">Seu nome</label><span class="msg">Obrigatório</span></div>
      <div class="fx"><input id="a-tel" name="Telefone" placeholder=" " required inputmode="tel" autocomplete="tel" data-mask="tel"><label for="a-tel">Telefone / WhatsApp</label><span class="msg">Informe um telefone</span></div>
      <div class="fx"><select id="a-fin" name="Finalidade" required><option value="Venda">Vender</option><option value="Locação">Alugar</option><option value="Venda ou locação">Ainda não sei</option></select><label for="a-fin">Quero</label></div>
      <div class="fx"><select id="a-tipo" name="Tipo de imóvel"><option>Apartamento</option><option>Casa</option><option>Casa em condomínio</option><option>Studio</option><option>Sala comercial</option><option>Loja</option><option>Terreno</option></select><label for="a-tipo">Tipo</label></div>
      <div class="fx full"><input id="a-bairro" name="Bairro" placeholder=" " required><label for="a-bairro">Bairro e cidade</label><span class="msg">Obrigatório</span></div>
      <div class="fx full"><textarea id="a-msg" name="Detalhes" placeholder=" " rows="3"></textarea><label for="a-msg">Detalhes (quartos, área, valor pretendido…)</label></div>
      <div class="form-foot">
        <button class="btn" type="submit">{WA_ICON}<span>Enviar pelo WhatsApp</span></button>
        <span class="small">Abriremos o WhatsApp da Planeta com sua mensagem pronta para enviar.</span>
      </div>
      <p class="form-ok" role="status"></p>
    </form>
  </div>
</section>

<section class="sec" id="contato" aria-labelledby="t-contato">
  <div class="wrap contact">
    <div>
      <span class="eyebrow" data-reveal>Contato</span>
      <h2 class="h2" id="t-contato" data-reveal>Vamos encontrar<br>o seu <em>próximo endereço.</em></h2>
      <div class="contact-info" data-reveal>
        <div class="ci"><b>Telefone</b><div><a href="tel:{EMPRESA['fone_href']}">{EMPRESA['fone']}</a></div></div>
        <div class="ci"><b>WhatsApp</b><div><a href="{wa_link('Olá, Planeta Imóveis!')}" target="_blank" rel="noopener">{EMPRESA['wa1']}</a><a href="{wa_link('Olá, Planeta Imóveis!', EMPRESA['wa2_num'])}" target="_blank" rel="noopener">{EMPRESA['wa2']}</a></div></div>
        <div class="ci"><b>E-mail</b><div><a href="mailto:{EMPRESA['email']}">{EMPRESA['email']}</a></div></div>
        <div class="ci"><b>Escritório</b><div><span>{EMPRESA['endereco']}</span><span>Pituba · Salvador/BA · CEP {EMPRESA['cep']}</span></div></div>
        <div class="ci"><b>Horário</b><div><span>{EMPRESA['horario']}</span></div></div>
        <div class="ci"><b>Instagram</b><div><a href="{EMPRESA['instagram']}" target="_blank" rel="noopener">@planeta_imoveis</a></div></div>
      </div>
      <div class="map" data-reveal>
        <div class="map-load"><span class="small">Mapa do escritório na Pituba</span><button class="link" type="button" data-map="Av. Manoel Dias da Silva, 2364, Pituba, Salvador - BA, 41830-001">Carregar mapa</button></div>
      </div>
    </div>
    <div class="contact-form" data-reveal>
      <h3 class="h3">Fale com um corretor</h3>
      <p>Escolha o assunto e deixe seu contato. Respondemos pelo WhatsApp no horário de atendimento.</p>
      <form class="form" data-wa-form="contato" novalidate>
        <div class="full">
          <span class="small">Assunto</span>
          <div class="chips" role="group" aria-label="Assunto">
            <button type="button" class="chip" aria-pressed="true" data-val="Quero comprar um imóvel">Comprar</button>
            <button type="button" class="chip" aria-pressed="false" data-val="Quero alugar um imóvel">Alugar</button>
            <button type="button" class="chip" aria-pressed="false" data-val="Quero anunciar meu imóvel">Anunciar</button>
            <button type="button" class="chip" aria-pressed="false" data-val="Quero agendar uma visita">Agendar visita</button>
            <button type="button" class="chip" aria-pressed="false" data-val="Tenho dúvidas sobre financiamento">Financiamento</button>
          </div>
          <input type="hidden" name="Assunto" value="Quero comprar um imóvel">
        </div>
        <div class="fx full"><input id="c-nome" name="Nome" placeholder=" " required autocomplete="name"><label for="c-nome">Seu nome</label><span class="msg">Obrigatório</span></div>
        <div class="fx full"><input id="c-tel" name="Telefone" placeholder=" " required inputmode="tel" autocomplete="tel" data-mask="tel"><label for="c-tel">Telefone / WhatsApp</label><span class="msg">Informe um telefone</span></div>
        <div class="fx full"><input id="c-reg" name="Região de interesse" placeholder=" "><label for="c-reg">Região de interesse (opcional)</label></div>
        <div class="fx full"><textarea id="c-msg" name="Mensagem" placeholder=" " rows="3"></textarea><label for="c-msg">Mensagem (opcional)</label></div>
        <div class="form-foot">
          <button class="btn full" type="submit">{WA_ICON}<span>Enviar pelo WhatsApp</span></button>
          <a class="small" href="mailto:{EMPRESA['email']}" data-mailto>Prefere e-mail? Escreva para {EMPRESA['email']}</a>
        </div>
        <p class="form-ok" role="status"></p>
      </form>
    </div>
  </div>
  <div class="wrap"><p class="small" style="margin-top:56px">* Contagem do site atual da Planeta Imóveis em {DATA_DATE}: Armação (137), Costa Azul (129), STIEP (112), Pituba (34), Buraquinho (16), Imbuí (13), Caminho das Árvores (12), Patamares (10), Canela (8) e Boa União/Abrantes (5). Esta demonstração exibe os {total} imóveis em destaque na página inicial do site atual.</p></div>
</section>

</main>
{footer(p)}
<script src="assets/js/imoveis-data.js" defer></script>
<script src="assets/js/site.js" defer></script>
</body>
</html>'''
    open(os.path.join(ROOT, "index.html"), "w").write(doc)


# ---------------------------------------------------------------- página do imóvel
def build_property(o):
    p = "../../"
    imgs_all = o["imgs"]
    n = len(imgs_all)
    imgs_abs = [(p + x if not x.startswith("http") else x) for x in imgs_all]
    first = COVER.get(o["id"], 1) - 1
    order = [first] + [i for i in range(n) if i != first]
    show = order[:5]
    gcls = "gallery" + (" g1" if n == 1 else " g3" if n < 5 else "")
    if n < 5 and n > 1:
        show = order[:3]
    gal = ""
    for k, i in enumerate(show):
        vt = ""
        load = 'fetchpriority="high"' if k == 0 else 'loading="lazy"'
        all_btn = f'<span class="all">{GRID_ICON}Ver as {n} fotos</span>' if k == len(show) - 1 and n > 1 else ""
        gal += f'<button type="button" data-lb="{i}" aria-label="Abrir foto {i + 1} de {n}"><img src="{imgs_abs[i]}" alt="{esc(o["titulo"])} — foto {i + 1}" {load} decoding="async"{vt}>{all_btn}</button>'

    loc = f"{o['bairro']}, {o['cidade']}"
    fin = fin_label(o)
    h1 = f"{o['titulo']} {'à venda' if o['finalidade'] == 'venda' else 'para alugar'} {em(o['bairro'])}"
    sub = ""
    for l in o["descricao"]:
        cand = sentence(l) if is_caps(l) else l
        if 40 < len(cand) < 220 and not cand.endswith(":"):
            sub = cand
            break

    specs = []
    if o["area"]: specs.append((area_fmt(o["area"]).replace(" m²", ""), "m² de área"))
    if o["quartos"]: specs.append((o["quartos"], "Quartos" if o["quartos"] > 1 else "Quarto"))
    if o["suites"]: specs.append((o["suites"], "Suítes" if o["suites"] > 1 else "Suíte"))
    if o["banheiros"]: specs.append((o["banheiros"], "Banheiros" if o["banheiros"] > 1 else "Banheiro"))
    if o["vagas"]: specs.append((o["vagas"], "Vagas" if o["vagas"] > 1 else "Vaga"))
    specs_html = "".join(f'<div class="spec"><b>{esc(v)}</b><span>{esc(k)}</span></div>' for v, k in specs)

    feats = list(dict.fromkeys(o["caracteristicas"] + o.get("lazer", [])))
    feats = [f for f in feats if f.lower() not in ("vídeo",)]
    comodos = [c for c in o["comodos"] if not re.match(r"^\d", c)]
    feat_html = ""
    if feats:
        feat_html += '<div class="pp-sec"><h2>Características e condomínio</h2><ul class="feat">' + "".join(f"<li>{esc(f)}</li>" for f in feats) + "</ul></div>"
    if comodos:
        feat_html += '<div class="pp-sec"><h2>Ambientes</h2><ul class="feat">' + "".join(f"<li>{esc(f)}</li>" for f in comodos) + "</ul></div>"
    if o["proximidades"]:
        feat_html += '<div class="pp-sec"><h2>Nas proximidades</h2><ul class="feat">' + "".join(f"<li>{esc(f)}</li>" for f in o["proximidades"]) + "</ul></div>"

    costs = [("Valor", brl(o["preco"]) + (" / mês" if o["finalidade"] == "locacao" else ""))]
    if o["condominio"]: costs.append(("Condomínio", brl(o["condominio"]) + " / mês"))
    if o["iptu"]: costs.append(("IPTU", brl(o["iptu"]).replace("R$ ", "R$ ")))
    if o["areaTotal"] and o["areaTotal"] != o["area"]: costs.append(("Área total", area_fmt(o["areaTotal"])))
    costs.append(("Código", o["code"]))
    costs_html = "".join(f"<div><span>{esc(k)}</span><b>{esc(v)}</b></div>" for k, v in costs)

    mapa_q = o.get("mapa") or f"{o['bairro']}, {o['cidade']} - BA"
    mapa_q = mapa_q.replace("-", " ").replace(",S/N", "")
    dh = desc_html(o["descricao"])
    long_desc = len(dh) > 1600

    render_note = ('<p class="pp-note">As imagens deste anúncio são perspectivas ilustrativas divulgadas pela incorporadora do empreendimento.</p>'
                   if o["id"] in RENDER else "")

    msg_info = f"Olá! Vi no site o imóvel {o['code']} — {o['titulo']} {em(o['bairro'])} ({brl(o['preco'])}{' /mês' if o['finalidade'] == 'locacao' else ''}). Gostaria de mais informações."
    msg_visita = f"Olá! Gostaria de agendar uma visita ao imóvel {o['code']} — {o['titulo']} {em(o['bairro'])}."

    related = [x for x in IM if x["id"] != o["id"] and x["finalidade"] == o["finalidade"] and (x["bairro"] == o["bairro"] or x["categoria"] == o["categoria"])]
    related.sort(key=lambda x: (x["bairro"] != o["bairro"], abs((x["preco"] or 0) - (o["preco"] or 0))))
    rel_html = "\n".join(card(x, p) for x in related[:3])

    title = f"{h1}, {o['cidade']} — {brl(o['preco'])} | Planeta Imóveis"
    meta_desc = f"{o['titulo']} {'à venda' if o['finalidade'] == 'venda' else 'para alugar'} em {loc}/BA: " + ", ".join(specs_list(o)) + f". {brl(o['preco'])}{' por mês' if o['finalidade'] == 'locacao' else ''}. Código {o['code']}. Fale com a Planeta Imóveis."
    canonical = SITE_URL + o["path"]
    abs_imgs = [(SITE_URL + x if not x.startswith("http") else x) for x in imgs_all[:6]]
    ld = [{
        "@context": "https://schema.org", "@type": "RealEstateListing", "name": h1, "url": canonical,
        "description": meta_desc, "image": abs_imgs,
        "offers": {"@type": "Offer", "price": o["preco"], "priceCurrency": "BRL",
                   "businessFunction": "http://purl.org/goodrelations/v1#" + ("Sell" if o["finalidade"] == "venda" else "LeaseOut"),
                   "availability": "https://schema.org/InStock",
                   "seller": {"@id": SITE_URL + "#imobiliaria"}},
        "about": {"@type": "Accommodation", "numberOfRooms": o["quartos"] or None, "numberOfBathroomsTotal": o["banheiros"] or None,
                  "floorSize": {"@type": "QuantitativeValue", "value": o["area"], "unitCode": "MTK"} if o["area"] else None,
                  "address": {"@type": "PostalAddress", "addressLocality": o["cidade"], "addressRegion": "BA", "streetAddress": o["bairro"]}},
    }, {
        "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Início", "item": SITE_URL},
            {"@type": "ListItem", "position": 2, "name": "Imóveis para " + ("comprar" if o["finalidade"] == "venda" else "alugar"), "item": SITE_URL + "?finalidade=" + o["finalidade"] + "#imoveis"},
            {"@type": "ListItem", "position": 3, "name": o["bairro"], "item": SITE_URL + "?local=b:" + o["bairro"] + "#imoveis"},
            {"@type": "ListItem", "position": 4, "name": o["code"], "item": canonical}]
    }]
    extra = f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>'
    gal_json = json.dumps(imgs_abs, ensure_ascii=False)

    doc = head(title, meta_desc, canonical, p, imgs_all[COVER.get(o['id'], 1) - 1] if not imgs_all[0].startswith("http") else imgs_all[0], extra)
    doc += f'''
<body class="property">
<div class="arrive" hidden aria-hidden="true"><img alt=""></div>
<script>(function(){{try{{var a=JSON.parse(sessionStorage.getItem('pi-arrive')||'null');sessionStorage.removeItem('pi-arrive');var h=document.documentElement;if(a&&a.id==='{o['id']}'){{var el=document.querySelector('.arrive');el.hidden=false;el.querySelector('img').src=a.src;el.dataset.idx=a.idx;h.classList.add('arriving');}}else if(!matchMedia('(prefers-reduced-motion: reduce)').matches){{h.classList.add('gal-anim');}}}}catch(e){{}}}})();</script>
{header(p, "comprar" if o["finalidade"] == "venda" else "alugar")}
<main id="conteudo" class="pp">
  <div class="wrap">
    <nav class="crumbs" aria-label="Você está em">
      <a href="{p}index.html">Início</a><span aria-hidden="true">/</span>
      <a href="{p}index.html?finalidade={o['finalidade']}#imoveis">{'Comprar' if o['finalidade'] == 'venda' else 'Alugar'}</a><span aria-hidden="true">/</span>
      <a href="{p}index.html?local=b:{esc(o['bairro'])}#imoveis">{esc(o['bairro'])}</a><span aria-hidden="true">/</span>
      <span>Cód. {esc(o['code'])}</span>
    </nav>
    <div class="pp-head">
      <div>
        <span class="eyebrow">{fin} · {esc(o['tipo'])} · Cód. {esc(o['code'])}</span>
        <h1 class="h2">{esc(o['titulo'])} <em>{esc(em(o['bairro']))}</em></h1>
        <p class="sub">{esc(sub) if sub else esc(loc)}</p>
      </div>
      <div class="pp-price"><span>{'Valor de venda' if o['finalidade'] == 'venda' else 'Aluguel mensal'}</span><b>{brl(o['preco'])}</b></div>
    </div>
    <div class="{gcls}">{gal}</div>
    {render_note}

    <div class="pp-body">
      <article>
        <div class="specs">{specs_html}</div>
        <div class="pp-sec desc">
          <h2>Sobre o imóvel</h2>
          <div class="more-desc{' fade' if long_desc else ' open'}" id="desc">{dh}</div>
          {'<button class="link" type="button" id="desc-more" style="margin-top:18px">Ler descrição completa <span class="arr">↓</span></button>' if long_desc else ''}
        </div>
        {feat_html}
        <div class="pp-sec"><h2>Valores</h2><div class="costs">{costs_html}</div></div>
        <div class="pp-sec">
          <h2>Localização · {esc(loc)}</h2>
          <div class="pp-map"><div class="map-load" style="position:absolute;inset:0;display:grid;place-items:center;gap:10px;text-align:center"><span class="small">Localização aproximada — o número do imóvel é informado no atendimento</span><button class="link" type="button" data-map="{esc(mapa_q)}">Carregar mapa</button></div></div>
          <p class="pp-note">Por segurança e em conformidade com a LGPD, não divulgamos andar, torre, lote ou número do imóvel. Valores e disponibilidade conforme o anúncio em {DATA_DATE}; podem sofrer alteração sem aviso prévio, por determinação dos proprietários ou variações do mercado.</p>
        </div>
      </article>

      <aside class="aside" aria-label="Contato sobre este imóvel">
        <div class="aside-card">
          <span class="ac-k">{fin} · Cód. {esc(o['code'])}</span>
          <div class="ac-p">{brl(o['preco'])}</div>
          <div class="ac-s">{'por mês · ' if o['finalidade'] == 'locacao' else ''}{esc(' · '.join(specs_list(o)))}</div>
          <a class="btn full" href="{wa_link(msg_info)}" target="_blank" rel="noopener" data-wa>{WA_ICON}<span>Quero saber mais</span></a>
          <a class="btn ghost full" href="tel:{EMPRESA['fone_href']}">{PHONE_ICON}<span>{EMPRESA['fone']}</span></a>
          <hr>
          <h2 class="h3">Agendar uma visita</h2>
          <form class="form" data-wa-form="visita" data-context="{esc(f"Imóvel {o['code']} — {o['titulo']} {em(o['bairro'])} ({brl(o['preco'])})")}" novalidate>
            <div class="fx"><input id="v-nome" name="Nome" placeholder=" " required autocomplete="name"><label for="v-nome">Seu nome</label><span class="msg">Obrigatório</span></div>
            <div class="fx"><input id="v-tel" name="Telefone" placeholder=" " required inputmode="tel" autocomplete="tel" data-mask="tel"><label for="v-tel">Telefone / WhatsApp</label><span class="msg">Informe um telefone</span></div>
            <div class="fx"><select id="v-per" name="Melhor período"><option>Manhã</option><option>Tarde</option><option>Noite (até 20h)</option><option>Sábado</option></select><label for="v-per">Melhor período</label></div>
            <div class="form-foot"><button class="btn full" type="submit"><span>Solicitar visita</span><span class="arr">{ARROW.replace('<svg', '<svg width="16" height="16"')}</span></button></div>
            <p class="form-ok" role="status"></p>
          </form>
          <div class="agent">{brand_svg()}<div><b>Planeta Imóveis</b>{EMPRESA['creci']} · Pituba, Salvador</div></div>
        </div>
      </aside>
    </div>
  </div>

  {f"""<section class="sec related" aria-labelledby="t-rel">
    <div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">Continue explorando</span><h2 class="h2" id="t-rel">Imóveis <em>parecidos</em></h2></div>
      <a class="link" style="justify-self:end" href="{p}index.html?finalidade={o['finalidade']}#imoveis">Ver todos <span class="arr">→</span></a></div>
      <div class="grid">{rel_html}</div>
    </div>
  </section>""" if rel_html else ""}
</main>
{footer(p)}
<div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Galeria de fotos" aria-hidden="true">
  <div class="lb-top"><span class="lb-count"></span><button type="button" class="lb-close" aria-label="Fechar galeria"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
  <div class="lb-stage"><img alt=""><button type="button" class="lb-nav prev" aria-label="Foto anterior">{ARROW_L}</button><button type="button" class="lb-nav next" aria-label="Próxima foto">{ARROW}</button></div>
  <div class="lb-thumbs"></div>
</div>
<script type="application/json" id="gallery-data">{gal_json}</script>
<script src="{p}assets/js/imoveis-data.js" defer></script>
<script src="{p}assets/js/site.js" defer></script>
</body>
</html>'''
    d = os.path.join(ROOT, o["path"])
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w").write(doc)


# ---------------------------------------------------------------- dados JS, sitemap
def local_count(o):
    return sum(1 for x in o["imgs"] if not x.startswith("http"))


def interiors(o):
    L = local_count(o)
    cv = COVER.get(o["id"], 1) - 1
    pref = [i for i in INTERIOR.get(o["id"], []) if i < L]
    rest = [i for i in range(L) if i != cv and i not in pref]
    return pref + rest[:2]


def build_data_js():
    rows = []
    for o in IM:
        rows.append({
            "id": o["id"], "u": o["path"], "img": f"assets/img/imoveis/{o['id']}/card.webp",
            "t": o["titulo"], "fin": o["finalidade"], "cat": o["categoria"], "tipo": o["tipo"],
            "b": o["bairro"], "c": o["cidade"], "p": o["preco"], "q": o["quartos"], "s": o["suites"],
            "v": o["vagas"], "a": o["area"], "code": o["code"], "tags": o["tags"],
            "L": local_count(o), "cv": COVER.get(o["id"], 1) - 1, "ints": interiors(o),
        })
    regs = {r["key"]: {"bairros": r.get("bairros"), "cidadesExceto": r.get("cidades_exceto")} for r in REGIOES}
    js = ("/* Gerado por tools/generate.py — não editar manualmente */\n"
          f"window.PI_DATA={json.dumps(rows, ensure_ascii=False, separators=(',', ':'))};\n"
          f"window.PI_REGIOES={json.dumps(regs, ensure_ascii=False, separators=(',', ':'))};\n"
          f"window.PI_WA='{EMPRESA['wa1_num']}';\n")
    open(os.path.join(ROOT, "assets/js/imoveis-data.js"), "w").write(js)


def build_sitemap():
    urls = [SITE_URL] + [SITE_URL + o["path"] for o in IM]
    today = date.today().isoformat()
    xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    xml += "".join(f"  <url><loc>{u}</loc><lastmod>{today}</lastmod></url>\n" for u in urls) + "</urlset>\n"
    open(os.path.join(ROOT, "sitemap.xml"), "w").write(xml)
    open(os.path.join(ROOT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\nSitemap: {SITE_URL}sitemap.xml\n")


def build_brand():
    d = os.path.join(ROOT, "assets/img/brand")
    os.makedirs(d, exist_ok=True)
    svg = brand_svg("").replace(' class=""', "").replace('aria-hidden="true"', 'xmlns="http://www.w3.org/2000/svg"')
    open(os.path.join(d, "favicon.svg"), "w").write(svg)
    logo = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 40">' + svg[svg.index(">") + 1:svg.rindex("</svg>")] +
            '<text x="50" y="22" font-family="Manrope, Arial, sans-serif" font-weight="700" font-size="15" letter-spacing="3" fill="#161514">PLANETA</text>'
            '<text x="50" y="35" font-family="Manrope, Arial, sans-serif" font-size="9" letter-spacing="2" fill="#776f65">IMÓVEIS · SALVADOR</text></svg>')
    open(os.path.join(d, "logo.svg"), "w").write(logo)


if __name__ == "__main__":
    build_brand()
    build_data_js()
    build_index()
    for o in IM:
        build_property(o)
    build_sitemap()
    print(f"OK: {len(IM)} imóveis, index.html, sitemap.xml")
