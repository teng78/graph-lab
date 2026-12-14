import React from 'react';
import katex from 'katex';
import { Link } from './Router';
import { resolveXref } from '../content/xref';

/**
 * 富文本：$...$ 行内公式（KaTeX）、**加粗**、[[id]] 交叉引用。
 * 公式过长时局部横向滚动，不撑破正文。
 */
export function RichText({ text, className }: { text: string; className?: string }) {
  const parts = splitMath(text);
  return (
    <span className={className}>
      {parts.map((p, i) =>
        p.type === 'math' ? (
          <span key={i} className="math-scroll">
            <Math tex={p.value} />
          </span>
        ) : (
          <React.Fragment key={i}>{renderInline(p.value)}</React.Fragment>
        ),
      )}
    </span>
  );
}

export function Math({ tex, display = false }: { tex: string; display?: boolean }) {
  let html = '';
  try {
    html = katex.renderToString(tex, { throwOnError: false, displayMode: display, output: 'html' });
  } catch {
    html = '';
  }
  if (!html) return <code>{tex}</code>;
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

export function MathBlock({ tex }: { tex: string }) {
  let html = '';
  try {
    html = katex.renderToString(tex, { throwOnError: false, displayMode: true, output: 'html' });
  } catch {
    html = '';
  }
  return (
    <div className="math-scroll" style={{ margin: '10px 0' }}>
      {html ? <span dangerouslySetInnerHTML={{ __html: html }} /> : <code>{tex}</code>}
    </div>
  );
}

type Part = { type: 'text' | 'math'; value: string };

function splitMath(text: string): Part[] {
  const out: Part[] = [];
  let i = 0;
  let buf = '';
  while (i < text.length) {
    const c = text[i];
    if (c === '\\' && text[i + 1] === '$') {
      buf += '$';
      i += 2;
      continue;
    }
    if (c === '$') {
      const end = text.indexOf('$', i + 1);
      if (end > i) {
        if (buf) out.push({ type: 'text', value: buf });
        buf = '';
        out.push({ type: 'math', value: text.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }
    buf += c;
    i++;
  }
  if (buf) out.push({ type: 'text', value: buf });
  return out;
}

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\[\[[^\]]+\]\])/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('**')) {
      nodes.push(<strong key={k++}>{tok.slice(2, -2)}</strong>);
    } else {
      const id = tok.slice(2, -2);
      const [target, label] = id.split('|');
      const hit = resolveXref(target);
      const to = hit ? `#/${hit.sectionId}${hit.anchor ? `#${hit.anchor}` : ''}` : `#/${target}`;
      nodes.push(
        <Link key={k++} to={to} className={hit ? 'xref' : 'xref missing'}>
          {label ?? hit?.label ?? target}
        </Link>,
      );
    }
    last = m.index + tok.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}
