"""Confere com o Whisper (github.com/openai/whisper, MIT) se cada MP3 gerado diz o texto escrito.

Transcreve o áudio de cada texto (Guia de bolso e/ou glossário), compara com o texto depois de normalizar caixa, pontuação
e acentos, e lista os que ficam abaixo do limiar de semelhança. Não altera nada: só relata (JSON e resumo na tela).
O nome do MP3 é o hash de hashTexto (src/lib/audio.ts), o mesmo de scripts/gerar-audios-glossario.py.

Ambiente (fora do repositório, Python 3.12, CPU):
  uv venv -p 3.12 whisper-env && uv pip install --index-url https://download.pytorch.org/whl/cpu torch && uv pip install openai-whisper imageio-ffmpeg
Uso:
  whisper-env/Scripts/python scripts/conferir-audios-whisper.py --idioma en --fonte bolso [--modelo base] [--limiar 0.8] [--saida relatorio.json]
"""
import argparse, difflib, json, pathlib, re, subprocess, sys, unicodedata

import numpy as np
import imageio_ffmpeg
import whisper

ap = argparse.ArgumentParser()
ap.add_argument('--idioma', required=True)
ap.add_argument('--fonte', choices=['bolso', 'glossario'], default='bolso')
ap.add_argument('--modelo', default='base')
ap.add_argument('--limiar', type=float, default=0.8)
ap.add_argument('--saida', default='')
a = ap.parse_args()
raiz = pathlib.Path(__file__).resolve().parent.parent
LANG = {'en': 'en', 'es': 'es', 'fr': 'fr', 'it': 'it', 'de': 'de', 'ru': 'ru', 'br': 'pt'}


def fala(t: str) -> str:
    t = re.sub(r'\s*\([^)]*\)', '', t)
    t = re.sub(r'\s*/\s*', ', ', t)
    return re.sub(r'\s+', ' ', t).strip()


def hash_texto(t: str) -> str:
    t = unicodedata.normalize('NFC', t).replace('́', '').strip()
    h = 0x811C9DC5
    for b in t.encode('utf-8'):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f'{h:08x}'


def normal(t: str) -> str:
    t = unicodedata.normalize('NFD', t.lower())
    t = ''.join(c for c in t if unicodedata.category(c) != 'Mn')
    t = t.replace("'", '').replace('’', '')
    return re.sub(r'\s+', ' ', re.sub(r'[^\w\s]', ' ', t)).strip()


NUMEROS = {'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10',
           'twelve': '12', 'twenty': '20', 'forty': '40', 'hundred': '100', 'twenty five': '25', 'one hundred': '100', 'nine forty': '9 40'}


def sem_numeros(t: str) -> str:
    for k in sorted(NUMEROS, key=len, reverse=True):
        t = re.sub(rf'\b{k}\b', NUMEROS[k], t)
    return t


def textos():
    if a.fonte == 'bolso':
        out = set()
        for arq in sorted((raiz / 'content' / 'guia-bolso' / a.idioma).glob('*.json')):
            s = json.loads(arq.read_text(encoding='utf-8'))
            out |= {fala(f[0]) for b in s['blocos'] for f in b['frases']}
            out |= {fala(f['alvo']) for f in s['dialogo']}
            out |= {fala(f[0]) for f in s['palavras']}
        return sorted(t for t in out if t)
    g = json.loads((raiz / 'content' / 'glossario' / f'{a.idioma}.json').read_text(encoding='utf-8'))
    return sorted({fala(p[0]) for grupo in g['groups'] for p in grupo['words'] if fala(p[0])})


def carregar(caminho: pathlib.Path) -> np.ndarray:
    """MP3 → float32 mono 16 kHz, com o ffmpeg que vem no imageio-ffmpeg (nada instalado no sistema)."""
    cmd = [imageio_ffmpeg.get_ffmpeg_exe(), '-nostdin', '-i', str(caminho), '-f', 's16le', '-ac', '1', '-ar', '16000', '-loglevel', 'error', '-']
    bruto = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(bruto, np.int16).flatten().astype(np.float32) / 32768.0


modelo = whisper.load_model(a.modelo)
pasta = raiz / 'public' / 'audio' / a.idioma
lista = textos()
resultados, ruins, sem_mp3 = [], [], []
for i, t in enumerate(lista, 1):
    mp3 = pasta / f'{hash_texto(t)}.mp3'
    if not mp3.exists():
        sem_mp3.append(t)
        continue
    r = modelo.transcribe(carregar(mp3), language=LANG.get(a.idioma, a.idioma), fp16=False, temperature=0, condition_on_previous_text=False)
    ouvido = r['text'].strip()
    nota = difflib.SequenceMatcher(None, sem_numeros(normal(t)), sem_numeros(normal(ouvido))).ratio()
    item = {'texto': t, 'ouvido': ouvido, 'semelhanca': round(nota, 3), 'mp3': mp3.name}
    resultados.append(item)
    if nota < a.limiar:
        ruins.append(item)
    if i % 50 == 0:
        print(f'  {i}/{len(lista)}', flush=True)

media = sum(x['semelhanca'] for x in resultados) / max(1, len(resultados))
print(f'{a.idioma}/{a.fonte}: {len(resultados)} conferidos com Whisper {a.modelo}, semelhança média {media:.3f}, '
      f'{len(ruins)} abaixo de {a.limiar}, {len(sem_mp3)} sem MP3')
for x in sorted(ruins, key=lambda x: x['semelhanca']):
    print(f"  {x['semelhanca']:.2f}  escrito: {x['texto']}  |  ouvido: {x['ouvido']}")
if a.saida:
    pathlib.Path(a.saida).write_text(json.dumps({'resultados': resultados, 'abaixo': ruins, 'sem_mp3': sem_mp3}, ensure_ascii=False, indent=1), encoding='utf-8')
sys.exit(1 if sem_mp3 else 0)
