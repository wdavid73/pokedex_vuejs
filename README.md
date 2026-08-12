# Pokédex — Prueba Técnica Global66

Pokédex con buscador, filtro por tipo y favoritos, construida con Vue 3 sobre la [PokeAPI](https://pokeapi.co/). El diseño de referencia entregado era mobile; esta implementación lo adapta a desktop/web (navbar lateral, grid responsive, modal de filtro centrado), que es donde corre la app final.

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Vue 3 (Composition API, `<script setup>`) |
| Build tool | Vite |
| Lenguaje | TypeScript |
| Estado global | Pinia (favoritos, persistido con `pinia-plugin-persistedstate`) |
| HTTP client | Axios |
| Routing | Vue Router |
| Estilos | Tailwind CSS v4 |
| Testing | Vitest + Vue Test Utils + happy-dom |
| Data source | [PokeAPI](https://pokeapi.co/) — sin auth |

## Cómo correr el proyecto

```bash
npm install
npm run dev       # servidor de desarrollo
npm run build     # type-check (vue-tsc) + build de producción
npm run preview   # sirve el build de dist/
npm run test      # corre la suite de Vitest una vez
npm run test:watch
```

Requiere Node **≥20.19 o ≥22.12** (ver nota en "Notas conocidas" más abajo si usás una versión intermedia como 22.6).

## Estructura

```
src/
├── assets/            # ilustraciones e iconos de tipo (SVG), provistos por diseño
├── components/
│   ├── common/         # LoadingSpinner, ErrorState, PaginationControls
│   ├── filters/         # TypeFilterModal
│   └── pokemon/         # PokemonCard, PokemonTypeBadge, FavoriteButton
├── composables/        # usePokemonList, usePokemonDetail, useShare, useDebouncedRef, useTypeColors
├── services/pokeApi.ts # cliente Axios + caché en memoria, único punto de contacto con la API
├── stores/favorites.store.ts
├── types/pokemon.types.ts
├── utils/text.ts
└── views/              # una vista por ruta
```

## Decisiones de arquitectura

**Servicio de datos centralizado.** `pokeApi.ts` es el único módulo que le habla a la PokeAPI. Los composables (`usePokemonList`, `usePokemonDetail`) orquestan *qué* pedir y cuándo; el servicio solo sabe *cómo* pedirlo y mapear la respuesta cruda. El mapeo tipo → color (`useTypeColors.ts`) y tipo → ícono (`assets/type-icons/index.ts`) están centralizados en un solo lugar cada uno, consumidos por `PokemonCard`, `PokemonTypeBadge`, la vista de detalle y el modal de filtro — nunca redefinidos por componente.

**Volumen de datos.** La PokeAPI expone ~1350 Pokémon sin endpoint de búsqueda ni de filtro por texto, así que el diseño evita dos extremos: no trae la base completa (evita transferir/parsear miles de fichas), y no dispara una llamada por tecla tipeada. En concreto:
- El listado usa **paginación clásica** contra el endpoint crudo (`limit`/`offset`) — cada página trae solo los ~20 Pokémon visibles.
- El **buscador por nombre** no tiene endpoint dedicado, así que `getAllPokemonNames()` trae una sola vez el índice completo de `{nombre, url}` (~90KB, sin sprites ni stats) y lo cachea para toda la sesión; el filtrado de texto ocurre en cliente sobre ese índice liviano.
- El **filtro por tipo** reutiliza `GET /type/{nombre}`, que ya trae la lista completa de Pokémon de ese tipo — evita pedir el detalle de cada uno de los ~1350 solo para chequear su tipo.
- Sea cual sea el camino (paginado, búsqueda o filtro), el **detalle completo** (necesario para mostrar tipos en la tarjeta) solo se pide para los Pokémon de la página actual, nunca para el set completo de candidatos.
- Todas las respuestas (`detail`, `species`, `type`) se cachean en memoria por `id`/`nombre` en `pokeApi.ts`, compartidas entre el listado y el detalle — entrar y salir de una ficha ya visitada no vuelve a pedir nada.
- El buscador tiene **debounce** (350ms) sobre el disparo del filtrado/fetch, no sobre lo que se ve tipeado en el input — el campo se siente instantáneo, la llamada de red espera a que el usuario pare de escribir.

**Debilidades de tipo dual.** El cálculo no es una unión ingenua de `double_damage_from` de cada tipo: también resta lo que cualquiera de los dos tipos resiste o anula. Por ejemplo Charizard (Fuego/Volador) no figura débil a Tierra pese a que Fuego solo sí lo sería, porque Volador es inmune a Tierra — verificado contra la mecánica real del juego.

**Favoritos.** Persistidos en Pinia vía `pinia-plugin-persistedstate` (localStorage), sin backend. El store guarda el objeto `Pokemon` completo (no solo el id) para que `FavoritesView` renderice sin volver a pedir nada a la API. Al marcar como favorito desde el detalle se usa el slug de la ruta, no el nombre ya formateado para mostrar — si se guardara el nombre formateado ("Charizard"), el link de vuelta a `/pokemon/charizard` fallaría (la PokeAPI es case-sensitive en minúsculas).

**Adaptación mobile → desktop.** El mockup original es mobile (bottom-nav, tarjetas en lista vertical, modal de filtro tipo bottom-sheet, swipe-to-delete en favoritos). La adaptación a desktop/web reemplaza cada uno de esos patrones: sidebar fijo a la izquierda desde `768px`, grid responsive de tarjetas (2 a 5 columnas según ancho), modal de filtro centrado, y un botón de eliminar que aparece al hacer hover sobre la tarjeta de favorito en vez de deslizar.

## Notas conocidas

- **Node 22.6 en Windows**: Vite 8 bundlea con Rolldown, cuyo binario nativo es una dependencia opcional que npm omite en silencio si el `engines` de Node no matchea exactamente. Ya está resuelto (el binario está fijado como `devDependency` regular en `package.json`), pero si cloná el repo en otra máquina con una versión de Node "intermedia" (ni `^20.19` ni `>=22.12`) y ves un error de "Cannot find native binding" al correr `npm run dev`/`build`, correr `npm install` de nuevo alcanza — el fix ya está commiteado.
- **Regiones** y **Perfil** son placeholders visuales ("¡Muy pronto disponible!") — están fuera del alcance funcional definido en la prueba, igual que en el mockup original.
- Los ~18 iconos de tipo (SVG) y las ilustraciones de estado (Magikarp de error, Jigglypuff de "muy pronto", entrenadores del onboarding) fueron provistos por diseño; se conservan además las capturas completas del mockup y un set anterior incompleto de iconos en `src/assets/` como referencia, sin usarse en ningún componente.

## Tests

`npm run test` corre 13 tests sobre los tres focos que pedía la prueba: `usePokemonList` (paginación, búsqueda, filtro por tipo con unión y deduplicado, manejo de errores), `useShare` (copiado exitoso, error de portapapeles, reinicio del timer de feedback) y el store de favoritos (agregar/quitar/remover). La API se mockea a nivel de `pokeApi.ts`; no hay llamadas de red reales en la suite.
