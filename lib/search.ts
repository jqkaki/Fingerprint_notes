export function normalizedSearchText(value: string) {
  return value.toLowerCase().replace(/[\s_-]+/g, "");
}

export function fieldMatchesSearch(value: unknown, query: string) {
  const text = String(value ?? "").toLowerCase();
  const cleanQuery = query.trim().toLowerCase();
  if (!cleanQuery) return true;
  if (text.includes(cleanQuery)) return true;
  const compactQuery = normalizedSearchText(cleanQuery);
  return Boolean(compactQuery) && normalizedSearchText(text).includes(compactQuery);
}
