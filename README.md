# Calculator

A browser calculator built with vanilla HTML, CSS, and JavaScript for [The Odin Project](https://www.theodinproject.com/lessons/foundations-calculator) Foundations course.

No `eval()`, no `new Function()` — all expression handling is written by hand.

## Features

- Basic arithmetic: add, subtract, multiply, divide
- Chained operations evaluate one pair at a time (`12 + 7 - 1 =` gives `18`)
- Repeated operator presses just swap the operator, no accidental evaluation
- `AC` clears everything and starts fresh
- Snarky divide-by-zero error that never crashes the calculator
- Long decimals are rounded so the display never overflows
- A new digit after a result starts a new calculation
- Decimal point with duplicate protection
- Backspace to undo the last input
- Sign toggle (`+/−`)
- Full keyboard support
- Accessible buttons and a live display

## Design

The UI is themed with [The Odin Project](https://www.theodinproject.com/)'s palette: deep slate backgrounds (`#101828`, `#1E2939`) paired with Odin gold (`#CE973E`, `#E3B261`, `#A9792B`). Operators and the equals key carry the gold accent, while digits and function keys stay in slate.

## Usage

Open `index.html` in your browser. That's it — no build step.

Or serve it locally:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `0`–`9` | Enter a digit |
| `.` or `,` | Decimal point |
| `+` `-` `*` `/` | Operator |
| `Enter` or `=` | Equals |
| `Backspace` | Delete last digit |
| `Esc` or `Delete` | Clear |
