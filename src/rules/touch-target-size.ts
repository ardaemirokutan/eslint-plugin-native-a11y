import type { Scope } from 'eslint';
import type * as JSX from 'estree-jsx';
import {
  createRule,
  numberOption,
  optionsSchema,
  STRING_LIST_SCHEMA,
  stringListConfig,
} from '../util/create-rule';
import { isTouchable } from '../util/components';
import { elementName, getProp, hasSpreadProps } from '../util/jsx';
import { attributeExpression, attributeValue, objectEntries, unwrap } from '../util/static-value';

/** WCAG 2.5.8 asks for 24 CSS pixels. Set `minimumSize` to 44 (iOS) or 48 (Android) to be stricter. */
const DEFAULT_MINIMUM_SIZE = 24;

const GROWING_KEYS: readonly string[] = ['flex', 'flexGrow', 'flexBasis', 'alignSelf'];

type Dimension = 'width' | 'height';
const DIMENSIONS: readonly Dimension[] = ['width', 'height'];
/** A number is a known size. `unknown` means a dynamic value or an unresolved style. */
type Size = number | 'unknown' | undefined;
interface Sheet {
  readonly declarator: JSX.VariableDeclarator;
  readonly styles: ReadonlyMap<string, JSX.ObjectExpression>;
}
type Sheets = Map<string, Sheet>;

interface Candidate {
  readonly opening: JSX.JSXOpeningElement;
  readonly style: JSX.JSXAttribute;
  readonly scope: Scope.Scope;
}

/** `const styles = StyleSheet.create({ ... })` at the top of the file: name -> key -> style object. */
function collectSheets(body: readonly JSX.Node[]): Sheets {
  const sheets: Sheets = new Map();
  for (const statement of body) {
    const declaration =
      statement.type === 'ExportNamedDeclaration' && statement.declaration ? statement.declaration : statement;
    // A `let` or `var` sheet can be reassigned later, so only `const` is trusted.
    if (declaration.type !== 'VariableDeclaration' || declaration.kind !== 'const') continue;
    for (const declarator of declaration.declarations) {
      const { id, init } = declarator;
      if (id.type !== 'Identifier' || !init) continue;
      const call = unwrap(init);
      if (call.type !== 'CallExpression' || call.callee.type !== 'MemberExpression') continue;
      const { object, property } = call.callee;
      if (object.type !== 'Identifier' || object.name !== 'StyleSheet') continue;
      if (property.type !== 'Identifier' || property.name !== 'create') continue;
      const [argument] = call.arguments;
      const sheet = argument === undefined ? undefined : unwrap(argument);
      if (sheet?.type !== 'ObjectExpression') continue;
      const { entries, isComplete } = objectEntries(sheet);
      // A spread or computed key may add or replace styles, so the sheet can't be trusted.
      if (!isComplete) continue;
      const styles = new Map<string, JSX.ObjectExpression>();
      for (const entry of entries) {
        const value = unwrap(entry.valueNode);
        if (value.type === 'ObjectExpression') styles.set(entry.key, value);
      }
      sheets.set(id.name, { declarator, styles });
    }
  }
  return sheets;
}

function findVariable(scope: Scope.Scope | null, name: string): Scope.Variable | undefined {
  for (let current = scope; current !== null; current = current.upper) {
    const variable = current.set.get(name);
    if (variable !== undefined) return variable;
  }
  return undefined;
}

/** The style objects in a `style` value, in order. `undefined` marks one we can't read. */
function flattenStyle(
  input: JSX.Node,
  sheets: Sheets,
  scope: Scope.Scope,
  out: (JSX.ObjectExpression | undefined)[],
): void {
  const node = unwrap(input);
  if (node.type === 'ArrayExpression') {
    for (const element of node.elements) {
      if (element === null || element.type === 'SpreadElement') out.push(undefined);
      else flattenStyle(element, sheets, scope, out);
    }
  } else if (node.type === 'ObjectExpression') {
    out.push(node);
  } else if (node.type === 'Literal' && (node.value === null || node.value === false)) {
    // `style={[a, false]}` adds nothing.
  } else if (node.type === 'MemberExpression' && node.object.type === 'Identifier' && !node.computed && node.property.type === 'Identifier') {
    const sheet = sheets.get(node.object.name);
    // A local `styles` (a parameter, a hook result) is not the top-level sheet.
    const variable = findVariable(scope, node.object.name);
    const isSheet = sheet !== undefined && variable?.defs.some((def) => def.node === sheet.declarator) === true;
    out.push(isSheet ? sheet.styles.get(node.property.name) : undefined);
  } else {
    out.push(undefined);
  }
}

/** The size the style ends up with: later entries win, as in React Native. */
function effectiveSizes(style: JSX.Node, sheets: Sheets, scope: Scope.Scope): Record<Dimension, Size> {
  const sizes: Record<Dimension, Size> = { width: undefined, height: undefined };
  // minWidth/minHeight, flex and alignSelf can make a target bigger than its width and
  // height, so an axis they may touch is left alone.
  const hasMinimum: Record<Dimension, boolean> = { width: false, height: false };
  const objects: (JSX.ObjectExpression | undefined)[] = [];
  flattenStyle(style, sheets, scope, objects);
  for (const object of objects) {
    const { entries, isComplete } = object ? objectEntries(object) : { entries: [], isComplete: false };
    for (const { key, value } of entries) {
      for (const dimension of DIMENSIONS) {
        if (key === dimension) {
          sizes[dimension] = value.known && typeof value.value === 'number' ? value.value : 'unknown';
        } else if (GROWING_KEYS.includes(key) || key === `min${dimension === 'width' ? 'Width' : 'Height'}`) {
          hasMinimum[dimension] = true;
        }
      }
    }
    // A style we can't read, or a spread, may set any of them; entries don't keep their order.
    if (!isComplete) {
      for (const dimension of DIMENSIONS) {
        sizes[dimension] = 'unknown';
        hasMinimum[dimension] = true;
      }
    }
  }
  for (const dimension of DIMENSIONS) if (hasMinimum[dimension]) sizes[dimension] = 'unknown';
  return sizes;
}

/** Extra touchable pixels on the two sides of an axis, or `undefined` when hitSlop is dynamic. */
function hitSlopExtra(hitSlop: JSX.JSXAttribute | undefined, sides: readonly [string, string]): number | undefined {
  if (hitSlop === undefined) return 0;
  const value = attributeValue(hitSlop);
  if (!value.known) return undefined;
  if (value.value === undefined || value.value === null) return 0;
  if (typeof value.value === 'number') return value.value * 2;
  if (typeof value.value !== 'object') return undefined;
  let extra = 0;
  for (const side of sides) {
    const amount: unknown = Reflect.get(value.value, side);
    if (amount === undefined) continue;
    if (typeof amount !== 'number') return undefined;
    extra += amount;
  }
  return extra;
}

export default createRule('touch-target-size', {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow touchables whose `width` or `height` is below the minimum touch target size (WCAG 2.5.8) when no `hitSlop` makes up the difference.',
    },
    schema: optionsSchema(
      { minimumSize: { type: 'number', minimum: 1 }, touchables: STRING_LIST_SCHEMA },
      { allowUnknown: false },
    ),
    messages: {
      tooSmall:
        'This touch target is {{dimensions}}, below the minimum of {{minimum}}. Make it larger, or add hitSlop that makes up the difference.',
    },
  },
  create(context) {
    const minimum = numberOption(context.options, 'minimumSize', DEFAULT_MINIMUM_SIZE);
    const touchables = stringListConfig(context.options, context.settings, 'touchables');
    const candidates: Candidate[] = [];
    return {
      JSXOpeningElement(node) {
        if (!isTouchable(elementName(node), touchables)) return;
        // A spread may carry the style or the hitSlop.
        if (hasSpreadProps(node.attributes)) return;
        const style = getProp(node.attributes, 'style');
        if (style !== undefined) candidates.push({ opening: node, style, scope: context.sourceCode.getScope(node) });
      },
      'Program:exit'() {
        const sheets = collectSheets(context.sourceCode.ast.body);
        for (const { opening, style, scope } of candidates) {
          const expression = attributeExpression(style);
          if (expression === undefined) continue;
          const sizes = effectiveSizes(expression, sheets, scope);
          const hitSlop = getProp(opening.attributes, 'hitSlop');
          const small: string[] = [];
          for (const dimension of DIMENSIONS) {
            const size = sizes[dimension];
            const extra = hitSlopExtra(hitSlop, dimension === 'width' ? ['left', 'right'] : ['top', 'bottom']);
            if (typeof size === 'number' && extra !== undefined && size + extra < minimum) {
              small.push(`${dimension} ${size}${extra > 0 ? ` (with hitSlop ${size + extra})` : ''}`);
            }
          }
          if (small.length > 0) {
            context.report({
              node: style,
              messageId: 'tooSmall',
              data: { dimensions: small.join(' and '), minimum: String(minimum) },
            });
          }
        }
      },
    };
  },
});
