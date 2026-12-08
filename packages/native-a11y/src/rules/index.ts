import type { AuditRule } from '../rule';
import adjustableHasValue from './adjustable-has-value';
import headingHasName from './heading-has-name';
import imageHasName from './image-has-name';
import labelNotTestId from './label-not-test-id';
import noDisabledFontScaling from './no-disabled-font-scaling';
import noNestedInteractive from './no-nested-interactive';
import pressableHasName from './pressable-has-name';
import pressableHasRole from './pressable-has-role';
import switchHasName from './switch-has-name';
import textContrast from './text-contrast';
import textInputHasName from './text-input-has-name';
import toggleHasState from './toggle-has-state';
import touchTargetSize from './touch-target-size';

/** Every rule, in the order their problems are reported. */
export const rules: readonly AuditRule[] = [
  pressableHasName,
  pressableHasRole,
  textInputHasName,
  imageHasName,
  headingHasName,
  switchHasName,
  toggleHasState,
  adjustableHasValue,
  noNestedInteractive,
  touchTargetSize,
  noDisabledFontScaling,
  labelNotTestId,
  textContrast,
];
