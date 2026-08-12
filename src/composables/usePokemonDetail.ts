import { ref, watch, type Ref } from 'vue'
import { getPokemonDetail, getPokemonSpecies, getTypeDetail } from '@/services/pokeApi'
import { formatName } from '@/utils/text'
import type { PokemonFlavorTextEntry, PokemonFullDetail, PokemonGenus, PokemonType } from '@/types/pokemon.types'

function pickLocalized<T extends { language: { name: string } }>(entries: T[]): T | undefined {
  return entries.find((e) => e.language.name === 'es') ?? entries.find((e) => e.language.name === 'en')
}

function resolveCategory(genera: PokemonGenus[]): string {
  return pickLocalized(genera)?.genus ?? ''
}

function resolveDescription(entries: PokemonFlavorTextEntry[]): string {
  const entry = pickLocalized(entries)
  return entry ? entry.flavor_text.replace(/[\n\f\r]+/g, ' ').replace(/\s+/g, ' ').trim() : ''
}

function resolveGender(genderRate: number): PokemonFullDetail['gender'] {
  if (genderRate < 0) return null
  const female = (genderRate / 8) * 100
  return { male: 100 - female, female }
}

/**
 * Union of each type's `double_damage_from`, minus anything any of the
 * Pokémon's type(s) resists or nullifies — a dual-type Pokémon can be
 * genuinely neutral to a type that only one of its two types is weak to
 * (e.g. Skarmory is Steel/Flying: Steel is weak to Fighting, but Flying
 * resists it, netting neutral overall).
 */
async function resolveWeaknesses(types: PokemonType[]): Promise<PokemonType[]> {
  const typeDetails = await Promise.all(types.map((t) => getTypeDetail(t)))

  const weaknesses = new Set<PokemonType>()
  for (const detail of typeDetails) {
    for (const entry of detail.damage_relations.double_damage_from) {
      weaknesses.add(entry.name as PokemonType)
    }
  }
  for (const detail of typeDetails) {
    for (const entry of [...detail.damage_relations.half_damage_from, ...detail.damage_relations.no_damage_from]) {
      weaknesses.delete(entry.name as PokemonType)
    }
  }
  return [...weaknesses]
}

/** Fetches + composes detail, species, and type data into one UI-ready shape. Reactive to `name`. */
export function usePokemonDetail(name: Ref<string>) {
  const detail = ref<PokemonFullDetail | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  let requestId = 0

  async function load() {
    const thisRequest = ++requestId
    const targetName = name.value
    isLoading.value = true
    error.value = null

    try {
      const [rawDetail, species] = await Promise.all([
        getPokemonDetail(targetName),
        getPokemonSpecies(targetName),
      ])
      const types = rawDetail.types.map((t) => t.type.name as PokemonType)
      const weaknesses = await resolveWeaknesses(types)

      if (thisRequest !== requestId) return

      detail.value = {
        id: rawDetail.id,
        name: formatName(rawDetail.name),
        image:
          rawDetail.sprites.other?.['official-artwork']?.front_default ??
          rawDetail.sprites.front_default ??
          '',
        types,
        weightKg: rawDetail.weight / 10,
        heightM: rawDetail.height / 10,
        category: resolveCategory(species.genera),
        abilities: rawDetail.abilities.map((a) => formatName(a.ability.name)),
        description: resolveDescription(species.flavor_text_entries),
        gender: resolveGender(species.gender_rate),
        weaknesses,
      }
    } catch {
      if (thisRequest !== requestId) return
      error.value = 'No pudimos cargar este Pokémon. Revisa tu conexión e inténtalo de nuevo.'
    } finally {
      if (thisRequest === requestId) isLoading.value = false
    }
  }

  watch(name, load, { immediate: true })

  return { detail, isLoading, error, retry: load }
}
