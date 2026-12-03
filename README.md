# claude-mod-hit-a-hint

A Claude Code mod that brings Hit-a-Hint style jumps to the prompt box. Press Ctrl+] and every word start gets a short label; type the label and the caret moves there. Esc closes the labels without changing the draft.

- English: a label on each word start.
- Japanese: a label on each phrase start, found where kanji, katakana or alphanumerics begin, or after a space or punctuation (今日は｜雨が｜降った).
- Up to 26 targets get one letter; more get a letter and a digit (a1, b2, ...).
- While labels are shown, other keys (Enter, Backspace, other characters) do nothing, so the draft is never edited or sent by mistake.

## Requirements

Terminal (CLI) Claude Code only. The mod reads keys typed in the prompt box through `ui.key`, which Claude Code raises only in the terminal, so it does nothing in the desktop app, VS Code or mobile.

## Install

At the prompt of a terminal session:

```
/plugin install prompt-hint-jump --marketplace nekowasabi/claude-mod-hit-a-hint
```

Answer `y` to add the marketplace, then pick a scope.

From a shell:

```
claude plugin install prompt-hint-jump --marketplace nekowasabi/claude-mod-hit-a-hint
```

## Use

1. Type a draft in the prompt box.
2. Press Ctrl+] to show the labels.
3. Type a label to move the caret, or press Esc to close the labels.