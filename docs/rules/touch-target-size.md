# `native-a11y/touch-target-size`

Disallows touchables whose `width` or `height` is below the minimum touch target size, unless a `hitSlop` makes up the difference.

**Configs:** `strict`

## Why

A control smaller than a fingertip is hard to hit for people with tremors, large fingers or a single thumb. WCAG 2.5.8 asks for targets of at least 24 by 24 CSS pixels; Apple and Google recommend 44 points (iOS) and 48 dp (Android).

WCAG 2.5.8 also passes a target under 24 pixels when a 24-pixel circle centered on it doesn't overlap another target. The rule can't see spacing, so it may report a small target that has enough room around it. That is why it is in `strict` and not `recommended`.

The rule reads a touchable's `style` when it is an inline object, an array of objects, or a style from a `StyleSheet.create` in the same file (`style={styles.close}`), and reports a `width` or `height` below the minimum. Later entries in an array win, as in React Native. `hitSlop` counts: `hitSlop={12}` adds 12 on every side, and `{ top, bottom, left, right }` adds each side that is set.

The rule stays silent when it can't know the answer: a dynamic `width`, `height` or `hitSlop`, a style from a variable, a call or a condition (also as one entry of a style array, since it may set `minWidth`/`minHeight`), a spread prop on the element, a spread inside a style object, a `StyleSheet.create` with a spread or computed key, a `let` or `var` sheet, a `styles` that is a parameter or local variable instead of the top-level sheet, and any style with `minWidth`, `minHeight`, `flex`, `flexGrow`, `flexBasis` or `alignSelf` (they can make the target bigger than its `width` and `height`). Touchables are the ones `no-nested-touchables` knows (`Pressable`, `TouchableOpacity`…); add your own with `settings['native-a11y'].touchables` or the `touchables` option.

**WCAG:** [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum) (Level AA)

## Examples

Incorrect:

```jsx
<Pressable style={{ width: 20, height: 20 }} onPress={close} />

const styles = StyleSheet.create({ close: { width: 16, height: 48 } });
<TouchableOpacity style={styles.close} onPress={close} />

<Pressable style={{ width: 20, height: 20 }} hitSlop={{ left: 2, right: 2 }} />
```

Correct:

```jsx
<Pressable style={{ width: 32, height: 32 }} onPress={close} />
<Pressable style={{ width: 20, height: 20 }} hitSlop={8} onPress={close} />
<Pressable style={{ width: size, height: size }} onPress={close} />
```

## Options

`minimumSize` (number, default `24`): the smallest `width` and `height` allowed. Use `44` for the iOS guideline or `48` for Android.

`touchables` (string array): extra components to treat as touchables.

```js
'native-a11y/touch-target-size': ['error', { minimumSize: 44 }]
```

## Compared with eslint-plugin-react-native-a11y

New rule.
