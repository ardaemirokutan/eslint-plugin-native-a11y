# native-a11y

`toBeAccessible()` for React Native component tests. It checks the **rendered** tree for accessibility problems: buttons with no name or role, inputs named only by a placeholder, controls nested where screen readers can't reach them, and more. Each problem comes with its WCAG criterion and a fix.

```tsx
render(<ListingCard listing={goat} onToggleFavorite={save} />);
expect(screen.root).toBeAccessible();
```

```
Expected the rendered tree to be accessible.

Found 1 accessibility problem:

1. no-nested-interactive (WCAG 2.1.1, 4.1.2)
   <Pressable testID="listing-card"> is one item for screen readers, so <Pressable testID="favorite"> inside it can't be reached on its own.
   Fix: Move the inner control out of the group, or offer it as an accessibilityActions entry on the group (with onAccessibilityAction).
   At: ListingCard > Pressable > View[testID="listing-card"]
```

It complements [eslint-plugin-native-a11y](../../README.md), the lint plugin from the same repo. Lint checks what you wrote in one file; this checks what actually renders, through all your own components. In a real app, it found a favourite button inside a pressable card, unreachable with VoiceOver, which lint couldn't see.

## Install

```sh
npm install --save-dev native-a11y
```

It has no runtime dependencies and works with:
- **React Native Testing Library 14** (`screen.root`)
- **RNTL 13**
- **plain react-test-renderer** (`renderer.root`, or the renderer itself)

…in **Jest** or **Vitest**.

## Set up

**Jest** (`jest.config.js` or the `jest` key in package.json):

```js
setupFilesAfterEnv: ['native-a11y/extend-expect'],
```

**Vitest** (`vitest.config.ts`):

```ts
test: { setupFiles: ['native-a11y/vitest'] }
```

Types are included for Jest (`@types/jest`, jest-expo) and Vitest 5. On Vitest 3 or 4, add this to a `.d.ts` file:

```ts
import type { CheckOptions } from 'native-a11y';
declare module 'vitest' {
  interface Matchers<T = any> { toBeAccessible(options?: CheckOptions): T }
}
```

## Use

```tsx
// React Native Testing Library 14 (render is async)
await render(<LoginScreen />);
expect(screen.root).toBeAccessible();

// react-test-renderer
const renderer = TestRenderer.create(<LoginScreen />);
expect(renderer.root).toBeAccessible();

// Without the matcher: an array of problems
import { checkAccessibility } from 'native-a11y';
const problems = checkAccessibility(screen.root);
```

### Options

Turn rules off, or pass them options, for one check:

```ts
expect(screen.root).toBeAccessible({
  rules: {
    'touch-target-size': ['error', { minimum: 44 }],
    'no-disabled-font-scaling': 'off',
  },
});
```

…or for every check, in a setup file:

```ts
import { configure } from 'native-a11y';
configure({ rules: { 'touch-target-size': ['error', { minimum: 44 }] } });
```

## Rules

All rules are on by default.

| Rule | Checks | WCAG |
|---|---|---|
| [pressable-has-name](docs/rules/pressable-has-name.md) | Everything people press has a name (label or text) | 4.1.2 |
| [pressable-has-role](docs/rules/pressable-has-role.md) | Everything people press has a role ("button", "link") | 4.1.2 |
| [text-input-has-name](docs/rules/text-input-has-name.md) | Text inputs aren't named only by a placeholder | 3.3.2, 4.1.2 |
| [image-has-name](docs/rules/image-has-name.md) | Focusable images have a text alternative | 1.1.1 |
| [heading-has-name](docs/rules/heading-has-name.md) | Headings have text | 2.4.6 |
| [switch-has-name](docs/rules/switch-has-name.md) | Switches have an accessible name | 4.1.2 |
| [toggle-has-state](docs/rules/toggle-has-state.md) | Checkboxes, switches and radios say whether they're on | 4.1.2 |
| [adjustable-has-value](docs/rules/adjustable-has-value.md) | Sliders and progress bars say their value | 4.1.2 |
| [no-nested-interactive](docs/rules/no-nested-interactive.md) | No controls inside an element read as one item | 2.1.1, 4.1.2 |
| [touch-target-size](docs/rules/touch-target-size.md) | Targets are at least 24×24, counting `hitSlop` | 2.5.8 |
| [no-disabled-font-scaling](docs/rules/no-disabled-font-scaling.md) | Text can grow to 200% | 1.4.4 |
| [label-not-test-id](docs/rules/label-not-test-id.md) | The spoken label isn't a copy of `testID` | 2.4.6 |
| [text-contrast](docs/rules/text-contrast.md) | Text colour has 4.5:1 contrast (3:1 for large text) against its background, for literal colours | 1.4.3 |

## How it decides

- **The tree:** it reads React Native's host views (`View`, `Text`, `TextInput`, `Image`…), the way iOS and Android see them. Your components are walked through, and their names appear in the "At:" path.
- **Pressable** means a host view with React Native's press handlers (what `Pressable`, the `Touchable*` components and pressable `Text` render), or one with an interactive role. `accessible={false}` opts out.
- **Hidden** subtrees are skipped: `aria-hidden`, `accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`, `display: 'none'`.
- **Names** are worked out the way VoiceOver and TalkBack do: `aria-labelledby` / `accessibilityLabelledBy` (by `nativeID`), then `aria-label` / `accessibilityLabel`, then the text and labelled images inside.
- **Limits:** tests don't run layout, so sizes are only checked when they're set as numbers, and contrast only when the colours are set as literals (see [text-contrast](docs/rules/text-contrast.md)).

## Contributing

Rules are small, one file each. See [CONTRIBUTING.md](../../CONTRIBUTING.md#add-a-test-time-rule).

## License

MIT
