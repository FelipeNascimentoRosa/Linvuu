import { useEffect, useMemo, useRef, useState } from 'react';
import { LOCALE } from '../i18n';
import { useAuth } from '../lib/AuthContext';
import {
  codigoCertificado,
  gerarSvgCertificado,
  resumoCertificados,
  type GrupoCertificado,
  type NivelCertificado,
  type ProgressoNivelCertificado,
} from '../lib/certificado';
import s from './CertificadoNivel.module.css';

interface Props {
  cursoId: string;
  idiomaNome: string;
  grupos: GrupoCertificado[];
  feitos: ReadonlySet<number>;
}

export function CertificadoNivel({ cursoId, idiomaNome, grupos, feitos }: Props) {
  const { usuario } = useAuth();
  const ehEn = LOCALE.codigo !== 'pt-BR';
  const locale = ehEn ? 'en' : 'pt-BR';
  const niveis = useMemo(() => resumoCertificados(grupos, feitos), [grupos, feitos]);

  const [abertoNivel, setAbertoNivel] = useState<NivelCertificado | null>(null);
  const [nomeAluno, setNomeAluno] = useState('');
  const [erroNome, setErroNome] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);

  const ativo: ProgressoNivelCertificado | undefined = useMemo(
    () => niveis.find((n) => n.nivel === abertoNivel),
    [niveis, abertoNivel],
  );

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (abertoNivel && !d.open) d.showModal();
    if (!abertoNivel && d.open) d.close();
  }, [abertoNivel]);

  const abrir = (nivel: NivelCertificado) => {
    if (!nomeAluno.trim() && usuario?.nome) setNomeAluno(usuario.nome);
    setErroNome('');
    setAbertoNivel(nivel);
  };

  const hojeISO = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const dataTexto = useMemo(
    () =>
      new Date(`${hojeISO}T12:00:00Z`).toLocaleDateString(ehEn ? 'en-US' : 'pt-BR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }),
    [ehEn, hojeISO],
  );

  const nomeParaDocumento = nomeAluno.trim() || (ehEn ? 'Student Name' : 'Seu nome completo');
  const codigo = useMemo(
    () => (ativo ? codigoCertificado(cursoId, ativo.nivel, nomeParaDocumento, hojeISO) : ''),
    [ativo, cursoId, nomeParaDocumento, hojeISO],
  );

  const svgMarkup = useMemo(() => {
    if (!ativo) return '';
    return gerarSvgCertificado({
      nome: nomeParaDocumento,
      cursoId,
      idiomaNome,
      nivel: ativo.nivel,
      aulas: ativo.aulas,
      horas: ativo.horasEstimadas,
      dataTexto,
      codigo,
      locale,
    });
  }, [ativo, codigo, cursoId, dataTexto, idiomaNome, locale, nomeParaDocumento]);

  const previaSrc = useMemo(
    () => (svgMarkup ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}` : ''),
    [svgMarkup],
  );

  const validarNome = () => {
    const limpo = nomeAluno.trim();
    if (limpo.length < 3 || limpo.length > 100) {
      setErroNome(
        ehEn
          ? 'Enter your full name (between 3 and 100 characters) before generating.'
          : 'Informe seu nome completo (entre 3 e 100 caracteres) antes de gerar.',
      );
      return false;
    }
    setErroNome('');
    return true;
  };

  const baixarSvg = () => {
    if (!ativo || !svgMarkup || !validarNome()) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `linvuu-certificado-${cursoId}-${ativo.nivel.toLowerCase()}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const imprimirPdf = () => {
    if (!validarNome()) return;
    window.print();
  };

  if (niveis.length === 0) return null;

  return (
    <section className={s.secao} id="certificados" aria-labelledby="cert-sec-title">
      <div className={s.cabecalho}>
        <h2 id="cert-sec-title" className="pagina-h2">
          {ehEn ? 'Completion certificates by level' : 'Certificados de conclusão por nível'}
        </h2>
        <p className={s.subtitulo}>
          {ehEn
            ? 'Finish 100% of the sessions in a level to generate your printable certificate (SVG & PDF). Free completion certificate issued by Linvuu — not an official certification.'
            : 'Conclua 100% das sessões de um nível para emitir o certificado imprimível (SVG e PDF). Certificado de conclusão livre emitido pela Linvuu — não é certificação oficial nem substitui exames de proficiência.'}
        </p>
      </div>

      <div className={s.grade}>
        {niveis.map((item) => {
          const faltam = Math.max(0, item.sessoesTotal - item.sessoesFeitas);
          return (
            <article key={item.nivel} className={`${s.cartao} ${item.concluido ? s.cartaoPronto : ''}`}>
              <div>
                <div className={s.topoCartao}>
                  <span className={s.nivelTitulo}>{item.nivel}</span>
                  <span className={item.concluido ? s.seloPronto : s.seloPendente}>
                    {item.concluido
                      ? ehEn
                        ? 'Ready to issue'
                        : 'Liberado'
                      : ehEn
                        ? `${faltam} left`
                        : faltam === 1
                          ? 'Falta 1 sessão'
                          : `Faltam ${faltam} sessões`}
                  </span>
                </div>
                <p className={s.meta}>
                  {ehEn
                    ? `${item.sessoesFeitas} of ${item.sessoesTotal} sessions (${item.aulas} lessons · ~${item.horasEstimadas}h)`
                    : `${item.sessoesFeitas} de ${item.sessoesTotal} sessões (${item.aulas} aulas · ~${item.horasEstimadas}h)`}
                </p>
              </div>
              <progress
                className={s.barra}
                max={item.sessoesTotal}
                value={item.sessoesFeitas}
                aria-label={
                  ehEn
                    ? `Progress in level ${item.nivel}: ${item.sessoesFeitas} of ${item.sessoesTotal} sessions`
                    : `Progresso no nível ${item.nivel}: ${item.sessoesFeitas} de ${item.sessoesTotal} sessões`
                }
              />
              {item.concluido && (
                <button type="button" className={s.emitirBtn} onClick={() => abrir(item.nivel)}>
                  {ehEn ? `Issue ${item.nivel} certificate` : `Emitir certificado ${item.nivel}`}
                </button>
              )}
            </article>
          );
        })}
      </div>

      <dialog
        ref={dialogRef}
        className={s.modal}
        onClose={() => setAbertoNivel(null)}
        aria-labelledby="cert-modal-title"
      >
        {ativo && (
          <div className={s.corpoModal}>
            <div className={s.topoModal}>
              <h3 id="cert-modal-title">
                {ehEn
                  ? `${idiomaNome} certificate · Level ${ativo.nivel}`
                  : `Certificado de ${idiomaNome} · Nível ${ativo.nivel}`}
              </h3>
              <button
                type="button"
                className={s.fechar}
                aria-label={ehEn ? 'Close certificate dialog' : 'Fechar janela do certificado'}
                onClick={() => setAbertoNivel(null)}
              >
                ✕
              </button>
            </div>

            <div className={s.campo}>
              <label htmlFor="cert-nome-input">
                {ehEn ? 'Full name on certificate' : 'Nome completo no certificado'}
              </label>
              <input
                id="cert-nome-input"
                type="text"
                maxLength={100}
                value={nomeAluno}
                placeholder={ehEn ? 'e.g., Maria Silva' : 'Ex.: Maria da Silva'}
                onChange={(e) => {
                  setNomeAluno(e.target.value);
                  if (erroNome) setErroNome('');
                }}
              />
            </div>

            {erroNome && (
              <p className={s.erro} role="alert">
                {erroNome}
              </p>
            )}

            {previaSrc && (
              <div className={s.previa}>
                <img
                  className={s.previaImg}
                  src={previaSrc}
                  alt={
                    ehEn
                      ? `Preview of Linvuu ${idiomaNome} ${ativo.nivel} certificate`
                      : `Prévia do certificado Linvuu de ${idiomaNome} nível ${ativo.nivel}`
                  }
                  width={1122}
                  height={794}
                />
              </div>
            )}

            <div className={s.acoesModal}>
              <button type="button" className={s.emitirBtn} onClick={baixarSvg}>
                {ehEn ? 'Download certificate (SVG)' : 'Baixar certificado (SVG)'}
              </button>
              <button type="button" className={s.acaoSecundaria} onClick={imprimirPdf}>
                {ehEn ? 'Print / Save PDF' : 'Imprimir / Salvar PDF'}
              </button>
            </div>

            <p className={s.nota}>
              {ehEn
                ? `Code ${codigo}. Free course completion certificate issued by Linvuu (not an official diploma).`
                : `Registro ${codigo}. Certificado de conclusão livre emitido pela Linvuu (não equivale a certificação oficial).`}
            </p>
          </div>
        )}
      </dialog>
    </section>
  );
}
