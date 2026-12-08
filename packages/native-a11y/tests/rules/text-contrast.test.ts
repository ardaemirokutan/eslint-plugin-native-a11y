import rule from '../../src/rules/text-contrast';
import { h, testRule, text } from '../helpers';

const onWhite = (style: Record<string, unknown>) => h('View', { style: { backgroundColor: '#fff' } }, text('Total', { style }));

testRule(rule, {
  valid: [
    { name: 'passes: #767676 on white (4.54:1)', tree: onWhite({ color: '#767676' }) },
    { name: 'black on white, long hex and rgb()', tree: h('View', { style: { backgroundColor: 'rgb(255, 255, 255)' } }, text('Hi', { style: { color: '#000000' } })) },
    { name: 'named colours', tree: h('View', { style: { backgroundColor: 'White' } }, text('Hi', { style: { color: 'navy' } })) },
    { name: 'large text passes at 3:1', tree: onWhite({ color: '#777777', fontSize: 24 }) },
    { name: 'bold 18.66 is large', tree: onWhite({ color: '#777777', fontSize: 18.66, fontWeight: 'bold' }) },
    { name: 'numeric-string weight 700 is bold', tree: onWhite({ color: '#777777', fontSize: 19, fontWeight: '700' }) },
    { name: 'ancestor background, several levels up', tree: h('View', { style: { backgroundColor: '#000' } }, h('View', {}, text('Hi', { style: { color: '#fff' } }))) },
    { name: 'no literal background', tree: text('Hi', { style: { color: '#eee' } }) },
    { name: 'no literal color', tree: h('View', { style: { backgroundColor: '#fff' } }, text('Hi')) },
    { name: 'alpha text colour', tree: onWhite({ color: '#00000040' }) },
    { name: 'rgba text colour', tree: onWhite({ color: 'rgba(0, 0, 0, 0.2)' }) },
    { name: 'alpha background', tree: h('View', { style: { backgroundColor: 'rgba(255,255,255,0.5)' } }, text('Hi', { style: { color: '#eee' } })) },
    { name: 'transparent background stops the search', tree: h('View', { style: { backgroundColor: '#000' } }, h('View', { style: { backgroundColor: 'transparent' } }, text('Hi', { style: { color: '#111' } }))) },
    { name: 'dynamic colour (PlatformColor-like object)', tree: onWhite({ color: { semantic: 'label' } }) },
    { name: 'unknown colour name', tree: onWhite({ color: 'notacolor' }) },
    { name: 'unknown size: 3.5:1 could be large text', tree: onWhite({ color: '#808080' }) },
    { name: 'opacity', tree: h('View', { style: { backgroundColor: '#fff', opacity: 0.5 } }, text('Hi', { style: { color: '#bbb' } })) },
    { name: 'disabled ancestor', tree: h('View', { 'aria-disabled': true, style: { backgroundColor: '#fff' } }, text('Hi', { style: { color: '#bbb' } })) },
    { name: 'disabled via accessibilityState', tree: h('View', { accessibilityState: { disabled: true }, style: { backgroundColor: '#fff' } }, text('Hi', { style: { color: '#bbb' } })) },
    { name: 'opacity above the nearest background', tree: h('View', { style: { opacity: 0.5 } }, h('View', { style: { backgroundColor: '#fff' } }, text('Hi', { style: { color: '#bbb' } }))) },
    { name: 'disabled above the nearest background', tree: h('View', { 'aria-disabled': true }, h('View', { style: { backgroundColor: '#fff' } }, text('Hi', { style: { color: '#bbb' } }))) },
    { name: 'a Text that only wraps nested Text draws nothing itself', tree: h('View', { style: { backgroundColor: '#fff' } }, h('Text', { style: { color: '#ccc' } }, h('Text', { style: { color: '#000' } }, 'Hi'))) },
    { name: 'nested Text inherits large size from its parent Text', tree: h('View', { style: { backgroundColor: '#fff' } }, h('Text', { style: { fontSize: 24 } }, h('Text', { style: { color: '#777777' } }, 'Hi'))) },
    { name: 'nested Text inherits bold from its parent Text', tree: h('View', { style: { backgroundColor: '#fff' } }, h('Text', { style: { fontSize: 20, fontWeight: 'bold' } }, h('Text', { style: { color: '#777777' } }, 'Hi'))) },
    { name: 'nested Text overrides the inherited colour', tree: h('View', { style: { backgroundColor: '#fff' } }, h('Text', { style: { color: '#ccc' } }, h('Text', { style: { color: '#000' } }, 'Hi'))) },
  ],
  invalid: [
    { name: 'nested Text inherits its colour from the parent Text', tree: h('View', { style: { backgroundColor: '#fff' } }, h('Text', { style: { color: '#999999', fontSize: 16 } }, 'Hi ', h('Text', {}, 'there'))), messages: ['#999999 on #fff', '#999999 on #fff'] },
    { name: 'nested Text inherits a small size, so 4.5:1 applies', tree: h('View', { style: { backgroundColor: '#fff' } }, h('Text', { style: { fontSize: 16 } }, h('Text', { style: { color: '#777777' } }, 'Hi'))), messages: ['4.47:1'] },
    { name: '#777777 on white (4.47:1) at a known size', tree: onWhite({ color: '#777777', fontSize: 16 }), messages: ['contrast of 4.47:1'] },
    { name: 'light grey on white, unknown size', tree: onWhite({ color: '#999' }), messages: ['contrast of 2.84:1 (#999 on #fff), below 3:1'] },
    { name: 'large text still needs 3:1', tree: onWhite({ color: '#999999', fontSize: 24 }), messages: ['below 3:1'] },
    { name: 'bold below 18.66 is not large', tree: onWhite({ color: '#777777', fontSize: 18, fontWeight: 'bold' }), messages: ['below 4.5:1'] },
    { name: 'normal weight at 20 is not large', tree: onWhite({ color: '#777777', fontSize: 20 }), messages: ['below 4.5:1'] },
    { name: 'rgb() on a named colour', tree: h('View', { style: { backgroundColor: 'yellow' } }, text('Hi', { style: { color: 'rgb(255, 255, 200)' } })), messages: ['rgb(255, 255, 200) on yellow'] },
    { name: 'style arrays, nearest background wins', tree: h('View', { style: { backgroundColor: '#fff' } }, h('View', { style: [{}, { backgroundColor: '#222' }] }, text('Hi', { style: [{ color: '#333' }] }))), messages: ['#333 on #222'] },
  ],
});
