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
  species: NamedAPIResource // just a ref; genus/description live on /pokemon-species
  types: PokemonTypeSlot[]
  abilities: PokemonAbilitySlot[]
  sprites: PokemonSprites
}

/* ---------- GET /pokemon-species/{name|id} — raw API shape ---------- */

export interface PokemonGenus {
  genus: string
  language: NamedAPIResource
}

export interface PokemonFlavorTextEntry {
  flavor_text: string
  language: NamedAPIResource
  version: NamedAPIResource
}

export interface PokemonSpecies {
  id: number
  name: string
  /** Eighths female: 0-8. -1 means genderless. */
  gender_rate: number
  genera: PokemonGenus[]
  flavor_text_entries: PokemonFlavorTextEntry[]
}

/* ---------- GET /type/{name} — raw API shape ---------- */

export interface TypeDamageRelations {
  double_damage_from: NamedAPIResource[]
  double_damage_to: NamedAPIResource[]
  half_damage_from: NamedAPIResource[]
  half_damage_to: NamedAPIResource[]
  no_damage_from: NamedAPIResource[]
  no_damage_to: NamedAPIResource[]
}

export interface TypePokemonSlot {
  pokemon: NamedAPIResource
  slot: number
}

export interface TypeDetail {
  id: number
  name: PokemonType
  damage_relations: TypeDamageRelations
  /** Every Pokémon of this type — used for filter-by-type without fetching each candidate's detail. */
  pokemon: TypePokemonSlot[]
}

/* ---------- App-level, composed shape for PokemonDetailView ---------- */

export interface PokemonGenderRatio {
  male: number
  female: number
}

export interface PokemonFullDetail {
  id: number
  name: string
  image: string
  types: PokemonType[]
  weightKg: number
  heightM: number
  category: string
  abilities: string[]
  description: string
  /** null means genderless (e.g. Magnemite). */
  gender: PokemonGenderRatio | null
  weaknesses: PokemonType[]
}
