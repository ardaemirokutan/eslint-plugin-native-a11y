import rule from '../../src/rules/has-autofill-props';
import { jsxTester, tsxTester } from '../helpers/rule-tester';

jsxTester.run('has-autofill-props', rule, {
  valid: [
    '<TextInput secureTextEntry autoComplete="password" />',
    '<TextInput secureTextEntry textContentType="password" />',
    '<TextInput secureTextEntry autoComplete="new-password" textContentType="newPassword" />',
    // An explicit choice to opt out.
    '<TextInput secureTextEntry autoComplete="off" />',
    // Not a secure field.
    '<TextInput secureTextEntry={false} />',
    '<TextInput />',
    '<TextInput placeholder="Email" />',
    // Dynamic values: autoComplete may hold anything, and secureTextEntry may be false.
    '<TextInput secureTextEntry autoComplete={kind} />',
    '<TextInput secureTextEntry textContentType={isNew ? "newPassword" : "password"} />',
    '<TextInput secureTextEntry={hidden} />',
    '<TextInput secureTextEntry={!visible} />',
    // A spread may carry autoComplete or textContentType.
    '<TextInput secureTextEntry {...props} />',
    '<TextInput {...field} secureTextEntry />',
    // Custom components and other packages are someone else's job.
    '<PasswordInput secureTextEntry />',
    '<Input secureTextEntry />',
    "import { TextInput } from 'react-native-paper';\nconst f = () => <TextInput secureTextEntry />;",
  ],
  invalid: [
    { code: '<TextInput secureTextEntry />', errors: [{ messageId: 'missingAutofill' }] },
    { code: '<TextInput secureTextEntry={true} />', errors: [{ messageId: 'missingAutofill' }] },
    { code: '<TextInput secureTextEntry="true" />', errors: [{ messageId: 'missingAutofill' }] },
    {
      code: '<TextInput secureTextEntry value={password} onChangeText={setPassword} />',
      errors: [{ messageId: 'missingAutofill' }],
    },
    {
      // Unrelated props do not count.
      code: '<TextInput secureTextEntry autoCapitalize="none" keyboardType="default" />',
      errors: [{ messageId: 'missingAutofill' }],
    },
    {
      code: "import { TextInput as Field } from 'react-native';\nconst f = () => <Field secureTextEntry />;",
      errors: [{ messageId: 'missingAutofill' }],
    },
  ],
});

tsxTester.run('has-autofill-props (tsx)', rule, {
  valid: [
    '<TextInput secureTextEntry autoComplete={"password" as const} />',
    '<TextInput secureTextEntry textContentType={type satisfies string} />',
    '<TextInput secureTextEntry={hidden!} />',
    '<TextInput<Props> secureTextEntry autoComplete="password" />',
  ],
  invalid: [
    { code: '<TextInput secureTextEntry={true as boolean} />', errors: [{ messageId: 'missingAutofill' }] },
    {
      code: 'const f = (): JSX.Element => <TextInput secureTextEntry style={styles.input} />;',
      errors: [{ messageId: 'missingAutofill' }],
    },
  ],
});
