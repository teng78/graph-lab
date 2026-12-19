import type { Section } from '../content/types';

export function outlineOf(section: Section) {
  const items = [{ id: 'review', label: '考点速览', lab: false }];
  for (const b of section.blocks) {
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
