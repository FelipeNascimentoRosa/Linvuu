import { useRef, useState } from 'react';
import { etapas, itens, orientar, proxima, revisao, sequencias, type Resposta } from '../lib/diagnosticoRusso';
import { whatsappUrl } from '../config/contato';

export default function DiagnosticoRusso() {
  const [modo, tela] = useState<'inicio' | 'questao' | 'pausa' | 'fim'>('inicio');
  const [historico, salvar] = useState<Resposta[]>([]);
  const [marcas, marcar] = useState<number[]>([]);
  const [feedback, mostrar] = useState<Resposta>();
  const topo = useRef<HTMLHeadingElement>(null);
  const retorno = useRef<HTMLDivElement>(null);
  const n = historico.length;
  const item = itens[n];
  const lacunas = revisao(historico);
  const { prioridade, pratica } = orientar(historico);
  const total = historico.filter(x => x === 'acerto').length;
  const completo = n === itens.length;
  const mensagem = whatsappUrl('Olá, Felipe! Fiz o diagnóstico de russo da Linvuu. ' +
    (prioridade ? 'Quero praticar ' + prioridade.tema.toLowerCase() : 'Quero praticar conversação') +
    '. Quais os horários da aula semanal de R$ 250 por mês?');
  function ir(tipo: typeof modo) {
    tela(tipo);
    marcar([]);
    mostrar(undefined);
    requestAnimationFrame(() => topo.current?.focus());
  }
  function responder(r: Resposta) {
    mostrar(r);
    requestAnimationFrame(() => retorno.current?.focus());
  }
  function avancar() {
    if (!feedback) return;
    const h = [...historico, feedback];
    salvar(h);
    const estado = proxima(h);
    ir(estado === 'seguir' ? 'questao' : estado);
  }
  const ordem = item && sequencias[item.tema];
  const titulo = modo === 'inicio' ? 'Por onde começar no russo?' : modo === 'questao' ?
    item.tarefa : modo === 'pausa' ? 'Vale consolidar esta etapa' : 'Seu plano de estudo';
  return <section id="diagnostico-russo" style={{ scrollMarginTop: 100 }} className="ru-diag" aria-labelledby="ru-tarefa">
    <small>{modo === 'questao' ? etapas[item.etapa] + ' · ' + (n + 1) + ' de ' + itens.length : 'Diagnóstico gratuito · A1 a B1'}</small>
    <h2 id="ru-tarefa" tabIndex={-1} ref={topo}>{titulo}</h2>
    {modo === 'inicio' && <>
      <p>Do alfabeto a uma consulta médica em russo. Resolva até {itens.length} desafios e descubra o que revisar nos guias da Linvuu. Sem cadastro.</p>
      <button className="btn btn-primary" onClick={() => ir('questao')}>Começar diagnóstico</button>
      <p><small>As respostas ficam só nesta página. A trilha orienta o estudo e não certifica nível ou fluência.</small></p>
    </>}
    {modo === 'questao' && <>
      <progress aria-label="Questões concluídas" value={n + Number(!!feedback)} max={itens.length}/>
      {item.frase && <p className="ru-enunciado" lang="ru">{item.frase}</p>}
      {item.montar && <p className="ru-enunciado" aria-live="polite"><span lang="ru">{marcas.map(i => item.opcoes[i]).join(' ')}</span> {marcas.length < ordem.length && '___'}</p>}
      <div className="ru-escolha">
        {item.opcoes.map((op, i) => <button key={op} disabled={!!feedback || marcas.includes(i) || !!item.montar && marcas.length >= ordem.length}
          aria-pressed={marcas.includes(i)} onClick={() => {
            marcar([...marcas, i]);
            if (!item.montar) responder(i === item.certa ? 'acerto' : 'erro');
          }}><span lang="ru">{op}</span>{marcas.includes(i) && ' •'}</button>)}
      </div>
      {!feedback && <>
        {item.montar && <>
          <button className="btn btn-primary" disabled={marcas.length !== ordem.length}
            onClick={() => responder(ordem.every((x, i) => marcas[i] === x) ? 'acerto' : 'erro')}>Conferir frase</button>
          <button className="ru-link" disabled={!marcas.length} onClick={() => marcar(marcas.slice(0, -1))}>Desfazer</button>
        </>}
        <button className="ru-link" onClick={() => responder('pulei')}>Ainda não sei</button>
        {n > 0 && <button className="ru-link" onClick={() => ir('fim')}>Ver resultado parcial</button>}
      </>}
      {feedback && <div className="ru-retorno" tabIndex={-1} ref={retorno}>
        <strong>{feedback === 'acerto' ? 'Você acertou' : feedback === 'erro' ? 'Vamos rever' : 'Para aprender'} · {item.tema}</strong>
        <p lang="ru">{item.montar ? ordem.map(i => item.opcoes[i]).join(' ') + '.' : item.frase ? item.frase.replace('___', item.opcoes[item.certa]) : item.opcoes[item.certa]}</p>
        <p>{item.motivo}</p>
        <button className="btn btn-primary" onClick={avancar}>{n + 1 === itens.length ? 'Ver meu plano' : 'Continuar'}</button>
      </div>}
    </>}
    {modo === 'pausa' && prioridade && <>
      <p>Você acertou menos de dois terços deste bloco. Comece por {prioridade.tema.toLowerCase()} ou continue para experimentar o próximo.</p>
      <button className="btn btn-primary" onClick={() => ir('fim')}>Ver meu plano</button>
      <button className="ru-link" onClick={() => ir('questao')}>Continuar para {etapas[item.etapa]}</button>
    </>}
    {modo === 'fim' && <>
      <p>{total} de {n} respostas corretas · {historico.filter(r => r === 'pulei').length} sem tentativa. {!completo && 'Resultado parcial. As questões restantes ainda não foram avaliadas.'}</p>
      {etapas.map((nome, i) => {
        const bloco = historico.filter((_, k) => itens[k].etapa === i);
        return <p className="ru-faixa" key={nome}><b>{nome}</b><span>{bloco.length ? bloco.filter(x => x === 'acerto').length + '/' + bloco.length + ' acertos' : 'Sem respostas'}</span></p>;
      })}
      {prioridade ? <>
        <h3>Comece por {prioridade.tema.toLowerCase()}</h3>
        <p>{prioridade.motivo}</p>
        <p><strong>Pratique agora. </strong>{pratica}</p>
        {prioridade.guia === 'alfabeto-russo' && <p><a href="/materiais-gratuitos/alfabeto-russo#ler-cirilico">Treinar letras com áudio →</a></p>}
        {/singular|plural/.test(prioridade.tema) && <p><a href="#casos-russos">Treinar singular e plural no simulador dos casos</a></p>}
        <a href={'/gramatica/ru/' + prioridade.guia}>Abrir guia de revisão →</a>
        <details><summary>Revisar erros e questões puladas ({lacunas.length})</summary>
          {lacunas.map(x => <p key={x.tema}><a href={'/gramatica/ru/' + x.guia}>{x.tema}</a> · {historico[itens.indexOf(x)] === 'pulei' ? 'Sem tentativa' : 'Rever'}<br/>{x.motivo}</p>)}
        </details>
      </> : <p>{completo ? 'Você acertou toda a amostra. Agora explique em russo por que perdeu o trem e como remarcou uma consulta, sem olhar os exemplos.' : 'Você acertou as questões respondidas. Continue para testar as próximas habilidades.'}</p>}
      <p><a href="#escuta-russo">Testar minha escuta sem ler a frase</a></p>
      {!completo && <button className="btn btn-primary" onClick={() => ir('questao')}>Retomar diagnóstico</button>}
      {mensagem && <p><a href={mensagem} target="_blank" rel="noopener noreferrer">Consultar horários com Felipe pelo WhatsApp</a></p>}
      <button className="ru-link" onClick={() => { salvar([]); ir('inicio'); }}>Recomeçar do zero</button>
    </>}
  </section>;
}
