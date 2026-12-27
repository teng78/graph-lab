import type { Section } from '../content/types';
import { questionPosition } from '../content/study';
import { sectionQuestions } from '../content/thinking';

export function outlineOf(section: Section) {
  const items: { id: string; label: string; lab: boolean }[] = [];
  const core = section.chapter <= 10;
  if (core && section.number.endsWith('.1')) items.push({ id: 'overview', label: '本章主要内容', lab: false });
  if (core) items.push({ id: 'memory', label: '概念速记', lab: false });
  items.push({ id: 'review', label: '考点速览', lab: false });
  if (core) items.push({ id: 'visual', label: '动手看 · 图解', lab: true });
  const at = questionPosition(section);
  for (const [i, b] of section.blocks.entries()) {
    if (core && i === at) items.push(
      { id: 'transfer', label: '跨章想一想', lab: false },
      { id: 'thinking', label: sectionQuestions(section.number).length ? '思考题详解' : '相关思考题', lab: false },
    );
    if (b.kind === 'heading' && b.anchor && b.level === 3) {
      items.push({ id: b.anchor, label: b.text, lab: false });
    } else if (b.kind === 'lab') {
      items.push({ id: b.lab.id, label: b.lab.title.replace(/^[①-⑩]\s*/, ''), lab: true });
    }
  }
  const firstExercise = section.blocks.find(b => b.kind === 'exercise');
  const firstCards = section.blocks.find(b => b.kind === 'cards');
  if (firstExercise?.kind === 'exercise' && !items.some(item => item.label.includes('练习')))
    items.push({ id: firstExercise.exercise.id, label: '本节练习', lab: false });
  if (firstCards?.kind === 'cards' && firstCards.cards.length && !items.some(item => item.label.includes('复习卡')))
    items.push({ id: firstCards.cards[0].id, label: '复习卡', lab: false });
  return items;
}
