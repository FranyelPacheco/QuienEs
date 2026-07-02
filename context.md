# Contexto del Proyecto: ¿Quién Es? Party Game
## 1. Descripción General
Aplicación web online estilo party game orientada a adolescentes y adultos. La dinámica consiste en salas de juego donde se lanza una categoría o pregunta "picosa", tabú o de convivencia en voz alta. Cada jugador vota de forma completamente anónima por un miembro de la sala. El flujo principal destaca por revelar los votos de uno en uno con una animación interactiva para generar tensión, debate y drama entre los participantes.
- Nombre Oficial: "¿Quién Es? Party Game"
- Nombre de Proyecto (Web): QuienEs
- Dominio objetivo: parties.fpgames.studio

## 2. Identidad Visual y Estilo Gráfico
- Estilo: Caricaturesco, audaz, estilo Comic Pop / Neo-Brutalismo con bordes negros gruesos y fuentes tipográficas grandes.
- Paleta de Colores ("Noche de Secretos"):
  - Fondo Principal: Morado Oscuro / Violeta Profundo (#2B1B3D)
  - Énfasis / Botones: Rosa Neón / Magenta (#FF2A7A)
  - Contraste / Contadores: Amarillo Neón / Lima (#CCFF00)
  - Texto: Blanco Hueso (#F5F5F5)
- Personaje Principal: Un mapache travieso vestido de detective de incógnito (sombrero y gafas de estrella) que saca físicamente los "papeles de votación" de una urna digital.

## 3. Stack Tecnológico
- Frontend: React 18 + Vite + TypeScript + Tailwind CSS.
- Backend/Base de Datos: Firebase (Firestore para sincronización en tiempo real y Firebase Authentication para sesiones anónimas rápidas).
- Iconos: Lucide React.
- Routing: React Router DOM v6.

## 4. Arquitectura de Base de Datos Inicial (Firestore)
- Colección: rooms -> {roomId} -> code (string), status (string: 'waiting', 'question', 'voting', 'counting', 'results'), currentQuestion (string), hostId (string)
- Colección: players -> {playerId} -> name (string), isHost (boolean), avatar (string), roomId (string)
- Colección: votes -> {voteId} -> targetPlayerId (string), roomId (string) *(Sin voterId para anonimato)*.