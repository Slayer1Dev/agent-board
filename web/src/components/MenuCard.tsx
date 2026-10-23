import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import type { Coluna } from '../api'
import { t, tNome } from '../i18n'

type Props = {
  x: number
  y: number
  colunas: Coluna[]
  colunaAtual: string
  aoFechar: () => void
  aoAbrir: () => void
  aoMover: (colunaId: string) => void
  aoArquivar: () => void
}

/** Menu do botão direito sobre um card. Fecha ao clicar fora, com Esc, ao rolar e ao perder a janela. */
export function MenuCard({ x, y, colunas, colunaAtual, aoFechar, aoAbrir, aoMover, aoArquivar }: Props) {
  const raiz = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ left: x, top: y })

  // Mede depois de desenhar: perto da borda o menu abriria para fora da janela.
  useLayoutEffect(() => {
    const el = raiz.current
    if (!el) return
    const r = el.getBoundingClientRect()
    setPos({ left: Math.max(8, Math.min(x, innerWidth - r.width - 8)), top: Math.max(8, Math.min(y, innerHeight - r.height - 8)) })
    el.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus()
  }, [x, y])

  useEffect(() => {
    const fora = (e: Event) => { if (!raiz.current?.contains(e.target as Node)) aoFechar() }
    // Captura antes do painel do card: Esc fecha só o que está por cima.
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); aoFechar() } }
    document.addEventListener('pointerdown', fora)
    document.addEventListener('scroll', fora, true)
    document.addEventListener('keydown', tecla, true)
    window.addEventListener('resize', aoFechar)
    window.addEventListener('blur', aoFechar)
    return () => {
      document.removeEventListener('pointerdown', fora)
      document.removeEventListener('scroll', fora, true)
      document.removeEventListener('keydown', tecla, true)
      window.removeEventListener('resize', aoFechar)
      window.removeEventListener('blur', aoFechar)
    }
  }, [aoFechar])

  function teclas(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Tab') { aoFechar(); return }
    const itens = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')]
    const atual = itens.indexOf(e.target as HTMLButtonElement)
    const destino = e.key === 'ArrowDown' ? (atual + 1) % itens.length
      : e.key === 'ArrowUp' ? (atual - 1 + itens.length) % itens.length
      : e.key === 'Home' ? 0 : e.key === 'End' ? itens.length - 1 : -1
    if (destino < 0) return
    e.preventDefault()
    itens[destino]?.focus()
  }

  const fazer = (acao: () => void) => () => { aoFechar(); acao() }
  const indice = colunas.findIndex(c => c.id === colunaAtual)

  return (
    <div ref={raiz} className="menu__lista menu-card" role="menu" aria-label={t('Ações do card')} style={pos} onKeyDown={teclas} onContextMenu={e => e.preventDefault()}>
      <button role="menuitem" className="menu__item" onClick={fazer(aoAbrir)}>{t('Abrir card')}</button>
      <div className="menu__separador" role="separator" />
      {colunas.map((c, i) => c.id !== colunaAtual && (
        <button role="menuitem" className="menu__item" key={c.id} onClick={fazer(() => aoMover(c.id))}>
          <span>{t('Mover para {coluna}', { coluna: tNome(c.nome) })}</span>
          {i === indice + 1 && <kbd aria-hidden="true">→</kbd>}
        </button>
      ))}
      <div className="menu__separador" role="separator" />
      <button role="menuitem" className="menu__item" onClick={fazer(aoArquivar)}>{t('Arquivar card')}</button>
    </div>
  )
}
