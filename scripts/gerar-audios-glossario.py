"""Gera o MP3 de cada palavra do glossário (content/glossario/<idioma>.json) com o edge-tts, nas mesmas vozes de
scripts/gerar-audios-edge.py, e grava em public/audio/<idioma>/<hash>.mp3, somando os novos ao index.json existente.

O texto falado é o de falaDaPalavra (src/lib/glossario.ts): sem o que está entre parênteses e com « / » virando
vírgula. O nome do arquivo é o hash FNV-1a de hashTexto (src/lib/audio.ts), então a página acha o MP3 sozinha.
Uso: python -I scripts/gerar-audios-glossario.py --idioma en [--fonte glossario|bolso] [--simultaneos 6] [--limite N]
--fonte bolso: frases do Guia de bolso (content/guia-bolso/<idioma>/*.json) no mesmo índice de áudio do idioma.
"""
import argparse, asyncio, json, os, pathlib, re, sys, unicodedata
import edge_tts

ap = argparse.ArgumentParser()
ap.add_argument('--idioma', required=True)
ap.add_argument('--simultaneos', type=int, default=6)
ap.add_argument('--limite', type=int, default=0)
ap.add_argument('--fonte', choices=['glossario', 'bolso'], default='glossario')
a = ap.parse_args()
VOZES = {'de': 'de-DE-KatjaNeural', 'ru': 'ru-RU-SvetlanaNeural', 'en': 'en-US-JennyNeural', 'es': 'es-ES-ElviraNeural',
         'fr': 'fr-FR-DeniseNeural', 'it': 'it-IT-ElsaNeural', 'br': 'pt-BR-FranciscaNeural'}
voz = VOZES[a.idioma]
raiz = pathlib.Path(__file__).resolve().parent.parent
pasta = raiz / 'public' / 'audio' / a.idioma
pasta.mkdir(parents=True, exist_ok=True)


def fala(palavra: str) -> str:
    """Igual a falaDaPalavra (src/lib/glossario.ts)."""
    t = re.sub(r'\s*\([^)]*\)', '', palavra)
    t = re.sub(r'\s*/\s*', ', ', t)
    return re.sub(r'\s+', ' ', t).strip()


def hash_texto(t: str) -> str:
    """Igual a hashTexto (src/lib/audio.ts): FNV-1a 32 bits sobre o UTF-8 do texto em NFC, sem acento agudo combinante."""
    t = unicodedata.normalize('NFC', t).replace('́', '').strip()
    h = 0x811C9DC5
    for b in t.encode('utf-8'):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f'{h:08x}'


if a.fonte == 'bolso':
    # Guia de bolso (content/guia-bolso/<idioma>/*.json): frases dos blocos, falas do diálogo e palavras-chave.
    textos_b = set()
    for arq_s in sorted((raiz / 'content' / 'guia-bolso' / a.idioma).glob('*.json')):
        s = json.loads(arq_s.read_text(encoding='utf-8'))
        textos_b |= {fala(f[0]) for b in s['blocos'] for f in b['frases']}
        textos_b |= {fala(f['alvo']) for f in s['dialogo']}
        textos_b |= {fala(f[0]) for f in s['palavras']}
    textos = sorted(t for t in textos_b if t)
else:
    g = json.loads((raiz / 'content' / 'glossario' / f'{a.idioma}.json').read_text(encoding='utf-8'))
    textos = sorted({fala(p[0]) for grupo in g['groups'] for p in grupo['words'] if fala(p[0])})
pend = [t for t in textos if not (pasta / f'{hash_texto(t)}.mp3').exists()]
if a.limite:
    pend = pend[:a.limite]
print(f'{a.idioma}: {len(textos)} palavras, {len(pend)} a gerar ({voz})', flush=True)
proxy = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
sem = asyncio.Semaphore(a.simultaneos)
ok, falhas = 0, []


async def um(t: str):
    global ok
    alvo = pasta / f'{hash_texto(t)}.mp3'
    async with sem:
        for tentativa in range(1, 5):
            try:
                await asyncio.wait_for(edge_tts.Communicate(t, voz, rate='-10%', proxy=proxy).save(str(alvo)), timeout=30)
                if alvo.stat().st_size < 1000:
                    raise RuntimeError('arquivo pequeno')
                ok += 1
                if ok % 100 == 0:
                    print(f'  {ok}/{len(pend)}', flush=True)
                return
            except Exception:
                alvo.unlink(missing_ok=True)
                await asyncio.sleep(1.5 * tentativa)
        falhas.append(t)


async def main():
    await asyncio.gather(*(um(t) for t in pend))


asyncio.run(main())
arq = pasta / 'index.json'
atual = set(json.loads(arq.read_text(encoding='utf-8'))) if arq.exists() else set()
presentes = atual | {f.stem for f in pasta.glob('*.mp3')}
arq.write_text('["' + '","'.join(sorted(presentes)) + '"]\n' if presentes else '[]\n', encoding='utf-8')
faltam = [t for t in textos if not (pasta / f'{hash_texto(t)}.mp3').exists()]
print(f'gerados {ok}, falhas {len(falhas)}, sem áudio {len(faltam)}')
for t in falhas[:20]:
    print('FALHA', t)
sys.exit(1 if faltam else 0)
