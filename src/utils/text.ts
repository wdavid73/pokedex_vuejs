/** PokeAPI names/abilities/types are lowercase-hyphenated slugs, e.g. "lightning-rod" -> "Lightning rod". */
export function formatName(slug: string): string {
  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

/** Zero-padded Pokédex number, e.g. 25 -> "#025". */
export function formatPokedexNumber(id: number): string {
  return `#${String(id).padStart(3, '0')}`
}
