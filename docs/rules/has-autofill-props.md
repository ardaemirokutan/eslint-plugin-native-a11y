# `native-a11y/has-autofill-props`

Enforces that a `TextInput` with `secureTextEntry` says what it is for, so password managers can fill it.

**Configs:** `strict`

## Why

A `TextInput` with `secureTextEntry` is almost always a password field. Password managers on iOS and Android offer to fill it only when the app says what the field is for: `autoComplete` (both platforms) or `textContentType` (iOS). Without that, people who can't easily type a long password, or who rely on a password manager, have to enter it by hand.

The rule reports a `secureTextEntry` input that has neither `autoComplete` nor `textContentType`. Any value counts, including `autoComplete="off"` (an explicit choice) and a dynamic value (`autoComplete={kind}`).

`secureTextEntry={false}`, a `secureTextEntry` that is a variable, spread props (`{...props}` may carry the prop), custom components such as `PasswordInput`, and `TextInput` imported from another package (such as `react-native-paper`) are not reported.

**WCAG:** [1.3.5 Identify Input Purpose](https://www.w3.org/WAI/WCAG22/Understanding/identify-input-purpose) (Level AA)

## Examples

Incorrect:

```jsx
<TextInput secureTextEntry />
<TextInput secureTextEntry value={password} onChangeText={setPassword} />
```

Correct:

```jsx
<TextInput secureTextEntry autoComplete="password" />
<TextInput secureTextEntry textContentType="password" />
<TextInput secureTextEntry autoComplete="off" />
<TextInput secureTextEntry={false} />
<TextInput secureTextEntry {...props} />
```

## Options

None.

## Compared with eslint-plugin-react-native-a11y

New rule.
