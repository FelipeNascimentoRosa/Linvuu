import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { createServer } from 'vite';

// Renderiza os componentes reais; não depende de login, dados de alunos nem serviços externos.
(globalThis as any).window = { history: { state: { idx: 0 } }, location: { pathname: '/', origin: 'http://localhost' }, innerWidth: 1200 };
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  // No navegador o catálogo de aulas é carregado antes da primeira tela (main.tsx → carregarTraducoes); aqui faz o mesmo antes de renderizar.
  await (await vite.ssrLoadModule('/src/lib/content.ts')).carregarIndice();
  const { AuthProvider } = await vite.ssrLoadModule('/src/lib/AuthContext.tsx');
  const { default: Curso } = await vite.ssrLoadModule('/src/pages/Curso.tsx');
  const { default: Dia } = await vite.ssrLoadModule('/src/pages/Dia.tsx');
  const render = (p: string, pattern: string, component: any) => renderToStaticMarkup(
    h(MemoryRouter, { initialEntries: [p] }, h(AuthProvider, null,
      h(Routes, null, h(Route, { path: pattern, element: h(component) })))));
  for (const id of ['en', 'es', 'de', 'fr', 'it', 'ru']) {
    for (const [p, pattern, component] of [[`/curso/${id}`, '/curso/:id', Curso], [`/curso/${id}/dia/1`, '/curso/:id/dia/:n', Dia], [`/curso/${id}/dia/9`, '/curso/:id/dia/:n', Dia]] as const) {
      const html = render(p, pattern, component);
      const links = [...html.matchAll(new RegExp(`href="/curso/${id}/dia/(\\d+)"`, 'g'))].map(m => Number(m[1]));
      if (!p.endsWith('/dia/9')) assert.ok(links.length > 0, `amostras continuam acessíveis em ${p}`);
      assert.ok(links.every(n => n <= 8), `nenhum href pago anônimo em ${p}`);
      if (!p.endsWith('/dia/1')) assert.ok(html.includes('href="/assinatura"'), `sessões pagas encaminham para a oferta em ${p}`);
    }
  }
  const { default: Duvida } = await vite.ssrLoadModule('/src/pages/Duvida.tsx');
  const { DUVIDAS, caminhoDuvida, duvidaParaHtml, acaoDaAulaDeDuvida } = await vite.ssrLoadModule('/src/lib/duvidas.ts');
  assert.deepEqual(DUVIDAS.map((x: { aula: { dia: number } }) => x.aula.dia).sort((a: number, b: number) => a - b), [9, 31, 117]);
  for (const x of DUVIDAS) {
    const origem = caminhoDuvida(x);
    const sessao = `/curso/${x.idioma}/dia/${x.aula.dia}`;
    for (const html of [duvidaParaHtml(x), render(origem, '/gramatica/:id/:slug', Duvida)]) {
      assert.ok(/<a\b[^>]*\bhref="\/assinatura"[^>]*>Ver planos de assinatura<\/a>/.test(html), origem);
      assert.ok(!html.includes(`href="${sessao}"`), origem);
      assert.ok(html.includes(`href="/curso/${x.idioma}/dia/1"`), origem);
    }
    for (const [temConta, nativo] of [[true, false], [false, true]]) {
      assert.deepEqual(acaoDaAulaDeDuvida(x, temConta, nativo), { caminho: sessao, rotulo: `Ir para a aula ${x.aula.n}` });
    }
  }
  console.log('3 dúvidas: fallback e React público sem href pago; conta e APK conservam a sessão.');
  console.log('18 páginas React reais: cursos e trilhas preservam amostras e não expõem hrefs pagos para visitantes.');
} finally {
  await vite.close();
  delete (globalThis as any).window;
}
