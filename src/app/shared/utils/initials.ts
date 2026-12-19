/** Iniciais do primeiro e do último nome, para avatar: "Ana de Souza" → "AS"; "Ana" → "A". */
export function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  const picked = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts;
  return picked.map((part) => part?.[0]?.toUpperCase() ?? '').join('');
}
