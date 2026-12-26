# Plano 30 — lote 02

Estado: implementação em andamento, ainda não publicada.

Escopo: impedir conteúdo pago em artefatos públicos, identificar PDFs com licença sem dados pessoais, manter autorização antes do R2 e verificar o histórico por segredos. Arquivos previstos: server/livros-pdf.ts, server/billing.ts, novo módulo de licença/rodapé, scripts de preparo e isolamento, .gitleaks.toml e teste/CI aplicável.

Os sete PDFs têm de 217 a 470 páginas. Para preservar streaming/Range e o limite de memória do Worker, o preparo editorial será feito fora da requisição. A licença será aplicada por atualização incremental ao documento, sem carregar o livro inteiro no servidor. Originais do R2 serão preservados; bases preparadas terão chaves novas.

O GitHub principal permanece público por instrução de Felipe. Há aulas pagas versionadas. Este lote não pode afirmar proteção dessas fontes públicas nem ausência de cópias anteriores. Não reescrever histórico nem rotacionar credenciais sem evidência e autorização específica quando necessária.

Critérios: autorização antes de consultar R2; licença individual sem UID/e-mail no PDF; sete livros legíveis; Range/HEAD corretos; pacote público sem sessões pagas, capítulos pagos, PDFs integrais ou áudios privados; testes locais/remotos e publicação registrados separadamente.
