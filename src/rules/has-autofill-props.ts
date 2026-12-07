import { createRule, optionsSchema } from '../util/create-rule';
import { elementName, getProp, hasSpreadProps } from '../util/jsx';
import { createReactNativeImportTracker } from '../util/react-native-imports';
import { looseBoolean } from '../util/static-value';

export default createRule('has-autofill-props', {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Enforce that a `TextInput` with `secureTextEntry` says what it is for, so password managers can fill it.',
    },
    schema: optionsSchema({}, { allowUnknown: false }),
    messages: {
      missingAutofill:
        'This secureTextEntry TextInput does not say what it is for, so password managers will not offer to fill it. Add autoComplete (for example "password") or textContentType, or autoComplete="off" to opt out.',
    },
  },
  create(context) {
    const textInput = createReactNativeImportTracker('TextInput');
    return {
      ImportDeclaration: textInput.visitImport,
      JSXOpeningElement(node) {
        if (!textInput.matches(elementName(node))) return;
        // A spread may carry autoComplete or textContentType.
        if (hasSpreadProps(node.attributes)) return;

        // Only `secureTextEntry` that is known to be on is reported: a variable may be false.
        if (looseBoolean(getProp(node.attributes, 'secureTextEntry')) !== true) return;

        // Any autoComplete or textContentType counts, including a dynamic one and "off".
        if (getProp(node.attributes, 'autoComplete') !== undefined) return;
        if (getProp(node.attributes, 'textContentType') !== undefined) return;

        context.report({ node, messageId: 'missingAutofill' });
      },
    };
  },
});
