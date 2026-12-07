# eslint-plugin-native-a11y

Accessibility lint rules for React Native and Expo apps, for **ESLint 8, 9 and 10** and **Oxlint**.

It is a maintained, drop-in successor to [eslint-plugin-react-native-a11y](https://github.com/FormidableLabs/eslint-plugin-react-native-a11y), which has had no release since November 2024. Every one of that plugin's 209 test cases passes here unchanged (see [tests/compat](tests/compat)). On top of that it adds:

- **ESLint 9 and 10 flat config**, and the same rules in **Oxlint** through its JS plugins.
- **React Native 0.71+ props**: `role` and the `aria-*` props are checked, and `aria-label` counts as a label.
- **New rules** for the bugs that most often reach users: buttons with no accessible name, text that can't grow with the system font size, and test IDs read aloud as labels.
- Crash fixes, and no autofix that silences a rule without fixing the problem.

Every rule maps to a WCAG success criterion, so the results help with the European Accessibility Act and the US ADA Title II rule, which both point at WCAG.

## Install

```sh
npm install --save-dev eslint-plugin-native-a11y
```

### ESLint 9 and 10 (flat config)

```js
// eslint.config.js
import nativeA11y from 'eslint-plugin-native-a11y';

export default [
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    ...nativeA11y.configs.recommended,
  },
];
```

### ESLint 8 (`.eslintrc`)

```json
{
  "extends": ["plugin:native-a11y/recommended-legacy"]
}
```

### Oxlint

```json
// .oxlintrc.json
{
  "jsPlugins": ["eslint-plugin-native-a11y"],
  "rules": {
    "native-a11y/has-accessible-name": "error",
    "native-a11y/has-valid-accessibility-role": "error",
    "native-a11y/has-valid-aria-props": "error"
  }
}
```

Oxlint's JS plugin support is in alpha. This plugin's test suite runs the same fixture through ESLint 8, 9, 10 and Oxlint and checks they report the same problems.

## Migrating from eslint-plugin-react-native-a11y

1. Replace the package: `npm uninstall eslint-plugin-react-native-a11y && npm install --save-dev eslint-plugin-native-a11y`.
2. Rename the config:

   | Before | After (`.eslintrc`) | After (flat config) |
   |---|---|---|
   | `plugin:react-native-a11y/basic` | `plugin:native-a11y/basic` | `nativeA11y.configs['flat/basic']` |
   | `plugin:react-native-a11y/ios` | `plugin:native-a11y/ios` | `nativeA11y.configs['flat/ios']` |
   | `plugin:react-native-a11y/android` | `plugin:native-a11y/android` | `nativeA11y.configs['flat/android']` |
   | `plugin:react-native-a11y/all` | `plugin:native-a11y/all` | `nativeA11y.configs['flat/all']` |

   These four configs enable exactly the same rules as before. When you're ready, switch to `recommended`.
3. Rename rule IDs in your config and in `eslint-disable` comments from `react-native-a11y/…` to `native-a11y/…`. In a flat config you can skip this step by registering the plugin under the old name:

   ```js
   { plugins: { 'react-native-a11y': nativeA11y }, rules: { 'react-native-a11y/has-valid-accessibility-role': 'error' } }
   ```

What behaves differently:

- `has-valid-accessibility-descriptors` no longer autofixes. The same edit is offered as an editor suggestion, because inserting `accessibilityRole="button"` everywhere silenced the rule without making anything accessible.
- `has-valid-accessibility-role` also checks the `role` prop. React Native ignores unknown roles, so these are real bugs.
- `aria-label`, `aria-labelledby` and `accessibilityLabelledBy` count as labels.
- `has-valid-accessibility-descriptors` skips elements hidden from screen readers on both iOS and Android.
- Values the rules can't know (`accessible={isOn}`, actions built with spreads) are skipped instead of guessed at, and no longer crash ESLint.

## Configs

| Config | What it is |
|---|---|
| `recommended` / `recommended-legacy` | The modern default. Leaves out the rules for props React Native removed, the optional-by-design hint rule and the iOS Smart Invert rule. |
| `strict` / `strict-legacy` | Every rule, all as errors. |
| `basic`, `ios`, `android`, `all` | The old plugin's configs (`.eslintrc`), with the same rules. Flat versions: `flat/basic`, `flat/ios`, `flat/android`, `flat/all`. |

## Rules

✅ in `recommended` (⚠️ as a warning). All rules are in `strict`. 🆕 new in this plugin. 🗑️ deprecated: kept for drop-in compatibility.

| Rule | What it checks | WCAG | |
|---|---|---|---|
| [has-accessible-name](docs/rules/has-accessible-name.md) | Switches, sliders, touchables and interactive roles have a name (label or text) | 4.1.2 | ✅ 🆕 |
| [has-valid-aria-props](docs/rules/has-valid-aria-props.md) | `aria-*` props React Native supports, with the right value types | 4.1.2 | ✅ 🆕 |
| [no-disabled-font-scaling](docs/rules/no-disabled-font-scaling.md) | No `allowFontScaling={false}`, no `maxFontSizeMultiplier` below 2 | 1.4.4 | ⚠️ 🆕 |
| [no-test-id-as-label](docs/rules/no-test-id-as-label.md) | `testID` isn't reused as the spoken label | 2.4.6 | ✅ 🆕 |
| [no-hint-repeats-label](docs/rules/no-hint-repeats-label.md) | `accessibilityHint` doesn't repeat the label | 2.4.6 | ✅ 🆕 |
| [text-input-has-label](docs/rules/text-input-has-label.md) | `TextInput` has a label, not just a placeholder | 3.3.2, 4.1.2 | 🆕 |
| [has-autofill-props](docs/rules/has-autofill-props.md) | `secureTextEntry` inputs set `autoComplete` or `textContentType` so password managers can fill them | 1.3.5 | 🆕 |
| [has-valid-accessibility-language](docs/rules/has-valid-accessibility-language.md) | `accessibilityLanguage` is a well-formed BCP 47 language tag | 3.1.2 | ✅ 🆕 |
| [has-valid-accessibility-descriptors](docs/rules/has-valid-accessibility-descriptors.md) | Touchables and `TextInput` have a role, label or actions | 4.1.2 | ✅ |
| [has-valid-accessibility-role](docs/rules/has-valid-accessibility-role.md) | `accessibilityRole` and `role` values exist | 4.1.2 | ✅ |
| [has-valid-accessibility-state](docs/rules/has-valid-accessibility-state.md) | `accessibilityState` keys and values | 4.1.2 | ✅ |
| [has-valid-accessibility-value](docs/rules/has-valid-accessibility-value.md) | `accessibilityValue` is `{ min, max, now }` or `{ text }` | 4.1.2 | ✅ |
| [has-valid-accessibility-actions](docs/rules/has-valid-accessibility-actions.md) | Custom actions are labelled and handled | 2.5.1, 4.1.2 | ✅ |
| [no-nested-touchables](docs/rules/no-nested-touchables.md) | No controls inside an `accessible` group | 2.1.1, 4.1.2 | ✅ |
| [has-valid-accessibility-live-region](docs/rules/has-valid-accessibility-live-region.md) | `accessibilityLiveRegion` values (Android) | 4.1.3 | ✅ |
| [has-valid-important-for-accessibility](docs/rules/has-valid-important-for-accessibility.md) | `importantForAccessibility` values (Android) | 1.3.1 | ✅ |
| [has-valid-accessibility-ignores-invert-colors](docs/rules/has-valid-accessibility-ignores-invert-colors.md) | Images opt out of iOS Smart Invert | – | |
| [has-accessibility-hint](docs/rules/has-accessibility-hint.md) | A hint wherever there is a label | 3.3.2 | |
| [has-accessibility-props](docs/rules/has-accessibility-props.md) | Role vs the removed traits props | – | 🗑️ |
| [has-valid-accessibility-component-type](docs/rules/has-valid-accessibility-component-type.md) | The removed `accessibilityComponentType` | – | 🗑️ |
| [has-valid-accessibility-traits](docs/rules/has-valid-accessibility-traits.md) | The removed `accessibilityTraits` | – | 🗑️ |
| [has-valid-accessibility-states](docs/rules/has-valid-accessibility-states.md) | The removed `accessibilityStates` | – | 🗑️ |

### Shared component settings

Configure custom components once in `settings['native-a11y']`, instead of repeating them in every rule:

```js
export default [{
  settings: {
    'native-a11y': {
      touchables: ['MyButton'],
      textComponents: ['Typography'],
      iconComponents: ['Glyph'],
    },
  },
  // ...plugin config
}]
```

These settings are supported by rules that classify components:

| Setting | Rules |
|---|---|
| `touchables` | `has-accessible-name`, `has-valid-accessibility-descriptors`, `has-valid-accessibility-role`, `has-valid-aria-props`, `no-nested-touchables`, `has-accessibility-props` |
| `textComponents` | `has-accessible-name` |
| `iconComponents` | `has-accessible-name` |

Rule-level lists are merged with project settings, so they can both remain in use:

```js
'native-a11y/has-accessible-name': ['error', { touchables: ['RuleButton'] }]
```

## Compatibility

- ESLint 8.57+ (`.eslintrc`), ESLint 9 and 10 (flat config); Oxlint 1.x.
- JavaScript and TypeScript (espree or typescript-eslint's parser).
- Node.js 18.18 or later. The package is CommonJS with types, and has no runtime dependencies.

## Test-time checks: `native-a11y`

Lint sees one file at a time. [`native-a11y`](packages/native-a11y) checks what actually renders, through all your own components, in Jest or Vitest:

```tsx
await render(<ListingCard listing={goat} onToggleFavorite={save} />);
expect(screen.root).toBeAccessible();
```

It works with React Native Testing Library 14 and 13 and with react-test-renderer, and has 11 rules (names, roles, inputs, toggles, nested controls, target size, text scaling).

## Contributing

New rules, false-positive reports and fixes are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). Issues labelled `good first issue` are small and come with a test plan: comment `/assign` on one to take it.

## Credits

This plugin continues [eslint-plugin-react-native-a11y](https://github.com/FormidableLabs/eslint-plugin-react-native-a11y) by Formidable Labs and its contributors, which grew out of [eslint-plugin-jsx-a11y](https://github.com/jsx-eslint/eslint-plugin-jsx-a11y) by Ethan Cohen. Both are MIT licensed; their notices are kept in [LICENSE](LICENSE).

## License

MIT
