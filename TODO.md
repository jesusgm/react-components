# TODO — Componentes pendientes

Lista de átomos, moléculas y organismos que faltan en la librería, ordenada por fases.

## Leyenda

- `- [ ]` pendiente · `- [x]` hecho · `- [~]` en curso (marca a mano)
- Prioridad: **A** alta · **M** media · **B** baja
- Formato: `**Nombre** (Tipo · prio) — motivo`

### Definición de hecho (aplica a cada componente)

Un componente solo se marca como hecho cuando cumple todo esto:

1. Código en `src/components/<atoms|molecules|organisms>/<nombre>/` (`index.tsx` + `styles.css`) usando los tokens del design system
2. Story `<nombre>.story.tsx` en `Atoms|Molecules|Organisms/<Nombre>`, siguiendo el patrón de `button.story.tsx`
3. Export en `src/components/index.ts` y entrada en `exports` de `package.json`
4. Revisado en tema claro y oscuro, y con navegación por teclado y ARIA
5. `npm run build` sin errores de tipos

---

## Fase 1 — Formularios

- [x] **Label** (Átomo · A) — accesibilidad (`htmlFor`); lo usan todos los campos
- [x] **TextInput** (Átomo · A) — base de cualquier formulario; usa `--control-height`
- [x] **Textarea** (Átomo · A) — campo de texto multilínea
- [x] **Checkbox** (Átomo · A) — formularios y selección de filas en Table
- [x] **Radio** (Átomo · A) — formularios
- [x] **Switch / Toggle** (Átomo · A) — ajustes on/off y cambio de tema
- [x] **FormField** (Molécula · A) — Label + campo + texto de ayuda + error
- [x] **Select** (Molécula · A) — sustituye al `<select>` nativo de Table
- [x] **Refactor de Table**: usar `Select` en lugar del `<select>` nativo (`organisms/table/index.tsx:133`)

## Fase 2 — Feedback

- [x] **Spinner** (Átomo · A) — estados de carga (Table, VirtualizedList, Chart)
- [x] **Badge / Tag** (Átomo · M) — estados y contadores; TagCloud podría reutilizarlo
- [x] **Alert / Banner** (Molécula · A) — usa `--color-success/warning/info/danger`
- [x] **Portal** (Infra) — primitiva para overlays; la necesita Toast
- [x] **Toast / Notifications + provider** (Organismo · A) — usa `--z-toast`

## Fase 3 — Overlays

- [x] **useClickOutside** (Infra · hook)
- [x] **useFocusTrap** (Infra · hook)
- [x] **useControllableState** (Infra · hook) — props controladas o no controladas
- [x] **Popover** (Molécula · M) — base de Tooltip, Dropdown y DatePicker
- [x] **Tooltip** (Molécula · A) — usa `--z-dropdown`; botones con solo icono
- [x] **Dropdown / Menu** (Molécula · A) — menús de acciones
- [x] **Modal / Dialog** (Organismo · A) — usa `--z-modal` y `--z-overlay`; con trampa de foco
- [x] **Drawer / Sheet** (Organismo · M) — panel lateral

## Fase 4 — Navegación y layout

- [x] **Tabs** (Molécula · A) — navegación muy común
- [x] **Pagination** (Molécula · A) — extraer de Table
- [x] **Refactor de Table**: usar `Pagination`
- [x] **Card** (Molécula · A) — contenedor muy común
- [x] **Breadcrumb** (Molécula · M) — navegación
- [x] **ThemeProvider / useTheme** (Infra) — cambio claro/oscuro
- [x] **Header / Navbar** (Organismo · M) — layout de app, con toggle de tema
- [x] **Sidebar / NavMenu** (Organismo · M) — layout de app

## Fase 5 — Resto, por prioridad

### Prioridad media
- [x] **Avatar** (Átomo · M) — listas y cabeceras
- [x] **Link** (Átomo · M) — enlace con estilos del sistema
- [x] **Heading / Text** (Átomo · M) — tipografía con `--font-size-*`
- [x] **Skeleton** (Átomo · M) — carga de contenido
- [x] **ProgressBar** (Átomo · M) — subidas en FileInput, progreso del VideoPlayer
- [x] **SearchInput** (Molécula · M) — input con icono y botón de limpiar; filtrado en Table/List
- [x] **Accordion** (Molécula · M) — contenido plegable
- [x] **EmptyState** (Molécula · M) — Table o List sin datos
- [x] **Form** (Organismo · M) — validación y envío con FormField
- [x] **Combobox / Autocomplete** (Organismo · M) — Select con búsqueda (Popover + List)
- [x] **DatePicker / Calendar** (Organismo · M) — complejo, pero muy demandado

### Prioridad baja
- [x] **Divider** (Átomo · B) — separadores
- [x] **Kbd** (Átomo · B) — atajos en Terminal, Editor y Presenter
- [x] **VisuallyHidden** (Átomo · B) — utilidad de accesibilidad
- [x] **ButtonGroup / SegmentedControl** (Molécula · B) — grupo de opciones
- [x] **NumberStepper** (Molécula · B) — input numérico con +/-
- [x] **Rating** (Molécula · B) — valoraciones
- [x] **CommandPalette** (Organismo · B) — encaja con Terminal y Editor
- [x] **Wizard / Steps** (Organismo · B) — flujos de varios pasos
