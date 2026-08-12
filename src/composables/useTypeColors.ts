import { TYPE_ICON_URLS } from '@/assets/type-icons'
import type { PokemonType } from '@/types/pokemon.types'

export const TYPE_COLORS: Record<PokemonType, string> = {
  normal: '#A8A878',
  fire: '#F08030',
  water: '#6890F0',
  electric: '#F8D030',
  grass: '#78C850',
  ice: '#98D8D8',
  fighting: '#C03028',
  poison: '#A040A0',
  ground: '#E0C068',
  flying: '#A890F0',
  psychic: '#F85888',
  bug: '#A8B820',
  rock: '#B8A038',
  ghost: '#705898',
  dragon: '#7038F8',
  dark: '#705848',
  steel: '#B8B8D0',
  fairy: '#EE99AC',
}

export const ALL_TYPES = Object.keys(TYPE_COLORS) as PokemonType[]

const FALLBACK_COLOR = '#68A090' // defensive default for any unmapped/unknown type string

export function useTypeColors() {
  function getTypeColor(type: PokemonType | string): string {
    return TYPE_COLORS[type as PokemonType] ?? FALLBACK_COLOR
  }

  /** Ready-to-bind inline style — use this instead of dynamic Tailwind classes (Tailwind v4 only scans literal class strings). */
  function getTypeStyle(type: PokemonType | string) {
    return { backgroundColor: getTypeColor(type) }
  }

  function getTypeIcon(type: PokemonType | string): string {
    return TYPE_ICON_URLS[type as PokemonType] ?? ''
  }

  return { typeColors: TYPE_COLORS, getTypeColor, getTypeStyle, getTypeIcon }
}
