# Changelog

## Unreleased

### New

- Shared settings: list your own components once in `settings['native-a11y']` (`touchables`, `textComponents`, `iconComponents`) instead of in every rule's options. Rule options are merged with them ([#22](https://github.com/imssurya/eslint-plugin-native-a11y/pull/22), thanks @monishak23).
- New rule `no-hint-repeats-label`: an `accessibilityHint` that repeats the label makes screen readers say the same word twice and still not explain what the control does (WCAG 2.4.6). In `recommended` ([#26](https://github.com/imssurya/eslint-plugin-native-a11y/pull/26), thanks @DYYKARE).
- New rule `text-input-has-label`: a `TextInput` needs a label, and a placeholder isn't one (WCAG 3.3.2, 4.1.2). In `strict` ([#25](https://github.com/imssurya/eslint-plugin-native-a11y/pull/25), thanks @DYYKARE).
- New rule `touch-target-size`: a touchable whose `width` or `height` (inline or in a same-file `StyleSheet`) is below 24 needs a `hitSlop` that makes up the difference; the `minimumSize` option sets a stricter 44 or 48 (WCAG 2.5.8). In `strict` ([#10](https://github.com/imssurya/eslint-plugin-native-a11y/issues/10)).

## 0.2.0 (2026-12-06)

The first release with outside contributions: thank you, @dipesh-singh07 and @sakshi5925.

### New

- New rule `has-valid-accessibility-language`: `accessibilityLanguage` must be a well-formed BCP 47 tag, so VoiceOver uses the right voice (WCAG 3.1.2). In `recommended` ([#15](https://github.com/imssurya/eslint-plugin-native-a11y/pull/15), thanks @sakshi5925).
- `has-accessible-name` checks React Native's `Switch` and `Slider`, which need a label even without an `onPress` ([#14](https://github.com/imssurya/eslint-plugin-native-a11y/pull/14), thanks @dipesh-singh07). Their message asks for a label, since a switch has no text inside it. Your own components named `Switch` or `Slider` aren't checked unless you list them in `touchables`.

## 0.1.0 (2026-12-06)

First release. A drop-in successor to eslint-plugin-react-native-a11y 3.5.1.

### Compatibility

- All 14 rules of eslint-plugin-react-native-a11y, with the same names, options and messages. Its full test suite (209 cases) passes unchanged.
- The `basic`, `ios`, `android` and `all` configs, with the same rules, for `.eslintrc`; flat versions under `flat/*`.
- ESLint 8.57+, 9 and 10; Oxlint 1.x through JS plugins.

### New

- `has-accessible-name`: touchables and interactive roles need a name (WCAG 4.1.2).
- `has-valid-aria-props`: `aria-*` props React Native supports, and their value types.
- `no-disabled-font-scaling`: no `allowFontScaling={false}`, no `maxFontSizeMultiplier` below 2 (WCAG 1.4.4).
- `no-test-id-as-label`: `testID` isn't reused as the spoken label.
- `recommended` and `strict` configs (flat and `-legacy`).
- `has-valid-accessibility-role` checks the `role` prop and knows the roles React Native added since 2022.
- `aria-label`, `aria-labelledby` and `accessibilityLabelledBy` count as labels.

### Fixed

- `has-valid-accessibility-actions` no longer crashes on actions built with spreads (FormidableLabs/eslint-plugin-react-native-a11y#169).
- `has-valid-accessibility-ignores-invert-colors` reads imports from the syntax tree, so double quotes and multi-line imports work.
- `has-valid-accessibility-descriptors` offers its edit as a suggestion instead of an autofix.
- `has-valid-accessibility-descriptors` skips elements hidden from screen readers on both platforms.
- `role` is only checked (and only makes an element interactive in `has-accessible-name`) on React Native's own components and configured touchables; a custom component's `role` prop can mean something else. Found by linting a production app.
