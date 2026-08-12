/** The 18 canonical Pokémon types, exactly as returned by PokeAPI's `type.name`. */
export type PokemonType =
  | 'normal' | 'fire' | 'water' | 'electric' | 'grass' | 'ice'
  | 'fighting' | 'poison' | 'ground' | 'flying' | 'psychic' | 'bug'
  | 'rock' | 'ghost' | 'dragon' | 'dark' | 'steel' | 'fairy'

/** Generic {name, url} reference shape PokeAPI uses everywhere. */
export interface NamedAPIResource {
  name: string
  url: string
}

/* ---------- GET /pokemon (list) — raw API shape ---------- */

export interface PokemonListResponse {
  count: number
  next: string | null
  previous: string | null
  results: NamedAPIResource[]
}

/* ---------- App-level, UI-ready shapes ---------- */

/** Card-ready Pokémon, mapped from a list entry by pokeApi.getPokemonList. */
export interface Pokemon {
  id: number
  name: string
  image: string
  /** Not returned by the list endpoint — stays [] until enriched (Fase 2, usePokemonList). */
  types: PokemonType[]
}

export interface PaginatedPokemonList {
  count: number
  results: Pokemon[]
}

/* ---------- GET /pokemon/{name|id} — raw API shape ---------- */

export interface PokemonTypeSlot {
  slot: number
  type: NamedAPIResource // .name is a PokemonType (cast at the boundary when you read it)
}

export interface PokemonAbilitySlot {
  ability: NamedAPIResource
  is_hidden: boolean
  slot: number
}

export interface PokemonSprites {
  front_default: string | null
  front_shiny: string | null
  other?: {
    'official-artwork'?: { front_default: string | null }
    home?: { front_default: string | null }
  }
}

export interface PokemonDetail {
  id: number
  name: string
  height: number // decimetres — divide by 10 for metres
  weight: number // hectograms — divide by 10 for kilograms
  base_experience: number
  species: NamedAPIResource // just a ref; genus/description live on /pokemon-species (Fase 2)
  types: PokemonTypeSlot[]
  abilities: PokemonAbilitySlot[]
  sprites: PokemonSprites
}
