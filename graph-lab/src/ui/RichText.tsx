import { inlineTokens, mathToken } from '../content/inline';
import React from 'react';
import katex from 'katex';
import { Link } from './Router';
import { resolveXref } from '../content/xref';

/**
 * 富文本：$...$ 行内公式（KaTeX）、**加粗**、[[id]] 交叉引用。
 * 公式过长时局部横向滚动，不撑破正文。
 */
export function RichText({ text, className }: { text: string; className?: string }) {
  return <span className={className}>{renderInline(text)}</span>;
}

/** 先解析行内标记，只按正文换行分段，保留公式、引用里的原始内容。 */
export function ReadingParagraphs({ text }: { text: string }) {
  const lines: React.ReactNode[][] = [[]];
  for (const node of renderInline(text)) {
    if (typeof node !== 'string') {
      lines[lines.length - 1].push(node);
      continue;
    }
    node.split(/\r?\n/).forEach((part, i) => {
      if (i) lines.push([]);
      if (part.trim()) lines[lines.length - 1].push(part);
      else if (part && !i && !node.includes('\n')) lines[lines.length - 1].push(part);
    });
  }
  return <>{lines.filter(line => line.length).map((line, i) => {
    if (line.length === 1 && React.isValidElement(line[0]) && line[0].type === 'strong') {
      return <div className="sub" key={i}>{line}</div>;
    }
    if (typeof line[0] === 'string' && /^[(（]\d+[)）]/.test(line[0])) {
      return <div className="statement-item" key={i}>{line}</div>;
    }
    return <p className="reading-paragraph" key={i}>{line}</p>;
  })}</>;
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

// 在同一轮解析中处理标记，避免加粗被中间的公式或引用拆开。
function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let open = -1;
  for (const m of inlineTokens(text)) {
    const token = m[0];
    const key = m.index!;
    const formula = mathToken(token);
    if (key > last) nodes.push(text.slice(last, key));
    if (token === '\\$') {
      nodes.push('$');
    } else if (formula) {
      nodes.push(<span key={key} className={formula.display ? 'math-scroll display-math' : 'math-scroll'}>
        <Math tex={formula.tex} display={formula.display} />
      </span>);
    } else if (token === '**') {
      if (open === -1) {
        open = nodes.length;
        nodes.push(token);
      } else {
        const content = nodes.splice(open);
        nodes.push(<strong key={key}>{content.slice(1)}</strong>);
        open = -1;
      }
    } else if (token.startsWith('`')) {
      nodes.push(<code key={key}>{token.slice(1, -1)}</code>);
    } else {
      const [target, label] = token.slice(2, -2).split('|');
      const hit = resolveXref(target);
      const to = hit ? `#/${hit.sectionId}${hit.anchor ? `#${hit.anchor}` : ''}` : `#/${target}`;
      nodes.push(
        <Link key={key} to={to} className={hit ? 'xref' : 'xref missing'}>
          {label ?? hit?.label ?? target}
        </Link>,
      );
    }
    last = key + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}
