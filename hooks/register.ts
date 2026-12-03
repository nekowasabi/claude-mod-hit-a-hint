import type { Engine, Register } from 'claude-code'

type Target = { label: string; offset: number }
type Mode =
  | { kind: 'normal' }
  | { kind: 'hinting'; text: string; targets: Target[]; typed: string }

type CharClass = 'space' | 'punct' | 'hira' | 'kata' | 'kanji' | 'alnum' | 'other'

function charClass(c: string): CharClass {
  if (/\s/.test(c)) return 'space'
  if (/[\u3041-\u309f]/.test(c)) return 'hira'
  if (/[\u30a0-\u30ff\uff66-\uff9f]/.test(c)) return 'kata'
  if (/[\u4e00-\u9fff\u3400-\u4dbf\u3005\u3006]/.test(c)) return 'kanji'
  if (/[0-9A-Za-z\uff10-\uff19\uff21-\uff3a\uff41-\uff5a_]/.test(c)) return 'alnum'
  if (/[\u3000-\u303f\uff01-\uff0f\uff1a-\uff20\uff3b-\uff40\uff5b-\uff65!-\/:-@\[-`{-~]/.test(c)) return 'punct'
  return 'other'
}

// Jump targets: English word starts, and Japanese phrase (bunsetsu) starts approximated by script changes.
// A target starts after a space or punctuation, or where kanji, katakana or alphanumerics begin a new run.
// Hiragana never starts a target mid-run, so particles and okurigana stay with the word before them.
export function wordStarts(text: string): number[] {
  const out: number[] = []
  for (let i = 0; i < text.length; i++) {
    const c = charClass(text[i])
    if (c === 'space' || c === 'punct') continue
    const p = i === 0 ? 'space' : charClass(text[i - 1])
    const afterBreak = p === 'space' || p === 'punct'
    const newRun = c !== 'hira' && c !== p
    if (afterBreak || newRun) out.push(i)
  }
  return out
}

// Prefix-free labels: single letters up to 26 targets, otherwise letter+digit for every target.
export const labelsFor = (n: number): string[] => {
  const letters = 'abcdefghijklmnopqrstuvwxyz'
  if (n <= letters.length) return [...letters.slice(0, n)]
  const out: string[] = []
  for (const l of letters) for (const d of '123456789') out.push(l + d)
  return out.slice(0, n)
}

const isTrigger = (e: { key: string; ctrl?: true }) => e.ctrl === true && (e.key === ']' || e.key === '5')

function paint($: Engine, text: string, targets: Target[], typed: string) {
  return $.prompt.paint({
    text,
    decorations: targets
      .filter(t => t.label.startsWith(typed))
      .map(t => ({ start: t.offset, end: t.offset, virtualText: t.label, color: 'warning' as const, bold: true })),
  })
}

export const register: Register = on => {
  let mode: Mode = { kind: 'normal' }

  on('ui.key', { component: 'Prompt' }, ($, e, next) => {
    if (mode.kind === 'normal') {
      if (!isTrigger(e)) return next(e)
      // The ui.key answer must come within 50 ms, so take the key now and draw afterwards.
      void (async () => {
        const box = await $.prompt.read()
        const offsets = wordStarts(box.text)
        if (offsets.length === 0) return
        const labels = labelsFor(offsets.length)
        // shortcut: past 234 targets the rest get no label; page through them if drafts grow that long.
        const targets = offsets.slice(0, labels.length).map((offset, i) => ({ label: labels[i], offset }))
        mode = { kind: 'hinting', text: box.text, targets, typed: '' }
        await paint($, box.text, targets, '')
      })()
      return {}
    }

    const m = mode
    if (e.key === 'escape') {
      mode = { kind: 'normal' }
      void $.prompt.paint({ text: m.text, decorations: [] })
      return {}
    }
    const typed = m.typed + e.key
    const hit = m.targets.find(t => t.label === typed)
    if (hit) {
      mode = { kind: 'normal' }
      void (async () => {
        await $.prompt.fill({ text: m.text, cursor: hit.offset })
        await $.prompt.paint({ text: m.text, decorations: [] })
      })()
      return {}
    }
    if (e.key.length === 1 && m.targets.some(t => t.label.startsWith(typed))) {
      mode = { ...m, typed }
      void paint($, m.text, m.targets, typed)
    }
    // Any other key while hinting is swallowed: no edit, no submit.
    return {}
  })
}
