/**
 * German pluralization helper.
 * Usage: pl(1, 'Seite', 'Seiten') → "1 Seite"
 *        pl(5, 'Seite', 'Seiten') → "5 Seiten"
 *        pl(0, 'Frage', 'Fragen') → "0 Fragen"
 */
export default function pl(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`;
}