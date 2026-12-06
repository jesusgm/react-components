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

- [ ] **Label** (Átomo · A) — accesibilidad (`htmlFor`); lo usan todos los campos
- [ ] **TextInput** (Átomo · A) — base de cualquier formulario; usa `--control-height`
- [ ] **Textarea** (Átomo · A) — campo de texto multilínea
- [ ] **Checkbox** (Átomo · A) — formularios y selección de filas en Table
- [ ] **Radio** (Átomo · A) — formularios
- [ ] **Switch / Toggle** (Átomo · A) — ajustes on/off y cambio de tema
- [ ] **FormField** (Molécula · A) — Label + campo + texto de ayuda + error
- [ ] **Select** (Molécula · A) — sustituye al `<select>` nativo de Table
- [ ] **Refactor de Table**: usar `Select` en lugar del `<select>` nativo (`organisms/table/index.tsx:133`)

## Fase 2 — Feedback

- [ ] **Spinner** (Átomo · A) — estados de carga (Table, VirtualizedList, Chart)
- [ ] **Badge / Tag** (Átomo · M) — estados y contadores; TagCloud podría reutilizarlo
- [ ] **Alert / Banner** (Molécula · A) — usa `--color-success/warning/info/danger`
- [ ] **Portal** (Infra) — primitiva para overlays; la necesita Toast
- [ ] **Toast / Notifications + provider** (Organismo · A) — usa `--z-toast`

## Fase 3 — Overlays

- [ ] **useClickOutside** (Infra · hook)
- [ ] **useFocusTrap** (Infra · hook)
- [ ] **useControllableState** (Infra · hook) — props controladas o no controladas
- [ ] **Popover** (Molécula · M) — base de Tooltip, Dropdown y DatePicker
- [ ] **Tooltip** (Molécula · A) — usa `--z-dropdown`; botones con solo icono
- [ ] **Dropdown / Menu** (Molécula · A) — menús de acciones
- [ ] **Modal / Dialog** (Organismo · A) — usa `--z-modal` y `--z-overlay`; con trampa de foco
- [ ] **Drawer / Sheet** (Organismo · M) — panel lateral

## Fase 4 — Navegación y layout

- [ ] **Tabs** (Molécula · A) — navegación muy común
- [ ] **Pagination** (Molécula · A) — extraer de Table
- [ ] **Refactor de Table**: usar `Pagination`
- [ ] **Card** (Molécula · A) — contenedor muy común
- [ ] **Breadcrumb** (Molécula · M) — navegación
- [ ] **ThemeProvider / useTheme** (Infra) — cambio claro/oscuro
- [ ] **Header / Navbar** (Organismo · M) — layout de app, con toggle de tema
- [ ] **Sidebar / NavMenu** (Organismo · M) — layout de app

## Fase 5 — Resto, por prioridad

### Prioridad media
- [ ] **Avatar** (Átomo · M) — listas y cabeceras
- [ ] **Link** (Átomo · M) — enlace con estilos del sistema
- [ ] **Heading / Text** (Átomo · M) — tipografía con `--font-size-*`
- [ ] **Skeleton** (Átomo · M) — carga de contenido
- [ ] **ProgressBar** (Átomo · M) — subidas en FileInput, progreso del VideoPlayer
- [ ] **SearchInput** (Molécula · M) — input con icono y botón de limpiar; filtrado en Table/List
- [ ] **Accordion** (Molécula · M) — contenido plegable
- [ ] **EmptyState** (Molécula · M) — Table o List sin datos
- [ ] **Form** (Organismo · M) — validación y envío con FormField
- [ ] **Combobox / Autocomplete** (Organismo · M) — Select con búsqueda (Popover + List)
- [ ] **DatePicker / Calendar** (Organismo · M) — complejo, pero muy demandado

### Prioridad baja
- [ ] **Divider** (Átomo · B) — separadores
- [ ] **Kbd** (Átomo · B) — atajos en Terminal, Editor y Presenter
- [ ] **VisuallyHidden** (Átomo · B) — utilidad de accesibilidad
- [ ] **ButtonGroup / SegmentedControl** (Molécula · B) — grupo de opciones
- [ ] **NumberStepper** (Molécula · B) — input numérico con +/-
- [ ] **Rating** (Molécula · B) — valoraciones
- [ ] **CommandPalette** (Organismo · B) — encaja con Terminal y Editor
- [ ] **Wizard / Steps** (Organismo · B) — flujos de varios pasos
