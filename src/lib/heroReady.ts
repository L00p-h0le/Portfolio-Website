/**
 * "The hero name has landed": set once, when the name's entrance first comes to
 * rest (or straight away with reduced motion). Things that wait for the name,
 * like the navbar, subscribe with onHeroReady.
 */
let ready = false
const waiting = new Set<() => void>()

export function markHeroReady() {
  if (ready) return
  ready = true
  waiting.forEach((fn) => fn())
  waiting.clear()
}

/** Run `fn` once the hero is ready (now, if it already is). Returns an unsubscribe. */
export function onHeroReady(fn: () => void): () => void {
  if (ready) {
    fn()
    return () => {}
  }
  waiting.add(fn)
  return () => void waiting.delete(fn)
}
