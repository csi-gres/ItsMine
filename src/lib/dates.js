export function parseEventDate(value) {
  if (!value) return null;
  const direct = new Date(value);
  if (!Number.isNaN(direct.getTime())) return direct;
  const cleaned = value.replace(/(\d+)(st|nd|rd|th)/gi, '$1').trim();
  const parsed = new Date(cleaned);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatEventDate(value, options = { year: 'numeric', month: 'short', day: 'numeric' }) {
  const parsed = parseEventDate(value);
  if (!parsed) return value || '';
  return parsed.toLocaleDateString('en-IN', options);
}
