// Langdruck per Touch für kit-tree-view und kit-ordner-ansicht: 500 ms halten, ohne den Finger mehr als 10px zu bewegen,
// wirkt wie ein Rechtsklick. Merkt sich außerdem die Zeigerart, damit ein Tippen (Touch) von einem Mausklick zu
// unterscheiden ist.
import { onBeforeUnmount } from 'vue'

export const LANGDRUCK_MS = 500
export const LANGDRUCK_TOLERANZ_PX = 10

export function useLangdruck() {
  let timer: ReturnType<typeof setTimeout> | null = null
  let startX = 0
  let startY = 0
  let zeigerArt = ''
  /** Seit dem letzten pointerdown hat ein Langdruck das Menü geöffnet. */
  let ausgeloest = false

  function abbrechen() {
    if (timer === null) return
    clearTimeout(timer)
    timer = null
  }

  /** pointerdown: startet den Langdruck nur bei Touch und nur, wenn es etwas auszulösen gibt. */
  function start(e: PointerEvent, ausloesen: ((x: number, y: number) => void) | undefined) {
    abbrechen()
    ausgeloest = false
    zeigerArt = e.pointerType
    if (e.pointerType !== 'touch' || !ausloesen) return
    startX = e.clientX
    startY = e.clientY
    timer = setTimeout(() => {
      timer = null
      ausgeloest = true
      ausloesen(startX, startY)
    }, LANGDRUCK_MS)
  }

  /** pointermove: mehr als 10px vom Startpunkt entfernt bricht ab. */
  function bewegt(e: PointerEvent) {
    if (timer === null) return
    if (Math.hypot(e.clientX - startX, e.clientY - startY) > LANGDRUCK_TOLERANZ_PX) abbrechen()
  }

  /**
   * contextmenu: Nach einem Langdruck (Android schickt danach noch ein contextmenu) → true, das Ereignis ist erledigt.
   * Kommt es vor dem Ablauf, übernimmt es das Öffnen und der Langdruck entfällt.
   */
  function kontextmenueErledigt(): boolean {
    abbrechen()
    return ausgeloest
  }

  /** Ein Klick war ein Tippen per Touch (kein Langdruck). */
  function istTippen(e: MouseEvent): boolean {
    if (ausgeloest) return false
    const art = (e as PointerEvent).pointerType || zeigerArt
    return art === 'touch'
  }

  onBeforeUnmount(abbrechen)

  return { start, bewegt, ende: abbrechen, kontextmenueErledigt, istTippen, istAusgeloest: () => ausgeloest }
}
