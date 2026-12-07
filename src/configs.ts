import type { Linter } from 'eslint';
import { NAMESPACE } from './meta';
import type { RuleName } from './rules';

type RuleSet = Partial<Record<RuleName, Linter.RuleSeverity>>;

/** eslint-plugin-react-native-a11y 3.5.1's `basic` set, unchanged. */
const BASIC: RuleSet = {
  'has-accessibility-hint': 'error',
  'has-accessibility-props': 'error',
  'has-valid-accessibility-actions': 'error',
  'has-valid-accessibility-component-type': 'error',
  'has-valid-accessibility-descriptors': 'error',
  'has-valid-accessibility-role': 'error',
  'has-valid-accessibility-state': 'error',
  'has-valid-accessibility-states': 'error',
  'has-valid-accessibility-traits': 'error',
  'has-valid-accessibility-value': 'error',
  'no-nested-touchables': 'error',
};

const IOS_ONLY: RuleSet = {
  'has-valid-accessibility-ignores-invert-colors': 'error',
};

const ANDROID_ONLY: RuleSet = {
  'has-valid-accessibility-live-region': 'error',
  'has-valid-important-for-accessibility': 'error',
};

/**
 * The modern default. It leaves out rules for props React Native removed years ago,
 * the optional-by-design hint rule and the iOS Smart Invert rule (noisy on every image).
 */
const RECOMMENDED: RuleSet = {
  'has-accessible-name': 'error',
  'has-valid-accessibility-actions': 'error',
  'has-valid-accessibility-descriptors': 'error',
  'has-valid-accessibility-language': 'error',
  'has-valid-accessibility-live-region': 'error',
  'has-valid-accessibility-role': 'error',
  'has-valid-accessibility-state': 'error',
  'has-valid-accessibility-value': 'error',
  'has-valid-aria-props': 'error',
  'has-valid-important-for-accessibility': 'error',
  'no-disabled-font-scaling': 'warn',
  'no-hint-repeats-label': 'error',
  'no-nested-touchables': 'error',
  'no-test-id-as-label': 'error',
};

const STRICT: RuleSet = {
  ...RECOMMENDED,
  'has-accessibility-hint': 'error',
  'has-accessibility-props': 'error',
  'has-autofill-props': 'error',
  'has-valid-accessibility-component-type': 'error',
  'has-valid-accessibility-ignores-invert-colors': 'error',
  'has-valid-accessibility-states': 'error',
  'has-valid-accessibility-traits': 'error',
  'no-disabled-font-scaling': 'error',
  'text-input-has-label': 'error',
};

export const RULE_SETS = {
  basic: BASIC,
  ios: { ...BASIC, ...IOS_ONLY },
  android: { ...BASIC, ...ANDROID_ONLY },
  all: { ...BASIC, ...IOS_ONLY, ...ANDROID_ONLY },
  recommended: RECOMMENDED,
  strict: STRICT,
} as const satisfies Record<string, RuleSet>;

export function prefixRules(set: RuleSet, namespace: string = NAMESPACE): Linter.RulesRecord {
  const out: Linter.RulesRecord = {};
  for (const [rule, severity] of Object.entries(set)) {
    out[`${namespace}/${rule}`] = severity;
  }
  return out;
}

/** An eslintrc (ESLint 8) config. The plugin is found by its package name. */
export function legacyConfig(set: RuleSet): Linter.LegacyConfig {
  return {
    parserOptions: { ecmaFeatures: { jsx: true } },
    plugins: [NAMESPACE],
    rules: prefixRules(set),
  };
}
