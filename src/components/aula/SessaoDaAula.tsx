/** Escolhe o player da sessão: o roteiro em ciclos nas aulas que já o adotam (hoje a Aula 1), o player clássico nas demais. */
import type { ComponentProps } from 'react';
import { usaCiclos } from '../../lib/aula/roteiro';
import { Sessao as SessaoClassica } from '../Sessao';
import { SessaoCiclos } from './SessaoCiclos';

type Props = ComponentProps<typeof SessaoClassica> & { sessoesDaAula?: number };

export function Sessao(props: Props) {
  return usaCiclos(props.aula) && !props.compacta ? <SessaoCiclos {...props} /> : <SessaoClassica {...props} />;
}
