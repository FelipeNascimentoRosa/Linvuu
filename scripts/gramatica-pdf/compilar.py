#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Compilador Linvuu Gramática — transforma os PDFs dos livros (A1–A2)
em JSON estruturado, pronto para virar páginas públicas de gramática.

Fonte: livros-pdf/<lang>.pdf (repositório Linvuu-Livros-em-PDF)
Saída: content/<lang>/<nn>-<slug>.json + content/index.json

Camadas:
  PÚBLICA (SEO/AEO): cena, armadilha, descubra, em30, porDentro,
                      frases de ouro, erro típico, resumo
  PRÁTICA (paga):    treino, chave comentada, glossário, retorno

Uso:  python3 tools/compilar.py [lang ...]   (sem args = todos)
"""

import json
import re
import sys
import unicodedata
from pathlib import Path

import pdfplumber

BASE = Path(__file__).resolve().parent.parent
PDFS = BASE / "livros-pdf"
OUT = BASE / "content"

LANGS = {
    "en":    {"nome": "Inglês",   "padrao": "capitulo"},
    "es":    {"nome": "Espanhol", "padrao": "capitulo"},
    "fr":    {"nome": "Francês",  "padrao": "capitulo"},
    "it":    {"nome": "Italiano", "padrao": "capitulo"},
    "de":    {"nome": "Alemão",   "padrao": "capitulo"},
    "ru":    {"nome": "Russo",    "padrao": "aula"},
    "br-en": {"nome": "Português do Brasil", "padrao": "lesson"},
}

STOPWORDS_PT = set("""
a o as os de do da dos das e em no na nos nas um uma uns umas para por com sem
que se ao aos à às pelo pela pelos pelas como quando onde qual quais é são foi
era será já não mais menos muito pouco também então ainda assim até desde
entre sobre após antes seu sua seus suas meu minha nosso nossa
the and what comes next you will live pocket summary
""".split())

LEVEL_RE = re.compile(r"\((A1\s*[–-]\s*A2|A1|A2|B1)\)")

def nivel_limpo(m) -> str:
    return re.sub(r"\s+", "", m.group(1)).replace("-", "–")

BOX_LABELS = {
    "CENA", "EM 30 SEGUNDOS", "TREINO", "ATENÇÃO", "RESUMO", "GABARITO",
    "CHAVE COMENTADA", "ERROS TÍPICOS", "COMPARANDO", "VOCABULÁRIO",
    "PORTUGUÊS NATURAL", "PRACTICAL GRAMMAR", "LINVUU", "ERRADO", "CERTO",
    "POR QUÊ", "PORQUE", "AFIRMATIVA", "NEGATIVA", "PERGUNTA", "DEGRAUS",
    "LETRA", "NOME", "SOA", "COMO", "PARTE", "SERVE", "QUANDO", "FAZER",
}

LANG_HEADERS = {
    "INGLÊS", "ESPANHOL", "FRANCÊS", "ITALIANO", "ALEMÃO", "RUSSO",
    "PORTUGUÊS", "ENGLISH", "RUSSO (SOM)", "PORTUGUÊS BRASILEIRO",
}

WARNINGS = []


def warn(lang, unit, msg):
    WARNINGS.append(f"[{lang}/{unit}] {msg}")


# ------------------------------------------------------------------ utilidades

def norm(s: str) -> str:
    if not s:
        return ""
    s = s.replace(SENT, " ")
    s = unicodedata.normalize("NFC", s)
    return re.sub(r"\s+", " ", s).strip()


def slugify(words: list) -> str:
    out = []
    for w in words:
        w = unicodedata.normalize("NFD", w.lower())
        w = "".join(c for c in w if unicodedata.category(c) != "Mn")
        w = re.sub(r"[^a-z0-9]+", "-", w).strip("-")
        if w and w not in STOPWORDS_PT and len(w) > 1:
            out.append(w)
    return "-".join(out[:4]) or "topico"


def make_slug(num: int, title: str) -> str:
    clean = re.sub(r"\s+", " ", title)
    clean = LEVEL_RE.sub("", clean).strip()
    essence = clean.split(":")[-1] if ":" in clean else clean
    words = essence.split()
    key = []
    for i, w in enumerate(words):
        bare = w.strip("“”\"'’‘()…,;:.?!—–")
        if not bare:
            continue
        letters = [c for c in bare if c.isalpha()]
        if not letters:
            continue
        caps = sum(1 for c in letters if c.isupper())
        starts = i == 0 and caps > 0
        if (caps >= 2 and len(letters) >= 2 and not starts) or (caps == len(letters) and len(letters) >= 2 and not starts and len(letters) <= 12):
            key.append(bare)
    if not key or len(slugify(key)) < 6:
        # inclui palavras com inicial maiúscula (termos da língua-alvo) e fallback
        extra = [w for i, w in enumerate(words)
                 if i > 0 and w[:1].isupper() and w.lower() not in STOPWORDS_PT]
        key = (key + extra)[:4] if extra else key
    if not key or len(slugify(key)) < 6:
        key = [w for w in words if w.lower() not in STOPWORDS_PT][:4]
    s = slugify(key)
    return f"{num:02d}-{s}"


def strip_footer(text: str) -> str:
    return re.sub(r"(?m)^LINVUU · [^\n]*?\d+\s*$\n?", "", text)


def dehyphenate(text: str) -> str:
    return re.sub(r"(\w)-\n(\w)", r"\1\2", text)


def is_box_label(line: str) -> bool:
    t = line.strip().strip("·—–")
    if not t or len(t) > 60:
        return False
    if t in BOX_LABELS or t in LANG_HEADERS:
        return True
    letters = [c for c in t if c.isalpha()]
    if letters and sum(1 for c in letters if c.isupper()) == len(letters) and len(letters) <= 40:
        return True
    return False


SPEAKER_RE = re.compile(
    r"^([A-ZÀ-Ü][\wÀ-ü'’-]{0,15}(?:\s[A-ZÀ-Ü][\wÀ-ü'’-]{0,15})?):\s*(.+)$"
)
LIST_RE = re.compile(r"^(\d{1,2})\.\s+")
SUBLIST_RE = re.compile(r"^[a-e]\)\s+")


def paragraphs(text: str) -> list:
    text = strip_footer(text)
    text = dehyphenate(text)
    lines = [l.rstrip() for l in text.split("\n")]
    paras, cur = [], ""

    def flush():
        nonlocal cur
        if cur.strip():
            paras.append(norm(cur))
        cur = ""

    for ln in lines:
        t = ln.strip()
        if not t:
            flush()
            continue
        if is_box_label(t):
            flush()
            continue
        if SPEAKER_RE.match(t) or LIST_RE.match(t) or SUBLIST_RE.match(t):
            flush()
            cur = t
            flush()
            continue
        if not cur:
            cur = t
        else:
            prev_end = cur[-1] if cur else ""
            if t[0].islower() or t[0] in ",;)”\"’…%" or prev_end not in ".!?…:”\"’":
                cur += " " + t
            else:
                flush()
                cur = t
    flush()
    return [p for p in paras if p]


def dialogue_lines(text: str) -> list:
    text = strip_footer(text)
    text = dehyphenate(text)
    out, cur_speaker, cur_fala = [], None, ""
    for ln in text.split("\n"):
        t = ln.strip()
        if not t or is_box_label(t):
            continue
        m = SPEAKER_RE.match(t)
        if m and m.group(1) and m.group(2):
            if cur_speaker is not None:
                out.append({"quem": norm(cur_speaker), "fala": norm(cur_fala)})
            cur_speaker, cur_fala = m.group(1).strip(), m.group(2).strip()
        elif cur_speaker is not None:
            cur_fala += " " + t
    if cur_speaker is not None:
        out.append({"quem": norm(cur_speaker), "fala": norm(cur_fala)})
    return out


# ------------------------------------------------------------------ extração PDF

SENT = "\u2400"  # separador de página (invisível na prosa)


def extract_book(pdf_path: Path):
    pages_text, pages_tables = [], []
    with pdfplumber.open(str(pdf_path)) as pdf:
        for page in pdf.pages:
            try:
                txt = page.extract_text() or ""
            except Exception:
                txt = ""
            pages_text.append(strip_footer(txt))
            tabs = []
            try:
                for t in page.extract_tables():
                    rows = []
                    for r in t or []:
                        if r is None:
                            continue
                        cells = [norm(c or "") for c in r]
                        if any(cells):
                            rows.append(cells)
                    if rows:
                        tabs.append(rows)
            except Exception:
                pass
            pages_tables.append(tabs)
    return pages_text, pages_tables


def build_full(pages_text: list):
    """Texto corrido com sentinelas; retorna (full, starts)."""
    parts, starts = [], []
    for i, t in enumerate(pages_text):
        starts.append(len("".join(parts)))
        parts.append(SENT + "\n" + t)
    return "".join(parts), starts


def pages_for_range(full: str, starts: list, a: int, b: int) -> list:
    """Páginas que intersectam o intervalo [a, b) do texto corrido."""
    lo = page_of(a, starts)
    hi = page_of(min(b, len(full) - 1), starts)
    return list(range(lo, hi + 1))


def page_of(pos: int, starts: list) -> int:
    lo, hi, ans = 0, len(starts) - 1, 0
    while lo <= hi:
        mid = (lo + hi) // 2
        if starts[mid] <= pos:
            ans = mid
            lo = mid + 1
        else:
            hi = mid - 1
    return ans


def plausible_table(rows: list, ncols=None) -> bool:
    if ncols and any(len(r) != ncols for r in rows):
        return False
    if len(rows) < 2:
        return False
    if all(len(r) == 1 for r in rows):
        joined = " ".join(r[0] for r in rows)
        if len(joined) > 260 or joined.count(". ") > 5:
            return False  # pseudo-tabela de prosa
    nonempty = [r for r in rows if any(c.strip() for c in r)]
    return len(nonempty) >= 2


def dedupe_prose(paras: list, tables: list) -> list:
    """Remove da prosa os parágrafos que vêm das tabelas estruturadas
    (tanto os idênticos quanto as linhas intercaladas mangled)."""
    if not tables:
        return paras
    blob = set()
    blob_words = set()
    for rows in tables:
        for r in rows:
            blob.add(norm(" ".join(r)))
            for c in r:
                blob.add(norm(c))
                blob_words.update(
                    w.lower().strip("“”\"'’,;:.?!()—–")
                    for w in c.split() if len(w) > 3
                )
    out = []
    for p in paras:
        np_ = norm(p)
        if np_ in blob:
            continue
        hit = False
        for b in blob:
            if len(b) > 30 and (np_ == b or (np_ in b and len(np_) > 25)):
                hit = True
                break
        if hit:
            continue
        # sobreposição de palavras com a tabela → linha mangled
        words = {
            w.lower().strip("“”\"'’,;:.?!()—–")
            for w in p.split() if len(w) > 3
        }
        if words and len(words) >= 4:
            inter = sum(1 for w in words if w in blob_words)
            if inter / len(words) >= 0.62:
                continue
        # parágrafo curto totalmente coberto pela tabela → linha mangled
        if len(p) < 70:
            todas = [w.lower().strip("“”\"'’,;:.?!()—–") for w in p.split() if w.strip()]
            if todas and all(w in blob_words or len(w) <= 3 for w in todas):
                cobertas = sum(1 for w in todas if w in blob_words)
                if cobertas >= 3 or (cobertas and len(todas) <= 4):
                    continue
        out.append(p)
    return out


def clean_section_tables(tabs: list, section_raw: str):
    """Filtra tabelas: remove pseudo-linhas (prosa fundida, títulos de seção)
    e mantém só tabelas cujo conteúdo pertence à seção."""
    sec_words = {
        w.lower().strip("“”\"'’,;:.?!()—–")
        for w in section_raw.split() if len(w) > 3
    }
    out = []
    for rows in tabs:
        clean = []
        for r in rows:
            joined = " ".join(c for c in r if c)
            if any(c and len(c) > 210 and c.count(". ") > 3 for c in r):
                continue  # prosa fundida em pseudo-linha
            if re.match(r"^\d{1,2}\.\s+[A-ZÀ-Ü]", joined) and re.search(
                r"Descubra|Treino|Retorno|Resumo|Por dentro|Cena|armadilha|"
                r"erro típico|Frases de ouro|Glossário|Chave", joined):
                continue  # título de seção engolido pela extração
            clean.append(r)
        if len(clean) < 3 or all(len(r) < 2 for r in clean):
            continue
        # mantém só linhas com a contagem modal de células cheias
        # (linhas com menos células = artefato de tabelas fundidas na mesma página)
        from collections import Counter
        cont = [sum(1 for c in r if c and c.strip()) for r in clean]
        if cont:
            modo = Counter(cont).most_common(1)[0][0]
            clean = [r for r, k in zip(clean, cont) if k >= modo]
        head_words = set()
        for r in clean[:2]:
            for c in r:
                head_words.update(
                    w.lower().strip("“”\"'’,;:.?!()—–")
                    for w in c.split() if len(w) > 3
                )
        if not head_words:
            continue
        inter = sum(1 for w in head_words if w in sec_words)
        if inter / max(1, len(head_words)) < 0.5:
            continue  # tabela de outra seção na mesma página
        # remove colunas totalmente vazias e junta colunas de cabeçalho vazio
        ncol = max(len(r) for r in clean)
        keep_cols = [
            j for j in range(ncol)
            if any(j < len(r) and r[j].strip() for r in clean)
        ]
        if len(keep_cols) < ncol:
            clean = [[r[j] if j < len(r) else "" for j in keep_cols] for r in clean]
        cab = clean[0]
        merge = [j for j in range(1, len(cab)) if not cab[j].strip()]
        if merge:
            for r in clean:
                for j in sorted(merge, reverse=True):
                    if j < len(r) and r[j].strip() and j - 1 >= 0:
                        r[j - 1] = norm(r[j - 1] + " " + r[j])
                    if j < len(r):
                        del r[j]
        out.append(clean)
    # dedupe: mescla tabelas com o mesmo cabeçalho (extração duplicada)
    merged = {}
    for rows in out:
        sig = norm(" ".join(rows[0]).lower())
        if sig in merged:
            prev = merged[sig]
            existing = {norm(" ".join(r)) for r in prev}
            for r in rows[1:]:
                if norm(" ".join(r)) not in existing:
                    prev.append(r)
        else:
            merged[sig] = rows
    return list(merged.values())


# ------------------------------------------------------------------ seções (livros "Capítulo")

SECTION_KEYS = [
    ("cena",      r"^1\.\s*(?:Cena|Diálogo)"),
    ("armadilha", r"^2\.\s*A armadilha"),
    ("descubra",  r"^3\.\s*Descubra"),
    ("em30",      r"^4\.\s*Em 30 segundos"),
    ("porDentro", r"^5\.\s*Por dentro"),
    ("frases",    r"^6\.\s*Frases de ouro"),
    ("treino",    r"^7\.\s*Treino"),
    ("erro",      r"^8\.\s*O erro típico"),
    ("retorno",   r"^9\.\s*Retorno"),
    ("resumo",    r"^10\.\s*Resumo"),
    ("glossario", r"^Glossário do capítulo"),
    ("chave",     r"^Chave comentada do capítulo"),
]


def split_capitulo(body: str):
    marks = []
    for key, pat in SECTION_KEYS:
        m = re.search(r"(?m)" + pat, body)
        if m:
            marks.append((m.start(), key))
    marks.sort()
    seen, uniq = set(), []
    for pos, key in marks:
        if key not in seen:
            seen.add(key)
            uniq.append((pos, key))
    secs = {}
    for i, (pos, key) in enumerate(uniq):
        end = uniq[i + 1][0] if i + 1 < len(uniq) else len(body)
        line_end = body.find("\n", pos)
        secs[key] = {"raw": body[line_end + 1:end], "start": pos, "end": end}
    return secs, uniq


def tables_in(pages: list, pages_tables: list, ncols=None):
    out = []
    for pn in pages:
        for rows in pages_tables[pn]:
            if plausible_table(rows, ncols):
                out.append(rows)
    return out


def header_is_bilingual(rows: list) -> bool:
    if not rows:
        return False
    h = rows[0]
    if len(h) >= 2:
        head = {norm(c).upper() for c in h}
        return bool(head & LANG_HEADERS) or any("PORTUGUÊS" in c.upper() for c in h)
    return False


def bilingual_rows(sec, abs_start, full, starts, pages_tables):
    """Linhas bilíngues (língua-alvo | português) da seção."""
    pages = pages_for_range(full, starts, abs_start + sec["start"], abs_start + sec["end"])
    tabs = tables_in(pages, pages_tables, ncols=2)
    rows_out = []
    for rows in tabs:
        for r in rows:
            if len(r) != 2:
                continue
            a, b = r
            if not a.strip() and not b.strip():
                continue
            up = (a + b).upper()
            if header_is_bilingual([r]) or (norm(a).upper() in LANG_HEADERS):
                continue  # linha de cabeçalho
            if a.strip() and b.strip():
                rows_out.append({"alvo": norm(a), "pt": norm(b)})
            elif a.strip() and not b.strip() and rows_out:
                # célula quebrada: anexa na anterior
                rows_out[-1]["alvo"] += " " + norm(a)
    return rows_out


# ------------------------------------------------------------------ extração por geometria

def bilingual_from_words(pdfh, pages_idx, start_word, stop_word):
    """Reconstrói tabela bilíngue (2 colunas) pela posição das palavras.
    Funciona para 'Frases de ouro' e 'Glossário' em todos os livros-capítulo
    (mesma diagramação). Retorna [(alvo, pt), ...]."""
    rows_out = []
    for pi, pn in enumerate(pages_idx):
        try:
            page = pdfh.pages[pn]
            words = page.extract_words() or []
        except Exception:
            continue
        if not words:
            continue
        W = page.width
        # y inicial: após o título da seção (só na primeira página com o título)
        sy = None
        for w in words:
            if w["text"].lower().startswith(start_word):
                sy = w["top"] - 2
                break
        if sy is None and pi == 0:
            continue  # primeira página sem o título = seção não começa aqui
        if sy is None:
            sy = 0  # continuação no topo da página
        # y final: antes do título da próxima seção
        ey = page.height
        for w in words:
            if w["top"] > sy + 6 and w["text"].lower().startswith(stop_word):
                ey = w["top"] - 2
                break
        zone = [w for w in words if sy + 6 < w["top"] < ey and "LINVUU" not in w["text"]]
        if not zone:
            continue
        # fronteira entre colunas: maior x1 à esquerda vs menor x0 à direita
        lefts = [w for w in zone if w["x0"] < W * 0.45]
        rights = [w for w in zone if w["x0"] > W * 0.45]
        if not lefts or not rights:
            continue
        lx1 = max(w["x1"] for w in lefts)
        rx0 = min(w["x0"] for w in rights)
        bound = (lx1 + rx0) / 2 if rx0 >= lx1 - 2 else W * 0.53
        # agrupa palavras em linhas (tolerância 5px)
        zone.sort(key=lambda w: (w["top"], w["x0"]))
        lines = []
        for w in zone:
            if lines and abs(w["top"] - lines[-1]["top"]) <= 5:
                lines[-1]["words"].append(w)
            else:
                lines.append({"top": w["top"], "words": [w]})
        # começa após a linha de cabeçalho bilíngue (se existir)
        start_i = 0
        for i, ln in enumerate(lines[:6]):
            lw = [w["text"].upper() for w in ln["words"] if w["x0"] < bound]
            rw = [w["text"].upper() for w in ln["words"] if w["x0"] >= bound]
            if lw and rw and ("".join(lw) in {h.replace(" ", "") for h in LANG_HEADERS}):
                start_i = i + 1
                break
        # agrupa linhas em linhas de tabela (limiar 21px)
        cur = None
        for ln in lines[start_i:]:
            if cur is not None and ln["top"] - cur["top"] > 21:
                rows_out.append(cur)
                cur = None
            if cur is None:
                cur = {"top": ln["top"], "l": [], "r": []}
            cur["l"].extend(w["text"] for w in sorted(
                [w for w in ln["words"] if w["x0"] < bound], key=lambda w: w["x0"]))
            cur["r"].extend(w["text"] for w in sorted(
                [w for w in ln["words"] if w["x0"] >= bound], key=lambda w: w["x0"]))
        if cur:
            rows_out.append(cur)
    out = []
    for r in rows_out:
        a, b = norm(" ".join(r["l"])), norm(" ".join(r["r"]))
        # remove prefixo de cabeçalho repetido (ex.: 'ALEMÃO Noch einmal…' / 'PORTUGUÊS Mais…')
        for h in sorted(LANG_HEADERS, key=len, reverse=True):
            hs = h + " "
            if a.upper().startswith(hs) and b.upper().startswith("PORTUGUÊS"):
                a = a[len(h):].strip()
                b = re.sub(r"^PORTUGUÊS( NATURAL)?\s*", "", b, flags=re.I).strip()
                break
        if not a and not b:
            continue
        if a.upper() in LANG_HEADERS or (a and b and a.isupper() and b.isupper() and len(a) < 30):
            continue  # linha de cabeçalho
        if not a or not b:
            if out and (a or b):
                if a:
                    out[-1][0] += " " + a
                if b:
                    out[-1][1] += " " + b
            continue
        out.append([a, b])
    return out


# ------------------------------------------------------------------ parser "capítulo"

def parse_capitulo(lang, cfg, num, title, body, abs_start, full, starts, pages_tables, pdfh):
    lvl_m = LEVEL_RE.search(title)
    level = nivel_limpo(lvl_m) if lvl_m else "A1–A2"
    title = norm(LEVEL_RE.sub("", title))

    unit = {
        "lang": lang, "tipo": "capitulo", "num": num, "title": title, "level": level,
        "slug": make_slug(num, title), "meta": "", "cena": None, "em30": [],
        "frases": [], "porDentro": [], "erro": None, "resumo": None,
        "pratica": {}, "secoes": {}, "stats": {},
    }

    secs, _ = split_capitulo(body)

    meta_m = re.search(r"Meta do capítulo\.\s*(.+?)(?=\n\s*1\.\s*(?:Cena|Diálogo))", body, re.S)
    if meta_m:
        unit["meta"] = norm(dehyphenate(meta_m.group(1)))
    else:
        # fallback: primeiro parágrafo longo entre o título e a seção 1
        sec1 = re.search(r"(?m)^1\.\s*(?:Cena|Diálogo)", body)
        if sec1:
            head = body[: sec1.start()]
            for p in paragraphs(head):
                if len(p) > 60 and not p.startswith("Capítulo"):
                    unit["meta"] = p[:400]
                    break
        warn(lang, num, "meta do capítulo não encontrada — usou fallback")

    # ---- cena
    if "cena" in secs:
        raw = secs["cena"]["raw"]
        head_m = re.match(r"\s*[:\s]?(.{2,90})\n", raw)
        cena_title = norm(head_m.group(1)).rstrip(":") if head_m else ""
        trad = ""
        trad_m = re.search(r"(?m)^Em português[:\.]\s*", raw)
        if trad_m:
            trad = " ".join(paragraphs(raw[trad_m.end():]))
            raw = raw[: trad_m.start()]
        first_spk = None
        for ln in raw.split("\n"):
            if SPEAKER_RE.match(ln.strip()):
                first_spk = ln
                break
        contexto = ""
        if first_spk:
            contexto = " ".join(paragraphs(raw.split(first_spk)[0]))
        dlg = dialogue_lines(raw)
        unit["cena"] = {"titulo": cena_title, "contexto": contexto, "falas": dlg, "traducao": trad}
        if not dlg:
            warn(lang, num, "cena sem falas")

    # ---- armadilha / descubra (prosa + tabelas genéricas)
    for k in ("armadilha", "descubra"):
        if k in secs:
            sec = secs[k]
            pages = pages_for_range(full, starts, abs_start + sec["start"], abs_start + sec["end"])
            tabs = tables_in(pages, pages_tables, ncols=None)
            tabs = clean_section_tables(tabs, sec["raw"])
            paras = dedupe_prose(paragraphs(sec["raw"]), tabs)
            unit["secoes"][k] = {
                "paragrafos": paras,
                "tabelas": [{"cabecalho": t[0], "linhas": t[1:]} for t in tabs],
            }

    # ---- em 30 segundos
    if "em30" in secs:
        raw = strip_footer(dehyphenate(secs["em30"]["raw"]))
        items, cur = [], None
        for ln in raw.split("\n"):
            t = ln.strip()
            if not t or is_box_label(t):
                continue
            if LIST_RE.match(t):
                if cur:
                    items.append(norm(cur))
                cur = t
            elif cur is not None:
                cur += " " + t
        if cur:
            items.append(norm(cur))
        unit["em30"] = items

    # ---- por dentro (subseções 5.x + tabelas)
    if "porDentro" in secs:
        sec = secs["porDentro"]
        raw = sec["raw"]
        sub_m = list(re.finditer(r"(?m)^(\d+\.\d+)\s+(.{2,90})$", raw))
        blocks = []
        if sub_m:
            for i, m in enumerate(sub_m):
                end = sub_m[i + 1].start() if i + 1 < len(sub_m) else len(raw)
                blocks.append({
                    "titulo": norm(m.group(2)),
                    "paragrafos": paragraphs(raw[m.end():end]),
                    "_start": m.start(), "_end": end, "_raw": raw[m.end():end],
                })
        else:
            blocks = [{"titulo": "", "paragrafos": paragraphs(raw), "_start": 0, "_end": len(raw), "_raw": raw}]
        for b in blocks:
            pages = pages_for_range(full, starts, abs_start + sec["start"] + b["_start"],
                                    abs_start + sec["start"] + b["_end"])
            tabs = tables_in(pages, pages_tables, ncols=None)
            tabs = clean_section_tables(tabs, b.get("_raw", ""))
            b["paragrafos"] = dedupe_prose(b["paragrafos"], tabs)
            b["tabelas"] = [{"cabecalho": t[0], "linhas": t[1:]} for t in tabs]
            del b["_start"], b["_end"], b["_raw"]
        unit["porDentro"] = blocks

    # ---- frases de ouro
    if "frases" in secs:
        sec = secs["frases"]
        pages = pages_for_range(full, starts, abs_start + sec["start"], abs_start + sec["end"])
        rows = bilingual_from_words(pdfh, pages, "frases", "treino")
        rows = [[a, b] for a, b in rows if a and b]
        unit["frases"] = [{"alvo": a, "pt": b} for a, b in rows]
        if len(rows) < 4:
            warn(lang, num, f"frases de ouro: só {len(rows)} linhas bilíngues")

    # ---- erro típico
    if "erro" in secs:
        sec = secs["erro"]
        pages = pages_for_range(full, starts, abs_start + sec["start"], abs_start + sec["end"])
        tabs = tables_in(pages, pages_tables, ncols=None)
        ec = None
        for t in tabs:
            head = " ".join(t[0]).upper()
            if ("ERRADO" in head and "CERTO" in head) or ("WRONG" in head and "RIGHT" in head):
                ec = {"cabecalho": t[0], "linhas": t[1:]}
                break
        paras = dedupe_prose(paragraphs(sec["raw"]), [ec] if ec else [])
        unit["erro"] = {"paragrafos": paras[:4], "tabela": ec}

    # ---- resumo
    if "resumo" in secs:
        unit["resumo"] = paragraphs(secs["resumo"]["raw"])[:8]

    # ---- camada prática
    if "treino" in secs:
        raw = strip_footer(dehyphenate(secs["treino"]["raw"]))
        degraus = [norm(m.group(0)) for m in re.finditer(r"Degrau \d\.\s+[^\n]+", raw)]
        unit["pratica"]["treino"] = {
            "degraus": degraus,
            "nItens": len(re.findall(r"(?m)^\d{1,2}\.\s", raw)),
        }
    if "glossario" in secs:
        sec = secs["glossario"]
        pages = pages_for_range(full, starts, abs_start + sec["start"], abs_start + sec["end"])
        rows = bilingual_from_words(pdfh, pages, "glossário", "chave")
        rows = [[a, b] for a, b in rows if a and b]
        unit["pratica"]["glossario"] = {"total": len(rows)}
    if "retorno" in secs:
        unit["pratica"]["retorno"] = True
    if "chave" in secs:
        unit["pratica"]["chave"] = True

    return unit


# ------------------------------------------------------------------ descoberta de unidades

def find_units_capitulo(full: str):
    occ = {}
    for m in re.finditer(r"(?m)^Capítulo (\d+)\.\s*(.*)$", full):
        n = int(m.group(1))
        occ[n] = (m.start(), m.group(2))
    starts = sorted((pos, n, rest) for n, (pos, rest) in occ.items())
    units = []
    for i, (pos, n, rest) in enumerate(starts):
        end = starts[i + 1][0] if i + 1 < len(starts) else len(full)
        body = full[pos:end]
        if "Apêndices" in body[:200] or (i == len(starts) - 1 and "Apêndices" in body):
            pass
        title_lines = [rest]
        for ln in body.split("\n")[1:5]:
            t = ln.strip()
            if not t:
                break
            title_lines.append(t)
            if LEVEL_RE.search(t):
                break
        title = norm(" ".join(title_lines))
        # corta o título no fim da etiqueta de nível (evita vazar a linha da meta)
        lm = list(LEVEL_RE.finditer(title))
        if lm:
            title = title[: lm[-1].end()].strip()
        title = re.sub(r"\s*\((A1\s*[–-]\s*A2|A1|A2|B1)\)\s*$", "", title).strip()
        units.append((n, title, body, pos))
    return units


def find_units_aula(full: str):
    occ = {}
    for m in re.finditer(r"(?m)^AULA (\d+)\s*[—–-]\s*(.*)$", full):
        n = int(m.group(1))
        occ[n] = (m.start(), m.group(2))
    starts = sorted((pos, n, rest) for n, (pos, rest) in occ.items())
    units = []
    for i, (pos, n, rest) in enumerate(starts):
        end = starts[i + 1][0] if i + 1 < len(starts) else len(full)
        body = full[pos:end]
        if i == len(starts) - 1:
            stop = re.search(r"(?m)^Vocabulário oficial", body)
            if stop:
                body = body[: stop.start()]
        title_lines = [rest]
        for ln in body.split("\n")[1:5]:
            t = ln.strip()
            if not t or re.match(r"^\d+\.\d+\s", t) or SPEAKER_RE.match(t) or t.startswith("(") and ")" not in t:
                break
            title_lines.append(t)
            if ")" in t:
                break
        title = norm(" ".join(title_lines))
        units.append((n, title, body, pos))
    return units


def find_units_lesson(full: str):
    occ = {}
    for m in re.finditer(r"(?m)^LESSON (\d+)\s*$", full):
        n = int(m.group(1))
        occ[n] = m.start()
    starts = sorted((pos, n) for n, pos in occ.items())
    units = []
    for i, (pos, n) in enumerate(starts):
        end = starts[i + 1][0] if i + 1 < len(starts) else len(full)
        body = full[pos:end]
        # título: linhas após LESSON N até subseção ou meta ("By the end…")
        title_lines = []
        for ln in body.split("\n")[1:6]:
            t = ln.strip()
            if not t or re.match(r"^\d+\.\d+\s", t) or t.lower().startswith("by the end"):
                break
            title_lines.append(t)
        title = norm(" ".join(title_lines))
        units.append((n, title, body, pos))
    return units


# ------------------------------------------------------------------ parser genérico (ru / br-en)

def parse_generic(lang, cfg, num, title, body, padrao):
    lvl_m = LEVEL_RE.search(body[:600])
    level = lvl_m.group(1) if lvl_m else "A1–A2"
    title = norm(LEVEL_RE.sub("", title))
    subtitulo = ""
    # separa subtítulo entre parênteses (padrão do livro de russo)
    pm = re.search(r"\s*\((ou:.{4,90})\)\s*$", title)
    if pm:
        subtitulo = norm(pm.group(1).capitalize())
        title = norm(title[: pm.start()])
    title = title.capitalize() if title and title[:1].islower() else title
    unit = {
        "lang": lang, "tipo": padrao, "num": num, "title": title, "level": level,
        "slug": make_slug(num, title), "meta": "", "cena": None, "em30": [],
        "frases": [], "porDentro": [], "erro": None, "resumo": None,
        "pratica": {}, "secoes": {}, "stats": {},
    }
    if subtitulo:
        unit["subtitulo"] = subtitulo
    if padrao == "aula":
        locked_pat = re.compile(r"(EXERC|GABARITO|RESUMO DE BOLSO)", re.I)
    else:
        locked_pat = re.compile(r"(Practice|Return|What comes next|Glossary|Key)", re.I)

    sub_m = list(re.finditer(r"(?m)^(\d+\.\d+)\s+(.{2,90})$", body))
    blocks = []
    for i, m in enumerate(sub_m):
        end = sub_m[i + 1].start() if i + 1 < len(sub_m) else len(body)
        blocks.append({"num": m.group(1), "titulo": norm(m.group(2)),
                       "raw": body[m.end():end]})
    if blocks:
        intro_paras = paragraphs(body[: sub_m[0].start()])
        if padrao == "lesson":
            for p in intro_paras:
                k = p.lower().find("by the end")
                if k >= 0:
                    unit["meta"] = p[k:][:400]
                    break
        else:
            for p in intro_paras:
                if len(p) > 80 and not p.startswith("("):
                    unit["meta"] = p[:400]
                    break
        if not unit["meta"] and intro_paras:
            unit["meta"] = intro_paras[0][:400]

    pub, prac = [], []
    for b in blocks:
        is_locked = bool(locked_pat.search(b["titulo"]))
        rec = {"titulo": b["titulo"], "paragrafos": paragraphs(b["raw"])}
        (prac if is_locked else pub).append(rec)
    if padrao == "lesson":
        for b in pub[:]:
            if re.search(r"scene you will live", b["titulo"], re.I):
                pub.remove(b)
                _falas = dialogue_lines("\n".join(b["paragrafos"]))
                unit["cena"] = {"titulo": b["titulo"].split(":", 1)[-1] or "Cena",
                                "contexto": "" if len(_falas) >= 2 else " ".join(b["paragrafos"][:4]),
                                "falas": _falas if len(_falas) >= 2 else [],
                                "traducao": ""}
    if padrao == "aula" and pub:
        first = pub[0]
        if re.search(r"cena", first["titulo"], re.I):
            pub.pop(0)
            _falas = dialogue_lines("\n".join(first["paragrafos"]))
            unit["cena"] = {"titulo": first["titulo"].split(":", 1)[-1] or "Cena",
                            "contexto": "" if len(_falas) >= 2 else " ".join(first["paragrafos"][:4]),
                            "falas": _falas if len(_falas) >= 2 else [],
                            "traducao": ""}
    unit["porDentro"] = pub
    unit["pratica"]["secoesPratica"] = [p["titulo"] for p in prac]
    for p in prac:
        if re.search(r"summary|resumo", p["titulo"], re.I):
            unit["resumo"] = p["paragrafos"][:6]
            break
    if not unit["meta"] or unit["meta"].startswith("("):
        if pub and pub[0].get("paragrafos"):
            for p in pub[0]["paragrafos"]:
                if len(p) > 60:
                    unit["meta"] = p[:400]
                    break
    return unit


# ------------------------------------------------------------------ execução

def count_words(u):
    texts = []
    if u.get("meta"):
        texts.append(u["meta"])
    c = u.get("cena")
    if c:
        texts.append(c.get("contexto", ""))
        texts += [f["fala"] for f in c.get("falas", [])]
        texts.append(c.get("traducao", ""))
    for k in ("armadilha", "descubra"):
        s = u.get("secoes", {}).get(k)
        if s:
            texts += s["paragrafos"]
            for t in s.get("tabelas", []):
                texts += [" ".join(r) for r in t["linhas"]]
    texts += u.get("em30", [])
    for b in u.get("porDentro", []):
        texts += b["paragrafos"]
        for t in b.get("tabelas", []):
            texts += [" ".join(r) for r in t["linhas"]]
    texts += [f.get("alvo", "") + " " + f.get("pt", "") for f in u.get("frases", [])]
    if u.get("erro"):
        texts += u["erro"].get("paragrafos", [])
        if u["erro"].get("tabela"):
            texts += [" ".join(r) for r in u["erro"]["tabela"]["linhas"]]
    texts += u.get("resumo", []) or []
    return len(" ".join(texts).split())


def compile_lang(lang: str, cfg: dict):
    pdf = PDFS / f"{lang}.pdf"
    if not pdf.exists():
        warn(lang, "-", f"PDF ausente: {pdf}")
        return []
    import pdfplumber
    with pdfplumber.open(str(pdf)) as pdfh:
        pages_text, pages_tables = extract_book(pdf)
        full, starts = build_full(pages_text)
        full = dehyphenate(full)

        if cfg["padrao"] == "capitulo":
            units = find_units_capitulo(full)
        elif cfg["padrao"] == "aula":
            units = find_units_aula(full)
        else:
            units = find_units_lesson(full)

        out = []
        for num, title, body, pos in units:
            try:
                if cfg["padrao"] == "capitulo":
                    u = parse_capitulo(lang, cfg, num, title, body, pos, full, starts,
                                      pages_tables, pdfh)
                else:
                    u = parse_generic(lang, cfg, num, title, body, cfg["padrao"])
            except Exception as e:
                warn(lang, num, f"erro ao compilar: {e}")
                continue
            u["langNome"] = cfg["nome"]
            out.append(u)
    return out


def main():
    args = sys.argv[1:] or list(LANGS)
    OUT.mkdir(exist_ok=True)
    for f in OUT.glob("*/*.json"):
        f.unlink()  # limpa compilações anteriores
    index = []
    for lang in args:
        cfg = LANGS[lang]
        units = compile_lang(lang, cfg)
        d = OUT / lang
        d.mkdir(exist_ok=True)
        for u in units:
            pub_words = count_words(u)
            u["stats"] = {"palavrasPublicas": pub_words}
            path = d / f"{u['slug']}.json"
            path.write_text(json.dumps(u, ensure_ascii=False, indent=1), encoding="utf-8")
            index.append({
                "lang": lang, "langNome": u["langNome"], "num": u["num"],
                "slug": u["slug"], "title": u["title"], "level": u["level"],
                "meta": u.get("meta", "")[:220],
                "temCena": bool(u.get("cena") and u["cena"].get("falas")),
                "nEm30": len(u.get("em30", [])),
                "nFrases": len(u.get("frases", [])),
                "nPorDentro": len(u.get("porDentro", [])),
                "palavrasPublicas": pub_words,
            })
        print(f"{lang}: {len(units)} unidades compiladas")
    (OUT / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"\nTotal: {len(index)} unidades -> {OUT}/index.json")
    if WARNINGS:
        print(f"\n{len(WARNINGS)} avisos:")
        for w in WARNINGS[:60]:
            print("  " + w)


if __name__ == "__main__":
    main()
