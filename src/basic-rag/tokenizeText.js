const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from',
  'has', 'he', 'in', 'is', 'it', 'its', 'of', 'on', 'that', 'the',
  'to', 'was', 'were', 'will', 'with', 'who', 'his'
]);

export function tokenizeText(text, { minLength = 2, removeStopWords = true } = {}) {
  if (!text) return [];

  // 1. Lowercase and normalize accents (e.g., "café" -> "cafe")
  const normalized = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  // 2. Extract alphanumeric words across Unicode scripts
  const rawTokens = normalized.match(/[\p{L}\p{N}_]+/gu) || [];

  // 3. Filter by length and stop words
  return rawTokens.filter(token => {
    if (token.length < minLength) return false;
    if (removeStopWords && STOP_WORDS.has(token)) return false;
    return true;
  });
}

// Example:
tokenizeText("The quick brown fox jumps over the café!");
// Output: ['quick', 'brown', 'fox', 'jumps', 'over', 'cafe']
