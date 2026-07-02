# Hoja de Ruta del Proyecto - Versión Web
## Fase 1: Configuración del Entorno Web 🟢
- [x] Inicialización del proyecto con Vite + React 18 + TypeScript
- [x] Configuración de Tailwind CSS con paleta "Noche de Secretos"
- [x] Variables de estilo Neo-Brutalista reutilizables (neoCard, neoButtonPink, etc.)
- [x] Firebase Web SDK configurado (Firestore + Auth anónimo)
- [x] Estructura de carpetas: pages/, components/, services/, config/, types/
- [x] App.tsx con React Router (6 rutas)
- [x] Tipos TypeScript migrados (Player, Room, Vote)
- [x] Servicios migrados a Firebase Web SDK (roomService, gameService, scrutinyService)
- [x] Páginas placeholder: Home, Lobby, Question, Voting, Results, FinalPodium
- [x] Componente Raccoon SVG inline (mapache detective)
- [x] TypeScript declarations para Firebase modules (vite-env.d.ts)
## Fase 2: Sistema de Salas y Autenticación 🟢
- [x] Home.tsx: Crear sala (genera código 4 dígitos), unirse con código, apodo
- [x] Lobby.tsx: onSnapshot real-time para lista de jugadores, host detection, auto-navigate
- [x] roomService: subscribeRoom() y subscribePlayers() con onSnapshot
- [x] roomService.generatePlayerId() con localStorage para persistir ID de sesión
- [x] Detección automática de host via room.hostId === playerId
- [x] Transición automática lobby → question cuando status cambia
## Fase 3: Mecánica de Juego y Votación 🟢
- [x] Question.tsx: Muestra pregunta gigante, host inicia votación, transición auto a voting
- [x] Voting.tsx: Grid de jugadores, voto anónimo, modal confirmación Neo-Brutalista
- [x] gameService: 4 categorías con 70+ preguntas (General, Picosa, Tabú, Convivencia)
- [x] gameService: submitVote() escribe a VOTES_COLLECTION sin voterId (anónimo)
- [x] Transiciones automáticas question → voting → results
## Fase 4: Escrutinio y Animaciones Web 🟢
- [x] Results.tsx: Fisher-Yates shuffle al abrir urna, Raccoon escarbando animado
- [x] Results.tsx: Reveal de votos uno por uno con slide-in Tailwind, vote cards apilados
- [x] Results.tsx: Botón "Ver Podio 🏆" amarillo neón al completar escrutinio
- [x] FinalPodium.tsx: Podio Top 3 con alturas diferentes y confetti CSS puro
- [x] FinalPodium.tsx: #1 con crownPulse animation + corona gigante
- [x] FinalPodium.tsx: Host puede resetear ronda con roomService.resetRound()
## Fase 5: Monetización y Pulido Final 🟢
- [x] AdBannerWeb.tsx: Banner responsivo fijo inferior con estética Neo-Brutal
- [x] AdBannerWeb.tsx integrado en Home.tsx y Lobby.tsx
- [x] adRewardWebService.ts: Servicio simulado de rewarded ads con modal Neo-Brutal
- [x] Question.tsx: Categorías premium (Picosa/Tabú) disparan rewarded ad antes de pregunta
- [x] PWA manifest + service worker con Workbox precaching (vite-plugin-pwa)
- [x] Pulido visual final y responsive (timeout grid responsive, layout consistente)

## Estado Actual
- **Compilación**: 0 errores TypeScript, build exitoso
- **PWA**: Manifest webmanifest, service worker con precaching, icono SVG
- **Flujo completo**: Home → Lobby → Voting → Results → Podium → nextRound
- **Auth**: Google Auth + Anónimo
- **Avatares**: 12 animales emoji (sin photoURL)
- **Siguiente**: Deploy a parties.fpgames.studio
