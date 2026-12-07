import type { Express } from 'express';

// Impressão digital pública do certificado de testes do GitHub (design/apk/teste-certificado-sha256.txt).
export const CERTIFICADO_TESTE_SHA256 =
  '4E:5C:37:C2:0E:93:62:6F:1C:07:91:66:8A:48:BE:9A:C9:40:C5:36:D4:7D:18:33:99:5B:BF:66:0E:48:2C:C5';

function normalizarFingerprints(raw: string): string[] | null {
  const limpo = raw.trim();
  if (!limpo || /^(off|none|false)$/i.test(limpo)) return [];
  const hashes = limpo.split(',').map((v) => v.trim().toUpperCase()).filter(Boolean);
  if (hashes.some((v) => !/^(?:[A-F0-9]{2}:){31}[A-F0-9]{2}$/.test(v))) return null;
  return [...new Set(hashes)];
}

export function assetLinks(
  playFingerprints = process.env.ANDROID_PLAY_SHA256 ?? '',
  testFingerprints = process.env.ANDROID_TEST_SHA256 ?? CERTIFICADO_TESTE_SHA256,
) {
  const play = normalizarFingerprints(playFingerprints);
  const teste = normalizarFingerprints(testFingerprints);
  if (play === null || teste === null) return null;
  const itens = [];
  if (play.length) {
    itens.push({
      relation: ['delegate_permission/common.handle_all_urls'],
      target: { namespace: 'android_app', package_name: 'com.linvuu.app', sha256_cert_fingerprints: play },
    });
  }
  if (teste.length) {
    itens.push({
      relation: ['delegate_permission/common.handle_all_urls'],
      target: { namespace: 'android_app', package_name: 'com.linvuu.app.teste', sha256_cert_fingerprints: teste },
    });
  }
  return itens.length ? itens : null;
}

export function registrarAssetLinks(app: Express) {
  app.get('/.well-known/assetlinks.json', (_req, res) => {
    const dados = assetLinks();
    res.set('Cache-Control', 'no-store');
    // Nunca publicar fingerprint inventado para obter um 200.
    if (!dados) { res.status(503).json({ error: 'Certificado Android não configurado.' }); return; }
    res.json(dados);
  });
}
