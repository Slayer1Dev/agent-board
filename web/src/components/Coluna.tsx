import { useState } from 'react'
import type { Coluna as TColuna } from '../api'
import { dataDia, dataHoraCurta, t, tNome } from '../i18n'
import { Autor, DataHora, Projeto, projetoDoCard, tituloDoCard } from './Identidade'

type Props = {
  total: number
  filtrado: boolean
  autores: Record<string, string | null>
  coluna: TColuna
  arrastando: string | null
  aoArrastar: (id: string | null) => void
  aoSoltar: () => void
  aoAbrir: (id: string) => void
  /** Coluna à direita desta; null na última, onde não há para onde avançar. */
  proxima: { id: string; nome: string } | null
  aoMover: (id: string, colunaId: string) => void
  aoMenu: (id: string, x: number, y: number) => void
  aoAdicionar: (titulo: string) => void
}

export function Coluna({ coluna, total, filtrado, autores, arrastando, aoArrastar, aoSoltar, aoAbrir, proxima, aoMover, aoMenu, aoAdicionar }: Props) {
  const [sobre, setSobre] = useState(false)
  const [novo, setNovo] = useState('')
  const [abrindo, setAbrindo] = useState(false)

  function enviar(e: React.FormEvent) {
    e.preventDefault()
    const titulo = novo.trim()
    if (!titulo) return
    aoAdicionar(titulo)
    setNovo('')
    setAbrindo(false)
  }

  const estado = coluna.nome === 'Em andamento' ? 'andamento' : coluna.nome === 'Revisão' ? 'revisao' : coluna.nome === 'Concluído' ? 'concluido' : 'afazer'
  const dica = t({ andamento: 'Trabalho em curso', revisao: 'Para conferir', concluido: 'Entregas registradas', afazer: 'Próximos passos' }[estado])
  const nome = tNome(coluna.nome)

  return (
    <section
      className={`coluna coluna--${estado}${sobre ? ' coluna--alvo' : ''}`}
      onDragOver={(e) => {
        e.preventDefault()
        setSobre(true)
      }}
      onDragLeave={() => setSobre(false)}
      onDrop={() => {
        setSobre(false)
        aoSoltar()
      }}
      aria-label={nome}
    >
      <header className="coluna__topo">
        <div><h2 className="coluna__nome"><span className="coluna__sinal" aria-hidden="true" />{nome}</h2><p className="coluna__dica">{dica}</p></div>
        <span className="coluna__contagem">{coluna.cards.length}{filtrado && <small> / {total}</small>}</span>
      </header>

      {coluna.cards.length === 0 && (
        <p className="coluna__vazia">{sobre ? t('Soltar aqui') : filtrado ? t('Nenhum card corresponde aos filtros nesta etapa.') : t('Nenhum card nesta etapa.')}</p>
      )}

      <ul className="coluna__lista" hidden={coluna.cards.length === 0}>
        {coluna.cards.map((card) => (
          <li key={card.id}>
            <article
              className={`card${proxima ? ' card--avancavel' : ''}${arrastando === card.id ? ' card--arrastando' : ''}`}
              draggable
              onDragStart={() => aoArrastar(card.id)}
              onDragEnd={() => aoArrastar(null)}
              onClick={() => aoAbrir(card.id)}
              onContextMenu={(e) => {
                e.preventDefault()
                // Aberto pelo teclado, o evento vem sem posição: ancora no próprio card.
                const r = e.currentTarget.getBoundingClientRect()
                const semPonteiro = e.clientX === 0 && e.clientY === 0
                aoMenu(card.id, semPonteiro ? r.left + 24 : e.clientX, semPonteiro ? r.top + 24 : e.clientY)
              }}
              onKeyDown={(e) => {
                // Teclas do botão de avançar não devem abrir o card.
                if (e.target !== e.currentTarget) return
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  aoAbrir(card.id)
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={t('Abrir {titulo}', { titulo: card.titulo })}
            >
              {proxima && (
                <button
                  type="button"
                  className="card__avancar"
                  title={t('Mover para {coluna}', { coluna: tNome(proxima.nome) })}
                  aria-label={t('Mover para {coluna}', { coluna: tNome(proxima.nome) })}
                  onClick={(e) => {
                    e.stopPropagation()
                    aoMover(card.id, proxima.id)
                  }}
                >
                  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                    <path d={proxima.nome === 'Concluído' ? 'M2 5.2 4.2 7.4 8 3' : 'M2 5h6M5.5 2.5 8 5 5.5 7.5'} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              )}
              <p className="card__titulo">{tituloDoCard(card)}</p>
              {card.repeticao && <p className="lembrete-estado">↻ {card.repeticao.estado === 'ativa' ? t('Próxima: {data}', { data: dataDia(card.repeticao.proxima) }) : t(card.repeticao.estado)}</p>}
              {card.lembrete_em && card.lembrete_estado !== 'feito' && <p className={`lembrete-estado lembrete-estado--${card.lembrete_estado}`}>◷ {card.lembrete_estado === 'hoje' ? t('Vence hoje') : card.lembrete_estado === 'atrasado' ? t('Atrasado') : t('Lembrete futuro')} · {dataHoraCurta(card.lembrete_em)}</p>}
              {!!card.tags?.length && <div className="tags">{card.tags.map(tag => <span className="tag" key={tag.id} style={{ borderColor: tag.cor }}>{tag.nome}</span>)}</div>}
              <div className="card__rodape"><Projeto nome={projetoDoCard(card)} />{card.id in autores ? <Autor nome={autores[card.id]} /> : <span className="card__autoria-carregando">{t('Carregando autoria…')}</span>}<DataHora valor={card.atualizado_em} curta /></div>
            </article>
          </li>
        ))}
      </ul>

      {abrindo ? (
        <form className="novo" onSubmit={enviar}>
          <textarea
            className="novo__campo"
            value={novo}
            onChange={(e) => setNovo(e.target.value)}
            placeholder={t('Título do card')}
            aria-label={t('Título do card')}
            rows={2}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) enviar(e)
              if (e.key === 'Escape') setAbrindo(false)
            }}
          />
          <div className="novo__acoes">
            <button className="btn btn--primario" type="submit">
              {t('Adicionar')}
            </button>
            <button className="btn" type="button" onClick={() => setAbrindo(false)}>
              {t('Cancelar')}
            </button>
          </div>
        </form>
      ) : (
        <button className="coluna__add" type="button" onClick={() => setAbrindo(true)}>
          {t('+ Adicionar card')}
        </button>
      )}
    </section>
  )
}
