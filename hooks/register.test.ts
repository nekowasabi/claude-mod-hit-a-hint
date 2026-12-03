import { describe, expect, test } from 'claude-code/testing'

import { labelsFor, wordStarts } from './register'

const heads = (s: string) => wordStarts(s).map(i => s.slice(i, i + 2))

describe('wordStarts', () => {
  test('english words', async () => {
    expect(wordStarts('alpha beta gamma')).toEqual([0, 6, 11])
  })
  test('japanese phrases start at kanji or katakana after kana', async () => {
    expect(heads('今日は雨が降った')).toEqual(['今日', '雨が', '降っ'])
    expect(heads('テストを実行して、結果を見る')).toEqual(['テス', '実行', '結果', '見る'])
  })
  test('mixed scripts and punctuation', async () => {
    expect(heads('Claude CodeのMod機能を使う。次に「確認」する')).toEqual(['Cl', 'Co', 'Mo', '機能', '使う', '次に', '確認', 'する'])
  })
  test('labels stay prefix-free', async () => {
    const l = labelsFor(30)
    for (const a of l) for (const b of l) if (a !== b) expect(b.startsWith(a)).toBe(false)
  })
})
