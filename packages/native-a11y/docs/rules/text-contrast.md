# `text-contrast`

Text colour has a contrast ratio of at least 4.5:1 against its background, or 3:1 for large text.

## Why

Low-contrast text is hard to read with low vision, in sunlight or on a dim screen. WCAG 2.2 asks for 4.5:1, and 3:1 for large text.

**WCAG:** [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum)

## How it decides

Tests don't render pixels, so the rule only trusts values it can read, and stays silent about anything else:

- **Colours** are read from `style` as literals: `#rgb`, `#rrggbb`, `rgb(r, g, b)` or a CSS colour name. Alpha (`#rrggbbaa`, `rgba()`), `transparent`, `hsl()`, `PlatformColor` and other objects are skipped.
- **Background** is the `backgroundColor` of the text or its nearest ancestor that sets one. If that one can't be read, nothing further up is tried. Between the text and that background, the rule stays silent if something may be painted over it: an `Image` (`ImageBackground` renders one), an absolutely positioned view next to the text's branch, or any native view that is not a view, scroll view or `Text` (a gradient or blur view, for example).
- **Text colour, size and weight** are the text's own, or inherited from the enclosing `Text` elements as in React Native. A `Text` with no text of its own (only nested `Text`) is not checked; its children are.
- **Large text** is `fontSize` of 24 or more, or 18.66 or more with `fontWeight` `'bold'` or 700+. These are WCAG's 18pt and 14pt bold, taking one point as one dp (React Native's unit). If no enclosing `Text` sets `fontSize`, React Native's default of 14 applies, so 4.5:1 is required. If `fontSize` is set but isn't a number, the text may be large, so only a ratio below 3:1 is reported.
- **Skipped** when the text or any ancestor, up to the root, has `opacity` other than 1 or is disabled (`aria-disabled`, `accessibilityState.disabled`): WCAG exempts inactive controls, and opacity changes the colour that is shown.

Other exceptions in WCAG, such as decorative text and logotypes, can't be detected: turn the rule off for those screens, or for the whole test.

## Examples

Reported:

```jsx
<View style={{ backgroundColor: '#ffffff' }}>
  <Text style={{ color: '#999999' }}>Total</Text>
</View>
```

Accepted:

```jsx
<View style={{ backgroundColor: '#ffffff' }}>
  <Text style={{ color: '#595959' }}>Total</Text>
</View>
```
