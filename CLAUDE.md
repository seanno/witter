# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Architecture

Witter is a full-stack web application with a React frontend and Java backend server that acts as a proxy for external APIs. The architecture consists of:

- **Frontend (client/)**: React + Vite application using Tailwind CSS, displaying cards for ferries, weather, and useful links
- **Backend (server/)**: Java server using the shutdownhook toolbox library, serves the React app and proxies API calls
- **Build System**: Integrated build process that packages the frontend into the backend JAR

## Key Components

### Frontend (`client/`)
- React 19 with JSX components
- Vite for development and build tooling
- Tailwind CSS for styling
- Cards-based UI displaying different data sources (Ferries, Weather, Links)

### Backend (`server/`)
- Java 8 application using Maven
- Custom shutdownhook toolbox library for web server functionality
- Proxy server that forwards requests to configured external APIs
- Serves static content from embedded ZIP file

## Development Commands

### Frontend Development
```bash
cd client/
npm run dev          # Start development server
npm run build        # Build for production
npm run lint         # Run ESLint
npm run preview      # Preview production build
```

### Backend Development
```bash
cd server/
mvn clean package    # Build Java application
mvn test            # Run tests
```

### Full Build Process
```bash
./fullbuild.sh       # Complete build: client + toolbox dependency + server
./fullbuild.sh skip_toolbox  # Skip rebuilding toolbox dependency
```

## Build Integration

The client build automatically copies to the server via `copyToServer.sh`, which:
1. Creates a dist-zip copy with self-referencing configuration
2. Packages it as `clientSite.zip` in server resources
3. Gets embedded in the final JAR for serving

## Configuration

- **Server config**: JSON files in `server/` (e.g., `config-dev.json`)
- **Client config**: `public/env.js` for runtime configuration
- **Proxy URLs**: Configured in server config to map tags to external APIs

## Testing

- Frontend: ESLint for code quality
- Backend: JUnit 4 tests in `src/test/`
- Run tests: `mvn test` (server) or check for test scripts in client package.json