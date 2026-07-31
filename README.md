[![CI - Verify & Code Quality](https://github.com/Malex147/FlagFootballScoreboard/actions/workflows/ci.yml/badge.svg)](https://github.com/Malex147/FlagFootballScoreboard/actions/workflows/ci.yml)
[![Expo](https://img.shields.io/badge/Expo-v54.0-black?logo=expo)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React_Native-v0.81-61DAFB?logo=react)](https://reactnative.dev)
[![SonarCloud Quality Gate](https://sonarcloud.io/api/project_badges/measure?project=Malex147_FlagFootballScoreboard&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=Malex147_FlagFootballScoreboard)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**FlagScore** es una aplicación móvil desarrollada con **React Native** y **Expo** diseñada para actuar como marcador digital oficial en partidos de **Flag Football**, adaptada a las normativas de la IFAF. Ofrece una interfaz intuitiva, accesible y optimizada para ser utilizada a pie de campo bajo cualquier condición de luz.

---

## 🚀 Características Principales

- ⏱️ **Marcador en Tiempo Real**:
  - Control de cronómetro por mitad (10, 12, 15, 20 o 25 minutos).
  - Gestión de puntuación según regla oficial: Touchdowns (+6), Puntos Extra (+1 / +2) y Safety (+2).
  - Indicador visual de posesión de balón y contador de downs (1º a 4º down).
  - Deshacer última jugada (*Undo*) y ajuste manual de tiempo.

- 🏆 **Modo Prórroga (Overtime Shootout)**:
  - Sistema automático de desempate por rondas de intentos extra según reglamento IFAF.

- 📜 **Historial de Partidos**:
  - Guardado automático y persisnte de encuentros finalizados mediante `AsyncStorage`.
  - Buscador integrado por nombre de equipo.
  - Desglose detallado de eventos de cada partido.

- 🎨 **Personalización y Accesibilidad**:
  - Tema visual conmutable (Modo Claro, Modo Oscuro o Ajuste de Sistema).
  - Escala de texto dinámico (Pequeño, Normal, Grande) para máxima legibilidad desde la distancia.
  - Feedback háptico mediante vibración al registrar eventos clave.

- 🧪 **Suite de Pruebas Automatizadas**:
  - Tests unitarios de funciones y utilidades.
  - Tests de integración para cada pantalla (`HomeScreen`, `MatchScreen`, `HistoryScreen`, `SettingsScreen`).

---

## 🛠️ Tecnologías Utilizadas

- **Framework**: [Expo 54](https://expo.dev) / React Native 0.81
- **Navegación**: [Expo Router](https://docs.expo.dev/router/introduction)
- **Lenguaje**: TypeScript
- **Almacenamiento**: `@react-native-async-storage/async-storage`
- **Iconos y Estilos**: `@expo/vector-icons` y CSS/StyleSheets nativos
- **Testing**: Jest 29, `jest-expo`, `@testing-library/react-native`
- **Compilación / CI**: EAS Build (Expo Application Services)

---

## 💻 Instalación y Uso Local

### Requisitos Previos
- Node.js (v18 o superior)
- npm o yarn
- Aplicación **Expo Go** en tu dispositivo móvil o un emulador (Android Studio / Xcode)

### 1. Clonar el repositorio e instalar dependencias

```bash
# Clonar el proyecto
git clone https://github.com/Malex147/FlagFootballScoreboard.git
cd FlagFootballScoreboard

# Instalar dependencias
npm install
```

### 2. Iniciar el servidor de desarrollo

```bash
npm start
```

Escanea el código QR desde la app **Expo Go** (Android) o la cámara (iOS) para abrir el proyecto en tu dispositivo.

---

## 🧪 Ejecución de Tests

El proyecto cuenta con una suite completa de pruebas unitarias y de integración desarrolladas con Jest y React Native Testing Library.

```bash
# Ejecutar la suite de pruebas
npm test

# Ejecutar pruebas con reporte de cobertura (coverage)
npm run test:coverage
```

---

## 📱 Compilación del APK (Android)

Para generar un APK ejecutable de Android usando Expo Application Services (EAS):

```bash
# 1. Instalar EAS CLI de forma global (si no lo tienes)
npm install -g eas-cli

# 2. Iniciar sesión en Expo
eas login

# 3. Lanzar la compilación en la nube
eas build --platform android --profile preview
```

## 🔄 Integración Continua y Releases (GitHub Actions)

El repositorio incluye dos flujos de trabajo automatizados con GitHub Actions:

1. **Verificación Continua y Calidad de Código (`.github/workflows/ci.yml`)**:
   - Se ejecuta automáticamente en cada `push` o `Pull Request` a la rama `main`/`master`.
   - Realiza las siguientes verificaciones:
     - 🔍 **Linter**: `npm run lint`
     - 🏷️ **TypeScript**: `npx tsc --noEmit`
     - 🧪 **Tests & Cobertura**: `npm run test:coverage` (Genera e ignora informe HTML en los artefactos del CI).
     - 🛡️ **SonarCloud**: Análisis de vulnerabilidades de seguridad, *code smells* y porcentaje de cobertura.

2. **Compilación de APK Automatizada (`.github/workflows/build-apk.yml`)**:
   - Se ejecuta cuando creas una etiqueta de versión (ej: `v1.0.0`) o manualmente desde la pestaña *Actions*.
   - Compila el APK en la nube mediante EAS Build.
   - *Nota*: Requiere configurar la variable `EXPO_TOKEN` en *Settings > Secrets and variables > Actions* de tu repositorio.

3. **Mantenimiento Semanal de Dependencias (`.github/dependabot.yml`)**:
   - Revisa automáticamente cada lunes a las 09:00 (hora peninsular española) si hay actualizaciones de paquetes `npm` o `GitHub Actions`.
   - Abre Pull Requests automáticos cuando detecta versiones nuevas o parches de seguridad.

---

## 📁 Estructura del Proyecto

```text
FlagFootballScoreboard/
├── app/                  # Rutas y componentes principales (Expo Router)
│   ├── index.tsx         # Contenedor raíz con estado global de la app
│   └── pages/            # Pantallas del marcador
│       ├── _types.ts     # Interfaces, tipos y constantes
│       ├── HomeScreen.tsx
│       ├── MatchScreen.tsx
│       ├── HistoryScreen.tsx
│       └── SettingsScreen.tsx
├── __tests__/            # Suite de pruebas
│   ├── unit/             # Pruebas unitarias
│   └── integration/      # Pruebas de integración por pantalla
├── __mocks__/            # Mocks de módulos nativos para Jest
├── assets/               # Imágenes, iconos y splash screen
├── hooks/                # Hooks personalizados (tema, esquemas)
└── jest.config.js        # Configuración de pruebas
```

---

## 📄 Licencia

Este proyecto está bajo la licencia MIT. ¡Siéntete libre de contribuir o adaptar la aplicación a tus necesidades!
