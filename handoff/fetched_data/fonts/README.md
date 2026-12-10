# Offline Fonts — Pen Fight

Downloaded from Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`) for offline bundling into `assets/fonts/`.

## Files

| File | Font Family | Style | Weight Range | Subset | Type | Google Fonts Version | Source URL |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `anybody-variable.woff2` | Anybody | normal | 100–900 (covers 700, 900) | latin | Variable (`.woff2`) | `v13` | `https://fonts.gstatic.com/s/anybody/v13/VuJudNvK2Ib2ppdWYq311GH32hxIv0sd5iDrWdQ.woff2` |
| `anybody-variable-italic.woff2` | Anybody | italic | 100–900 (covers 700, 900) | latin | Variable (`.woff2`) | `v13` | `https://fonts.gstatic.com/s/anybody/v13/VuJgdNvK2Ib2ppdWSKTHN4GOiYrmuF7VpPiuadbSQA.woff2` |
| `space-grotesk-variable.woff2` | Space Grotesk | normal | 300–700 (covers 400, 500, 700) | latin | Variable (`.woff2`) | `v22` | `https://fonts.gstatic.com/s/spacegrotesk/v22/V8mDoQDjQSkFtoMM3T6r8E7mPbF4Cw.woff2` |
| `OFL.txt` | Anybody + Space Grotesk | — | — | — | SIL Open Font License 1.1 | — | `https://raw.githubusercontent.com/google/fonts/main/ofl/anybody/OFL.txt` & `.../spacegrotesk/OFL.txt` |

## CSS `@font-face` Usage Reference

```css
@font-face {
  font-family: 'Anybody';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url('assets/fonts/anybody-variable.woff2') format('woff2');
}

@font-face {
  font-family: 'Anybody';
  font-style: italic;
  font-weight: 100 900;
  font-display: swap;
  src: url('assets/fonts/anybody-variable-italic.woff2') format('woff2');
}

@font-face {
  font-family: 'Space Grotesk';
  font-style: normal;
  font-weight: 300 700;
  font-display: swap;
  src: url('assets/fonts/space-grotesk-variable.woff2') format('woff2');
}
```
