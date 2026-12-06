import rule from '../../src/rules/has-accessible-name';
import { jsxTester, tsxTester } from '../helpers/rule-tester';

const missingControl = (element: string): { messageId: string; data: { element: string } } => ({
  messageId: 'missingControlName',
  data: { element },
});

const missing = (element: string): { messageId: string; data: { element: string } } => ({
  messageId: 'missingName',
  data: { element },
});

jsxTester.run('has-accessible-name', rule, {
  valid: [
    // A router Link is named like any touchable: by text, a label, or its child with asChild.
    "import { Link } from 'expo-router';\nconst a = <Link href=\"/settings\">Settings</Link>;",
    "import { Link } from 'expo-router';\nconst a = <Link href=\"/settings\" accessibilityLabel=\"Settings\"><SettingsIcon /></Link>;",
    "import { Link } from '@react-navigation/native';\nconst a = <Link screen=\"Settings\" aria-label=\"Settings\"><SettingsIcon /></Link>;",
    "import { Link } from 'expo-router';\nconst a = <Link href=\"/settings\" {...props}><SettingsIcon /></Link>;",
    "import { Link } from 'expo-router';\nconst a = <Link href=\"/settings\" asChild><Pressable accessibilityLabel=\"Settings\"><SettingsIcon /></Pressable></Link>;",
    "import { Link } from 'expo-router';\nconst a = <Link href=\"/settings\" asChild={isWrapped}><SettingsIcon /></Link>;",
    // A Link from anywhere else is a custom component.
    "import { Link } from './Link';\nconst a = <Link to=\"/settings\"><SettingsIcon /></Link>;",
    '<Link href="/settings"><SettingsIcon /></Link>',
    '<Switch accessibilityLabel="Notifications" value={on} onValueChange={set} />',
    '<Slider aria-label={volumeLabel} />',
    '<Slider {...props} />',
    '<Switch accessible={false} />',
    '<VolumeSlider value={level} />',
    // Your own Switch or Slider is a custom component: only React Native's are checked.
    'function Slider({ x }) { return <View style={{ left: x }} />; }\nconst tabs = <Slider x={1} />;',
    'export default function Slider() { return <View />; }\nconst tabs = <Slider />;',
    'const Switch = (props) => <View {...props} />;\nconst row = <Switch />;',
    "import { Switch } from './Switch';\nconst row = <Switch value={on} />;",
    "import Slider from 'react-native-image-slider';\nconst gallery = <Slider images={images} />;",
    // Text inside gives the name.
    '<Pressable onPress={save}><Text>Save</Text></Pressable>',
    '<TouchableOpacity onPress={save}><View><Text>Save</Text></View></TouchableOpacity>',
    '<Pressable onPress={save}><Text>{t("save")}</Text></Pressable>',
    '<Pressable onPress={save}>Save</Pressable>',
    '<Pressable onPress={save}>{"Save"}</Pressable>',
    // A label prop gives the name.
    '<Pressable onPress={close} accessibilityLabel="Close"><Ionicons name="close" /></Pressable>',
    '<Pressable onPress={close} aria-label="Close"><Ionicons name="close" /></Pressable>',
    '<Pressable onPress={close} aria-labelledby="close-label"><CloseIcon /></Pressable>',
    '<Pressable onPress={close} accessibilityLabel={t("close")}><CloseIcon /></Pressable>',
    // A labelled child, or an image with alt text, names the control.
    '<Pressable onPress={open}><Image source={avatar} accessibilityLabel="Profile" /></Pressable>',
    '<Pressable onPress={open}><Image source={avatar} alt="Profile" /></Pressable>',
    // Anything the rule can't see into is assumed to carry a name.
    '<Pressable onPress={go}>{label}</Pressable>',
    '<Pressable onPress={go}><ButtonLabel /></Pressable>',
    '<Pressable onPress={go}>{renderContent()}</Pressable>',
    '<Pressable onPress={go} {...props} />',
    // Hidden or grouped elements are not announced on their own.
    '<Pressable onPress={dismiss} accessible={false} style={styles.backdrop} />',
    '<Pressable onPress={dismiss} aria-hidden={true} />',
    '<Pressable onPress={dismiss} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />',
    '<Pressable onPress={dismiss} role="none" />',
    // Not interactive.
    '<View><Image source={logo} /></View>',
    '<Image source={logo} />',
    '<View role="heading"><Text>Title</Text></View>',
    // A custom chip names itself from its `label` prop (found in a real app).
    '<FilterChip role="checkbox" label={t("filter.pregnantOnly")} selected={on} onPress={toggle} />',
    // Custom text component.
    {
      code: '<Pressable onPress={go}><Typography>Go</Typography></Pressable>',
      options: [{ textComponents: ['Typography'] }],
    },
    {
      code: '<Pressable onPress={go}><SettingsTypography>Go</SettingsTypography></Pressable>',
      settings: { 'native-a11y': { textComponents: ['SettingsTypography'] } },
    },
    {
      code: '<Pressable onPress={go}><OptionTypography>Go</OptionTypography></Pressable>',
      options: [{ textComponents: ['OptionTypography'] }],
      settings: { 'native-a11y': { textComponents: ['SettingsTypography'] } },
    },
  ],
  invalid: [
    {
      code: "import { Link } from 'expo-router';\nconst a = <Link href=\"/settings\"><SettingsIcon /></Link>;",
      errors: [missing('Link')],
    },
    {
      code: "import { Link } from '@react-navigation/native';\nconst a = <Link screen=\"Settings\"><SettingsIcon /></Link>;",
      errors: [missing('Link')],
    },
    {
      code: "import { Link as RouterLink } from 'expo-router';\nconst a = <RouterLink href=\"/settings\"><SettingsIcon /></RouterLink>;",
      errors: [missing('RouterLink')],
    },
    {
      code: "import { Link } from 'expo-router';\nconst a = <Link href=\"/settings\" asChild={false}><SettingsIcon /></Link>;",
      errors: [missing('Link')],
    },
    {
      code: "import { Link } from 'expo-router';\nconst a = <Link href=\"/settings\" asChild><Pressable><SettingsIcon /></Pressable></Link>;",
      errors: [missing('Pressable')],
    },
    { code: '<Switch value={on} onValueChange={set} />', errors: [missingControl('Switch')] },
    { code: '<Slider value={volume} />', errors: [missingControl('Slider')] },
    {
      code: "import { Switch, View } from 'react-native';\nconst row = <View><Switch value={on} onValueChange={set} /></View>;",
      errors: [missingControl('Switch')],
    },
    {
      code: "import Slider from '@react-native-community/slider';\nconst volume = <Slider value={level} />;",
      errors: [missingControl('Slider')],
    },
    {
      code: "import { Switch } from './Switch';\nconst row = <Switch value={on} />;",
      options: [{ touchables: ['Switch'] }],
      errors: [missing('Switch')],
    },
    { code: '<Pressable onPress={close}><Ionicons name="close" /></Pressable>', errors: [missing('Pressable')] },
    { code: '<TouchableOpacity onPress={close}><CloseIcon /></TouchableOpacity>', errors: [missing('TouchableOpacity')] },
    { code: '<Pressable onPress={close} style={s.button} />', errors: [missing('Pressable')] },
    // Hidden on Android only: VoiceOver still finds it.
    { code: '<Pressable onPress={close} importantForAccessibility="no-hide-descendants" />', errors: [missing('Pressable')] },
    { code: '<Pressable onPress={open}><Image source={avatar} /></Pressable>', errors: [missing('Pressable')] },
    { code: '<Pressable onPress={open}><View><Svg /></View></Pressable>', errors: [missing('Pressable')] },
    { code: '<Pressable onPress={open}><Text /></Pressable>', errors: [missing('Pressable')] },
    { code: '<Pressable onPress={close} accessibilityLabel=""><CloseIcon /></Pressable>', errors: [missing('Pressable')] },
    { code: '<Pressable onPress={close} aria-label="  "><CloseIcon /></Pressable>', errors: [missing('Pressable')] },
    { code: '<View role="button" onTouchEnd={close}><CloseIcon /></View>', errors: [missing('View')] },
    { code: '<View accessibilityRole="switch"><Svg /></View>', errors: [missing('View')] },
    {
      code: '<MyButton onPress={close}><CloseIcon /></MyButton>',
      options: [{ touchables: ['MyButton'] }],
      errors: [missing('MyButton')],
    },
    {
      code: '<SettingsButton onPress={close}><CloseIcon /></SettingsButton>',
      settings: { 'native-a11y': { touchables: ['SettingsButton'] } },
      errors: [missing('SettingsButton')],
    },
    {
      code: '<OptionButton onPress={close}><CloseIcon /></OptionButton>',
      options: [{ touchables: ['OptionButton'] }],
      settings: { 'native-a11y': { touchables: ['SettingsButton'] } },
      errors: [missing('OptionButton')],
    },
    {
      code: '<Pressable onPress={close}><Glyph name="x" /></Pressable>',
      options: [{ iconComponents: ['Glyph'] }],
      errors: [missing('Pressable')],
    },
    {
      code: '<Pressable onPress={close}><SettingsGlyph name="x" /></Pressable>',
      settings: { 'native-a11y': { iconComponents: ['SettingsGlyph'] } },
      errors: [missing('Pressable')],
    },
    {
      code: '<Pressable onPress={close}><OptionGlyph name="x" /></Pressable>',
      options: [{ iconComponents: ['OptionGlyph'] }],
      settings: { 'native-a11y': { iconComponents: ['SettingsGlyph'] } },
      errors: [missing('Pressable')],
    },
  ],
});

tsxTester.run('has-accessible-name (TSX)', rule, {
  valid: [
    "import { Link, type Href } from 'expo-router';\nconst a = <Link href={'/settings' as Href} accessibilityLabel=\"Settings\"><SettingsIcon /></Link>;",'<Switch aria-label={label as string} />', '<Pressable onPress={close} accessibilityLabel={"Close" as const}><CloseIcon /></Pressable>'],
  invalid: [
    {
      code: "import { Link, type Href } from 'expo-router';\nconst a = <Link href={'/settings' as Href}><SettingsIcon /></Link>;",
      errors: [missing('Link')],
    },
    {
      code: 'const x = <Pressable onPress={(): void => close()}><CloseIcon size={24 as number} /></Pressable>;',
      errors: [missing('Pressable')],
    },
  ],
});
