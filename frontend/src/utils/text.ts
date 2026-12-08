/**
 * Raccourcit un texte au dernier mot entier avant `max` caractères et ajoute « … ».
 * À préférer à `line-clamp` pour un texte justifié : la coupe CSS étire la dernière
 * ligne visible, alors qu'ici le paragraphe se termine sur une vraie dernière ligne,
 * alignée à gauche.
 */
export function excerpt(text: string | null | undefined, max: number): string {
  const clean = (text ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max + 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : clean.slice(0, max)).replace(/[\s,;:.–-]+$/, '')}…`;
}
