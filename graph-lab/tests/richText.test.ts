import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { RichText } from '../src/ui/RichText';

describe('讲义内联排版', () => {
  it('加粗可以跨过公式和交叉引用，同时保留反引号内的代码', () => {
    const html = renderToStaticMarkup(React.createElement(RichText, { text: '**$k>3$ 才能用[[sec-2-2|此判据]]**，见 `low[u]`。' }));
    expect(html).toMatch(/<strong>.*katex.*此判据.*<\/strong>/);
    expect(html).toContain('<code>low[u]</code>');
    expect(html).not.toContain('**');
  });
  it('保留转义美元和未配对的标记，按普通文本显示标签', () => {
    const html = renderToStaticMarkup(React.createElement(RichText, { text: '\\$5、**未配对、<img>' }));
    expect(html).toContain('$5、**未配对、&lt;img&gt;');
  });
});

it('带编号的双美元公式使用独立公式模式，不影响前后行内公式', () => {
  const text = String.raw`顶点集 $V$ 的度数和 $$\sum d(v)=2m\tag{7.2}$$，其中 $m$ 是弧数。`;
  const html = renderToStaticMarkup(React.createElement(RichText, { text }));
  expect(html).not.toContain('katex-error');
  expect(html).toContain('katex-display');
  expect(html.match(/class="katex"/g)).toHaveLength(3);
  expect(html).not.toContain('$');
});
