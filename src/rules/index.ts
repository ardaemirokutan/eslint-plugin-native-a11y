import type { Rule } from 'eslint';
import hasAccessibilityHint from './has-accessibility-hint';
import hasAccessibilityProps from './has-accessibility-props';
import hasAccessibleName from './has-accessible-name';
import hasAutofillProps from './has-autofill-props';
import hasValidAccessibilityActions from './has-valid-accessibility-actions';
import hasValidAccessibilityComponentType from './has-valid-accessibility-component-type';
import hasValidAccessibilityDescriptors from './has-valid-accessibility-descriptors';
import hasValidAccessibilityIgnoresInvertColors from './has-valid-accessibility-ignores-invert-colors';
import hasValidAccessibilityLanguage from './has-valid-accessibility-language';
import hasValidAccessibilityLiveRegion from './has-valid-accessibility-live-region';
import hasValidAccessibilityRole from './has-valid-accessibility-role';
import hasValidAccessibilityState from './has-valid-accessibility-state';
import hasValidAccessibilityStates from './has-valid-accessibility-states';
import hasValidAccessibilityTraits from './has-valid-accessibility-traits';
import hasValidAccessibilityValue from './has-valid-accessibility-value';
import hasValidAriaProps from './has-valid-aria-props';
import hasValidImportantForAccessibility from './has-valid-important-for-accessibility';
import noDisabledFontScaling from './no-disabled-font-scaling';
import noHintRepeatsLabel from './no-hint-repeats-label';
import noNestedTouchables from './no-nested-touchables';
import noTestIdAsLabel from './no-test-id-as-label';
import textInputHasLabel from './text-input-has-label';

export const rules = {
  'has-accessibility-hint': hasAccessibilityHint,
  'has-accessibility-props': hasAccessibilityProps,
  'has-accessible-name': hasAccessibleName,
  'has-autofill-props': hasAutofillProps,
  'has-valid-accessibility-actions': hasValidAccessibilityActions,
  'has-valid-accessibility-component-type': hasValidAccessibilityComponentType,
  'has-valid-accessibility-descriptors': hasValidAccessibilityDescriptors,
  'has-valid-accessibility-ignores-invert-colors': hasValidAccessibilityIgnoresInvertColors,
  'has-valid-accessibility-language': hasValidAccessibilityLanguage,
  'has-valid-accessibility-live-region': hasValidAccessibilityLiveRegion,
  'has-valid-accessibility-role': hasValidAccessibilityRole,
  'has-valid-accessibility-state': hasValidAccessibilityState,
  'has-valid-accessibility-states': hasValidAccessibilityStates,
  'has-valid-accessibility-traits': hasValidAccessibilityTraits,
  'has-valid-accessibility-value': hasValidAccessibilityValue,
  'has-valid-aria-props': hasValidAriaProps,
  'has-valid-important-for-accessibility': hasValidImportantForAccessibility,
  'no-disabled-font-scaling': noDisabledFontScaling,
  'no-hint-repeats-label': noHintRepeatsLabel,
  'no-nested-touchables': noNestedTouchables,
  'no-test-id-as-label': noTestIdAsLabel,
  'text-input-has-label': textInputHasLabel,
} satisfies Record<string, Rule.RuleModule>;

export type RuleName = keyof typeof rules;
