import axios from 'axios'
import type {
  Pokemon,
  PokemonDetail,
  PokemonListResponse,
  PaginatedPokemonList,
} from '@/types/pokemon.types'

const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2'

const httpClient = axios.create({
  baseURL: POKEAPI_BASE_URL,
  timeout: 10000,
})

/** Extracts the numeric Pokédex id from a resource URL, e.g. ".../pokemon/25/" -> 25 */
function extractIdFromUrl(url: string): number {
  const match = url.match(/\/(\d+)\/?$/)
  return match ? Number(match[1]) : 0
}

/** Official-artwork sprite CDN — the list endpoint returns no images, so we derive it from id. */
function buildArtworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
}

/**
 * GET /pokemon — classic (offset/limit) pagination.
 * Maps raw {name, url} entries into card-ready Pokemon records.
 * `count` is preserved because classic pagination needs it to render total pages.
 * `types` stays [] here — enriched per visible page in Fase 2 (usePokemonList).
 */
export async function getPokemonList(limit = 20, offset = 0): Promise<PaginatedPokemonList> {
  const { data } = await httpClient.get<PokemonListResponse>('/pokemon', {
    params: { limit, offset },
  })

  const results: Pokemon[] = data.results.map((entry) => {
    const id = extractIdFromUrl(entry.url)
    return { id, name: entry.name, image: buildArtworkUrl(id), types: [] }
  })

  return { count: data.count, results }
}

/** GET /pokemon/{name|id} — full detail payload (raw, untransformed). */
export async function getPokemonDetail(nameOrId: string | number): Promise<PokemonDetail> {
  const { data } = await httpClient.get<PokemonDetail>(`/pokemon/${nameOrId}`)
  return data
}

export default { getPokemonList, getPokemonDetail }
