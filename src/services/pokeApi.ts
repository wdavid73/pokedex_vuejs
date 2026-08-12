import axios from 'axios'
import type {
  NamedAPIResource,
  Pokemon,
  PokemonDetail,
  PokemonListResponse,
  PaginatedPokemonList,
  PokemonSpecies,
  TypeDetail,
} from '@/types/pokemon.types'

const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2'

const httpClient = axios.create({
  baseURL: POKEAPI_BASE_URL,
  timeout: 10000,
})

/**
 * In-memory caches, module-scoped so they're shared by every composable/view
 * for the lifetime of the tab. Satisfies "caché de detalles ya consultados"
 * (spec §5) without the overhead of a Pinia store for what is just memoized
 * network responses, not app state.
 */
const detailCache = new Map<string, PokemonDetail>()
const speciesCache = new Map<string, PokemonSpecies>()
const typeCache = new Map<string, TypeDetail>()
let nameIndexCache: NamedAPIResource[] | null = null

/** Extracts the numeric Pokédex id from a resource URL, e.g. ".../pokemon/25/" -> 25 */
function extractIdFromUrl(url: string): number {
  const match = url.match(/\/(\d+)\/?$/)
  return match ? Number(match[1]) : 0
}

/** Official-artwork sprite CDN — the list endpoint returns no images, so we derive it from id. Exported for one-off lookups (e.g. Magikarp/Jigglypuff illustrations in empty/error states). */
export function buildArtworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
}

/** Maps a raw {name, url} entry (list or name-index) into a card-ready Pokemon, types still empty. */
export function mapEntryToPokemon(entry: NamedAPIResource): Pokemon {
  const id = extractIdFromUrl(entry.url)
  return { id, name: entry.name, image: buildArtworkUrl(id), types: [] }
}

/**
 * GET /pokemon — classic (offset/limit) pagination.
 * `count` is preserved because classic pagination needs it to render total pages.
 * `types` stays [] here — enriched per visible page by usePokemonList.
 */
export async function getPokemonList(limit = 20, offset = 0): Promise<PaginatedPokemonList> {
  const { data } = await httpClient.get<PokemonListResponse>('/pokemon', {
    params: { limit, offset },
  })

  return { count: data.count, results: data.results.map(mapEntryToPokemon) }
}

/**
 * Every {name, url} entry PokeAPI knows about, fetched once and cached for the
 * session. ~1350 entries, ~90KB — cheap enough to hold entirely in memory, and
 * it's what makes client-side name search possible (PokeAPI's list endpoint has
 * no search param). Per-entry detail is still only fetched for the page actually
 * on screen, never for the whole index — see usePokemonList.
 */
export async function getAllPokemonNames(): Promise<NamedAPIResource[]> {
  if (nameIndexCache) return nameIndexCache

  const { data: probe } = await httpClient.get<PokemonListResponse>('/pokemon', {
    params: { limit: 1 },
  })
  const { data: full } = await httpClient.get<PokemonListResponse>('/pokemon', {
    params: { limit: probe.count, offset: 0 },
  })

  nameIndexCache = full.results
  return nameIndexCache
}

/** GET /pokemon/{name|id} — full detail payload (raw, untransformed), cached by both id and name. */
export async function getPokemonDetail(nameOrId: string | number): Promise<PokemonDetail> {
  const cached = detailCache.get(String(nameOrId))
  if (cached) return cached

  const { data } = await httpClient.get<PokemonDetail>(`/pokemon/${nameOrId}`)
  detailCache.set(String(data.id), data)
  detailCache.set(data.name, data)
  return data
}

/** GET /pokemon-species/{name|id} — category, description, gender ratio. Cached by both id and name. */
export async function getPokemonSpecies(nameOrId: string | number): Promise<PokemonSpecies> {
  const cached = speciesCache.get(String(nameOrId))
  if (cached) return cached

  const { data } = await httpClient.get<PokemonSpecies>(`/pokemon-species/${nameOrId}`)
  speciesCache.set(String(data.id), data)
  speciesCache.set(data.name, data)
  return data
}

/** GET /type/{name} — used for `damage_relations.double_damage_from` (weaknesses). Cached by name. */
export async function getTypeDetail(typeName: string): Promise<TypeDetail> {
  const cached = typeCache.get(typeName)
  if (cached) return cached

  const { data } = await httpClient.get<TypeDetail>(`/type/${typeName}`)
  typeCache.set(typeName, data)
  return data
}

export default {
  getPokemonList,
  getAllPokemonNames,
  getPokemonDetail,
  getPokemonSpecies,
  getTypeDetail,
  mapEntryToPokemon,
}
