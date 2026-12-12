# FlagScore

Marcador de flag football hecho con Expo (SDK 54) y Expo Router.

## Qué hace

- Marcador con los dos equipos lado a lado, reloj de juego y posesión.
- Anotación de TD (+6), conversiones de 1 y 2, y safety (+2), con dorsal opcional.
- Downs, tiempos muertos por mitad, descanso y prórroga por rondas de conversión.
- El partido en curso se guarda solo: si cierras la app, sigue donde lo dejaste.
- Historial de actas con buscador, resumen por equipo, jugada a jugada y compartir.
- Tema claro/oscuro, tamaño de texto, vibración y pantalla siempre encendida.

## Arrancar

```bash
npm install
npx expo start
```

## Versión web (GitHub Pages)

Cada push a `main` compila la web y la publica con GitHub Actions
(`.github/workflows/deploy-web.yml`). Funciona sin conexión una vez cargada.

Configuración inicial (una sola vez): en el repositorio, **Settings → Pages →
Build and deployment → Source: GitHub Actions**.

Para instalarla en Android: abre la URL en Chrome → menú ⋮ → **Añadir a pantalla
de inicio** (o **Instalar aplicación**).

Compilar la web en local:

```bash
EXPO_BASE_URL=/FlagFootballScoreboard npm run build:web   # genera dist/
```

## Estructura

```
app/                 Rutas (Expo Router)
  (tabs)/            Inicio, Historial, Ajustes
  match.tsx          Pantalla del marcador
  new-match.tsx      Configurar un partido nuevo
  acta/[id].tsx      Detalle de un partido guardado
components/          UI compartida y piezas del marcador
state/               Estado del partido (reducer) y ajustes, con persistencia
lib/                 Tipos, formato y haptics
constants/theme.ts   Paletas, colores de equipo y medidas
```
