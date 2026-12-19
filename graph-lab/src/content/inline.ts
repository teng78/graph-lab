// Keep the renderer and the content check on the same token boundaries.
// Match a display equation before a single dollar, even inside bold text.
export function inlineTokens(text: string) {
  return text.matchAll(/\\\$|\$\$[^$]+\$\$|\$[^$]+\$|\*\*|\[\[[^\]]+\]\]|`[^`\n]+`/g);
}

export function mathToken(token: string) {
  if (!token.startsWith('$')) return null;
  const display = token.startsWith('$$');
  return { tex: display ? token.slice(2,-2) : token.slice(1,-1), display };
}
