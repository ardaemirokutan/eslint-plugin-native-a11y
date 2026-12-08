import rule from '../../src/rules/touch-target-size';
import { jsxTester, tsxTester } from '../helpers/rule-tester';

const tooSmall = (dimensions: string, minimum = '24'): { messageId: 'tooSmall'; data: Record<string, string> } => ({
  messageId: 'tooSmall',
  data: { dimensions, minimum },
});

jsxTester.run('touch-target-size', rule, {
  valid: [
    '<Pressable style={{ width: 24, height: 24 }} />',
    '<Pressable style={{ width: 48, height: 48 }} />',
    '<Pressable style={{ width: 30 }} />',
    '<Pressable />',
    '<Pressable style={{ padding: 4 }} />',
    // hitSlop makes up the difference
    '<Pressable style={{ width: 20, height: 20 }} hitSlop={2} />',
    '<Pressable style={{ width: 20, height: 20 }} hitSlop={{ top: 2, bottom: 2, left: 2, right: 2 }} />',
    '<Pressable style={{ width: 20, height: 24 }} hitSlop={{ left: 2, right: 2 }} />',
    // dynamic values stay silent
    '<Pressable style={{ width: size, height: size }} />',
    '<Pressable style={{ width: 10, height: 24 }} hitSlop={slop} />',
    '<Pressable style={{ width: 10, height: 24 }} hitSlop={{ left: gap, right: 12 }} />',
    '<Pressable style={{ width: "50%", height: 24 }} />',
    '<Pressable style={style} />',
    '<Pressable style={[styles.a, props.style]} />',
    '<Pressable style={({ pressed }) => ({ width: 10, height: 10 })} />',
    '<Pressable style={cond && { width: 10, height: 10 }} />',
    '<Pressable style={{ width: 10, height: 10, ...base }} />',
    // shadowed `styles` is not the top-level sheet
    'const styles = StyleSheet.create({ a: { width: 10, height: 10 } }); const f = (styles) => <Pressable style={styles.a} />;',
    'const styles = StyleSheet.create({ a: { width: 10, height: 10 } }); const f = () => { const styles = useStyles(); return <Pressable style={styles.a} />; };',
    // a sheet with a spread or computed key is incomplete
    'const styles = StyleSheet.create({ a: { width: 10, height: 10 }, ...overrides }); <Pressable style={styles.a} />',
    'const styles = StyleSheet.create({ a: { width: 10, height: 10 }, [key]: {} }); <Pressable style={styles.a} />',
    // an unknown entry may carry minWidth/minHeight
    '<Pressable style={[props.style, { width: 10, height: 10 }]} />',
    '<Pressable style={[{ width: 10, height: 10 }, props.style]} />',
    // flex, flexGrow and alignSelf can grow the target
    '<Pressable style={{ flex: 1, width: 10, height: 10 }} />',
    '<Pressable style={{ flexGrow: 1, width: 10, height: 10 }} />',
    '<Pressable style={{ alignSelf: "stretch", width: 10, height: 10 }} />',
    '<Pressable style={[{ width: 10, height: 10 }, { flex: grow }]} />',
    '<Pressable style={{ width: 10, height: 44, flexBasis: 44 }} />',
    // a `let` sheet can be reassigned
    'let styles = StyleSheet.create({ a: { width: 10, height: 10 } }); styles = other; <Pressable style={styles.a} />',
    // spread props may carry style or hitSlop
    '<Pressable {...props} style={{ width: 10, height: 10 }} />',
    // minWidth lifts a small width
    '<Pressable style={{ width: 10, minWidth: 44, height: 44 }} />',
    // a later entry wins
    '<Pressable style={[{ width: 10, height: 10 }, { width: 40, height: 40 }]} />',
    '<Pressable style={[{ width: 10, height: 10 }, extra]} />',
    // not a touchable
    '<View style={{ width: 10, height: 10 }} />',
    '<Icon style={{ width: 10, height: 10 }} />',
    // same-file StyleSheet
    'const styles = StyleSheet.create({ a: { width: 40, height: 40 } }); <Pressable style={styles.a} />',
    'const styles = StyleSheet.create({ a: { width: 10, height: 10 } }); <Pressable style={other.a} />',
    'const styles = StyleSheet.create({ a: { width: 10, height: 10 } }); <Pressable style={styles.b} />',
    'const styles = StyleSheet.create({ a: { width: 10, height: 10 } }); <Pressable style={styles[key]} />',
    { code: '<Pressable style={{ width: 30, height: 30 }} />', options: [{ minimumSize: 24 }] },
    '<MyButton style={{ width: 10, height: 10 }} />',
  ],
  invalid: [
    {
      code: '<Pressable style={{ width: 20, height: 20 }} />',
      errors: [tooSmall('width 20 and height 20')],
    },
    { code: '<TouchableOpacity style={{ width: 48, height: 16 }} />', errors: [tooSmall('height 16')] },
    { code: '<Pressable style={{ width: 0, height: 30 }} />', errors: [tooSmall('width 0')] },
    {
      code: '<Pressable style={[{ width: 40, height: 40 }, { height: 12 }]} />',
      errors: [tooSmall('height 12')],
    },
    {
      code: 'const styles = StyleSheet.create({ base: { opacity: 1 } }); <Pressable style={[styles.base, { width: 10, height: 30 }]} />',
      errors: [tooSmall('width 10')],
    },
    {
      code: '<Pressable style={[{ width: 10, height: 10 }, false, null]} />',
      errors: [tooSmall('width 10 and height 10')],
    },
    // hitSlop that is not enough
    {
      code: '<Pressable style={{ width: 20, height: 24 }} hitSlop={1} />',
      errors: [tooSmall('width 20 (with hitSlop 22)')],
    },
    {
      code: '<Pressable style={{ width: 20, height: 20 }} hitSlop={{ left: 2, right: 1, top: 4, bottom: 4 }} />',
      errors: [tooSmall('width 20 (with hitSlop 23)')],
    },
    // same-file StyleSheet, defined before or after use
    {
      code: 'const styles = StyleSheet.create({ close: { width: 16, height: 48 } }); <Pressable style={styles.close} />',
      errors: [tooSmall('width 16')],
    },
    {
      code: 'const A = () => <Pressable style={styles.close} />; const styles = StyleSheet.create({ close: { width: 16, height: 16 } });',
      errors: [tooSmall('width 16 and height 16')],
    },
    {
      code: 'export const styles = StyleSheet.create({ close: { width: 16, height: 48 } }); <Pressable style={[styles.close]} />',
      errors: [tooSmall('width 16')],
    },
    // the minimumSize option
    {
      code: '<Pressable style={{ width: 40, height: 48 }} />',
      options: [{ minimumSize: 44 }],
      errors: [tooSmall('width 40', '44')],
    },
    {
      code: '<Pressable style={{ width: 40, height: 48 }} hitSlop={2} />',
      options: [{ minimumSize: 48 }],
      errors: [tooSmall('width 40 (with hitSlop 44)', '48')],
    },
    // custom touchables
    {
      code: '<MyButton style={{ width: 10, height: 30 }} />',
      options: [{ touchables: ['MyButton'] }],
      errors: [tooSmall('width 10')],
    },
    {
      code: '<MyButton style={{ width: 10, height: 30 }} />',
      settings: { 'native-a11y': { touchables: ['MyButton'] } },
      errors: [tooSmall('width 10')],
    },
  ],
});

tsxTester.run('touch-target-size (TSX)', rule, {
  valid: [
    'const f = (p: Props) => <Pressable style={{ width: p.size as number, height: 24 }} />;',
    'const f = (p: Props) => <Pressable {...(p as PressableProps)} style={{ width: 10, height: 10 }} />;',
    'const styles = StyleSheet.create({ a: { width: 10, height: 10 } }); const f = () => <Pressable style={styles.a} hitSlop={8 as number} />;',
    'const f = () => <Pressable style={{ width: 10, height: 24 } satisfies ViewStyle} hitSlop={{ left: 8, right: 8 }} />;',
  ],
  invalid: [
    {
      code: 'const f = () => <Pressable style={{ width: 20, height: 20 } as ViewStyle} />;',
      errors: [tooSmall('width 20 and height 20')],
    },
    {
      code: 'const styles = StyleSheet.create({ a: { width: 10, height: 30 } }); const f = (): JSX.Element => <Pressable<Props> style={styles.a} />;',
      errors: [tooSmall('width 10')],
    },
  ],
});
