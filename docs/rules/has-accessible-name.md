# `native-a11y/has-accessible-name`

Requires an accessible name on everything people press: touchables (`Pressable`, `Touchable*`), `Switch`, `Slider` and elements with an interactive role (`button`, `link`, `switch`, `checkbox`, `tab`, …).

**Configs:** `recommended`, `strict`

## Why

A button without a name is read as just "button". This is the most common accessibility bug in mobile apps: an icon-only close, back, menu or share button.

A switch or slider needs a name even without an `onPress` handler. For example, use `<Switch accessibilityLabel="Notifications" value={enabled} onValueChange={setEnabled} />`.

This applies to React Native's own `Switch` and `Slider` (from `react-native` or `@react-native-community/slider`). A component of your own with the same name, such as an animated `Slider` indicator, is left alone unless you list it in `touchables`.

The name can come from `accessibilityLabel`, `aria-label`, `aria-labelledby` / `accessibilityLabelledBy`, text inside the element, or a labelled child (an image with `alt` or `accessibilityLabel`).

`Link` from `expo-router` or `@react-navigation/native` is checked like a touchable, so an icon-only `<Link href="/settings"><SettingsIcon /></Link>` is reported. With `asChild`, the `Link` passes the press to its child, so the child is checked instead. A `Link` imported from anywhere else is a custom component and is left alone.

An interactive `role` counts on React Native's own components and on your `touchables`. A custom component with a role, such as `<FilterChip role="checkbox" label="…" />`, is assumed to name itself from its own props.

The rule only reports what it can be sure of. Text from a variable, a function call or a component it doesn't know is assumed to give a name. It reports when the only content is images, icons, SVG or empty layout views.

Elements screen readers skip are not reported: `accessible={false}`, `role="none"`, `aria-hidden={true}`, or `accessibilityElementsHidden` (iOS) together with `importantForAccessibility="no-hide-descendants"` (Android). Hiding a control on one platform only is reported, because the other screen reader still finds it unnamed. Elements with spread props are skipped too.

**WCAG:** [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value) (Level A)

## Examples

Incorrect:

```jsx
<Pressable onPress={close}>
  <Ionicons name="close" />
</Pressable>

<Pressable onPress={close} accessibilityLabel="">
  <CloseIcon />
</Pressable>

<View role="switch" onTouchEnd={toggle}>
  <Svg>{/* … */}</Svg>
</View>
```

Correct:

```jsx
<Pressable onPress={close} accessibilityLabel="Close">
  <Ionicons name="close" />
</Pressable>

<Pressable onPress={save}>
  <Text>Save</Text>
</Pressable>

<Pressable onPress={openProfile}>
  <Image source={avatar} alt="Your profile" />
</Pressable>
```

## Options

All options are lists of component names.

- `touchables`: extra components to treat like `Pressable`.
- `textComponents`: components that render their children as text, like `Text` (for example `ThemedText`, `Typography`). Unknown components are already assumed to give a name; list a component here only if it wraps `Text` and you want an empty one reported.
- `iconComponents`: extra components that never carry a name. Components named `*Icon` and the `@expo/vector-icons` sets are built in.

These lists can also be configured once in `settings['native-a11y']`; rule options are merged with the project settings:

```js
{
  settings: {
    'native-a11y': {
      touchables: ['MyButton'],
      textComponents: ['Typography'],
      iconComponents: ['Glyph'],
    },
  },
}

'native-a11y/has-accessible-name': ['error', { touchables: ['RuleButton'], iconComponents: ['RuleIcon'] }]
```

## Compared with eslint-plugin-react-native-a11y

New rule.
