# Proyecto: Pokédex — Prueba Técnica Global66 (Vue.js)

> **Fecha límite de entrega: viernes, 11:00 PM**
> **Rol:** Front End Developer — Global66 (Bogotá, presencial)

---

## 1. Contexto general

Prueba técnica para la vacante de Frontend Developer en Global66. Consiste en construir una **Pokédex con lista de favoritos**, consumiendo la PokeAPI, usando **Vue.js** (framework interno de Global66).

Los mockups originales entregados son **mobile**, pero un correo de seguimiento aclaró que el objetivo real es **adaptar ese diseño a formato desktop/web**, ya que la app final corre en navegador.

---

## 2. Stack técnico obligatorio y elegido

| Capa | Tecnología |
|---|---|
| Framework | Vue 3 (Composition API) |
| Build tool | Vite |
| Estado global | Pinia (store de favoritos, persistido) |
| HTTP client | Axios (o fetch nativo) |
| Routing | Vue Router |
| Estilos | CSS/SCSS modular o utility-first (a decidir) |
| Testing | Vitest + Vue Test Utils (extra, no excluyente) |
| Data source | [PokeAPI](https://pokeapi.co/) — sin auth |

### Endpoints
- `GET https://pokeapi.co/api/v2/pokemon` → lista
- `GET https://pokeapi.co/api/v2/pokemon/${name}` → detalle

---

## 3. Requisitos funcionales

1. **Listado de Pokémon** con búsqueda por nombre y filtro por tipo
2. **Detalle de Pokémon**: peso, altura, categoría, habilidad, género, debilidades, descripción
3. **Favoritos**: marcar/desmarcar desde tarjeta o detalle, persistidos en el store de Pinia (no backend)
4. **Botón compartir**: copia al portapapeles el nombre + atributos separados por coma
5. **Loading**: animación CSS sobre la pokebola
6. **Estados**: vacío (sin favoritos), error (falla de red, con botón "Reintentar")
7. **Tab "Regiones"**: placeholder "Muy pronto disponible" (fuera de alcance funcional)
8. **Adaptación a desktop/web** del diseño mobile de referencia

---

## 4. Especificaciones de diseño (mockups mobile de referencia)

### 4.1 Onboarding (2 pantallas)
- "Todos los Pokémon en un solo lugar" → botón Continuar
- "Mantén tu Pokédex actualizada" → botón Empecemos

### 4.2 Pokedex (listado)
- Buscador "Procurar Pokémon..." + lupa
- Tarjetas con fondo de color por tipo, N° de Pokédex, nombre, badges de tipo, imagen, ícono de favorito (♡/♥)
- Nav inferior (mobile): Pokedex | Regiones | Favoritos | Perfil → **en desktop: navbar/sidebar**

### 4.3 Filtro
- Modal "Filtra por tus preferencias" → sección "Tipo" con checkboxes (Agua, Dragón, Eléctrico, Hada, Fantasma, Fuego...) → botones Aplicar/Cancelar

### 4.4 Resultados filtrados
- "Se han encontrado N resultados" + link "Borrar filtro"

### 4.5 Detalle de Pokémon
- Header con color por tipo, botón volver, favorito
- Imagen grande, nombre, N°, badges de tipo, descripción
- Datos: Peso, Altura, Categoría, Habilidad
- Barra de género (♂/♀ %)
- Sección "Debilidades" (badges de tipos)

### 4.6 Favoritos
- Tarjetas horizontales, corazón relleno rojo
- Swipe-to-delete (mobile) → **en desktop: botón/ícono de eliminar visible u on-hover**
- Estado vacío: Magikarp gris + mensaje + instrucción

### 4.7 Regiones
- Placeholder: Jigglypuff gris + "¡Muy pronto disponible!"

### 4.8 Error
- Magikarp gris + "Algo salió mal..." + botón "Reintentar"

### 4.9 Patrón de color por tipo
- El color asociado a cada tipo (Planta=verde, Fuego=naranja, Veneno=morado, etc.) se repite en tarjeta, badge, header de detalle y debilidades. **Debe centralizarse en un único mapeo tipo → color**, no repetirse por componente.

---

## 5. Consideraciones de arquitectura (volumen de datos)

- **Paginación o scroll infinito** para el listado (la PokeAPI tiene cientos de Pokémon)
- **Caché de detalles ya consultados** para evitar llamadas repetidas al entrar/salir de una ficha
- **Debounce** en el buscador para no disparar filtrado en cada tecla
- **Componentes desacoplados**: tarjeta de Pokémon, badge de tipo, mapeo de colores y lógica de favoritos como piezas reutilizables entre Listado, Filtro y Favoritos
- Aplicar KISS, DRY, SOLID: separar lógica de datos (composables/services) de la presentación (componentes)

---

## 6. Estructura de proyecto propuesta

```
pokedex-global66/
├── public/
├── src/
│   ├── assets/                  # imágenes, iconos, ilustraciones de estado
│   ├── components/
│   │   ├── common/              # Button, Modal, LoadingSpinner, EmptyState, ErrorState
│   │   ├── pokemon/
│   │   │   ├── PokemonCard.vue
│   │   │   ├── PokemonTypeBadge.vue
│   │   │   ├── PokemonDetail.vue
│   │   │   └── FavoriteButton.vue
│   │   └── filters/
│   │       └── TypeFilterModal.vue
│   ├── composables/
│   │   ├── usePokemonList.ts    # fetch + paginación + caché
│   │   ├── usePokemonDetail.ts  # fetch de detalle + caché
│   │   ├── useShare.ts          # lógica de copiar al portapapeles
│   │   └── useTypeColors.ts     # mapeo centralizado tipo → color
│   ├── stores/
│   │   ├── favorites.store.ts   # Pinia — persistido
│   │   └── pokemon.store.ts     # Pinia — caché de lista/detalle (opcional)
│   ├── services/
│   │   └── pokeApi.ts           # cliente HTTP, endpoints centralizados
│   ├── views/
│   │   ├── OnboardingView.vue
│   │   ├── PokedexView.vue
│   │   ├── PokemonDetailView.vue
│   │   ├── FavoritesView.vue
│   │   └── RegionsView.vue      # placeholder
│   ├── router/
│   │   └── index.ts
│   ├── types/
│   │   └── pokemon.types.ts
│   ├── App.vue
│   └── main.ts
├── tests/
│   └── unit/                    # Vitest specs
├── README.md
└── package.json
```

---

## 7. Plan de fases (hoy martes → viernes 11 PM)

### Fase 1 — Setup y base de datos (hoy)
- [ ] Crear proyecto Vue 3 + Vite, instalar Pinia, Vue Router, Axios
- [ ] Definir estructura de carpetas
- [ ] Crear servicio `pokeApi.ts` con los 2 endpoints
- [ ] Definir tipos (`Pokemon`, `PokemonDetail`, `PokemonType`)
- [ ] Composable `useTypeColors` con el mapeo tipo → color

### Fase 2 — Listado y detalle (día 2)
- [ ] `PokedexView` con listado paginado/scroll infinito
- [ ] `PokemonCard` reutilizable
- [ ] Buscador con debounce
- [ ] `PokemonDetailView` con toda la info (peso, altura, género, debilidades)
- [ ] Loading con animación CSS sobre pokebola
- [ ] Estado de error con botón Reintentar

### Fase 3 — Favoritos y filtro (día 3)
- [ ] Store de Pinia para favoritos (persistencia en store, con `pinia-plugin-persistedstate` si aplica)
- [ ] `FavoriteButton` conectado al store, usado en card y detalle
- [ ] `FavoritesView` con estado vacío
- [ ] `TypeFilterModal` con checkboxes por tipo + Aplicar/Cancelar
- [ ] Botón "Compartir" → `useShare` → clipboard con nombre + atributos separados por coma

### Fase 4 — Adaptación desktop/web
- [ ] Rediseñar navegación mobile (bottom nav) → navbar/sidebar desktop
- [ ] Grid responsive de tarjetas (en vez de lista vertical única)
- [ ] Modal de filtro adaptado a pantalla ancha
- [ ] Revisar breakpoints y comportamiento en distintos anchos

### Fase 5 — Pulido, tests y entrega (viernes)
- [ ] Unit tests (composables clave: `usePokemonList`, `useShare`, store de favoritos)
- [ ] Revisión de accesibilidad básica y detalles visuales
- [ ] Escribir README: stack, decisiones técnicas, cómo correr el proyecto
- [ ] Subir a repo de GitHub, verificar que el link sea accesible
- [ ] Buffer para imprevistos antes de las 11 PM

---

## 8. Criterios de evaluación (recordatorio)

1. Repo en GitHub compartido
2. Buena implementación UI (código + visual)
3. Buena arquitectura y diseño de código
4. Buenas prácticas: KISS, DRY, SOLID
5. Unit tests (extra, no excluyente)
6. README con resumen de tecnologías y decisiones
7. Pensamiento sobre volumen de datos en el diseño de la solución

---

## 9. Notas abiertas / pendientes de decidir

- Confirmar librería de estilos (CSS puro/SCSS vs. utility-first) según preferencia de Wilson
- Confirmar si se usa `pinia-plugin-persistedstate` o persistencia manual con `localStorage` dentro del store
- Definir estrategia exacta de paginación (scroll infinito vs. "cargar más" vs. paginado clásico) para el layout desktop
