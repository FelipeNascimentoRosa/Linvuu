// Gera public/livros/<capa>-300.webp a partir de cada <capa>-600.webp (a capa do card da home mede 84 px de largura em CSS,
// então 300 px cobrem telas de até 3,5× de densidade; o 600 continua como alternativa no srcset).
// Sem dependência nova: usa o Chromium do Playwright, que o projeto já instala, e o encoder WebP do navegador.
// Uso: npm run capas:300            (cria só as que faltam)
//      npm run capas:300 -- --forcar (refaz todas)
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const pasta = path.resolve(import.meta.dirname, '..', 'public', 'livros');
const forcar = process.argv.includes('--forcar');
const LARGURA = 300, QUALIDADE = 0.85;
const origens = fs.readdirSync(pasta).filter((n) => /-600\.webp$/.test(n));
const alvos = origens.filter((n) => forcar || !fs.existsSync(path.join(pasta, n.replace(/-600\.webp$/, `-${LARGURA}.webp`))));
if (!alvos.length) { console.log(`capas: ${origens.length} capas de 600 px, todas com variante de ${LARGURA} px.`); process.exit(0); }

const browser = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE_PATH });
const page = await browser.newPage();
let antes = 0, depois = 0;
for (const nome of alvos) {
  const buf = fs.readFileSync(path.join(pasta, nome));
  const dataUrl = await page.evaluate(async ({ b64, largura, qualidade }) => {
    const img = new Image();
    await new Promise((ok, erro) => { img.onload = ok; img.onerror = () => erro(new Error('imagem não carregou')); img.src = `data:image/webp;base64,${b64}`; });
    const altura = Math.round((img.naturalHeight * largura) / img.naturalWidth);
    const c = document.createElement('canvas'); c.width = largura; c.height = altura;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, largura, altura);
    return c.toDataURL('image/webp', qualidade);
  }, { b64: buf.toString('base64'), largura: LARGURA, qualidade: QUALIDADE });
  const out = Buffer.from(dataUrl.split(',')[1], 'base64');
  const destino = path.join(pasta, nome.replace(/-600\.webp$/, `-${LARGURA}.webp`));
  fs.writeFileSync(destino, out);
  antes += buf.length; depois += out.length;
  console.log(`${path.basename(destino)}: ${(buf.length / 1024).toFixed(0)} KB (600 px) → ${(out.length / 1024).toFixed(0)} KB (${LARGURA} px)`);
}
await browser.close();
console.log(`capas: ${alvos.length} geradas, ${(antes / 1024).toFixed(0)} KB → ${(depois / 1024).toFixed(0)} KB`);
