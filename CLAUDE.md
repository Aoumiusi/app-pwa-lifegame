# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Conway's Game of Life Progressive Web App (PWA) implemented in Japanese. The entire application is contained within a single HTML file (`index.html`) with embedded CSS and JavaScript, making it a simple yet complete cellular automaton simulator.

## Architecture

- **Single-file application**: All code (HTML, CSS, JavaScript) is contained in `index.html`
- **PWA implementation**: Uses Service Worker (`service-worker.js`) and Web App Manifest (`manifest.json`) for offline capability and app-like behavior
- **Canvas-based rendering**: Game grid is rendered using HTML5 Canvas with responsive design
- **Local storage**: Game state is automatically saved and restored using localStorage

## Core Components

### GameOfLife Class (`index.html:329-772`)
- Main game engine handling grid logic, Conway's rules, and rendering
- Responsive canvas sizing with automatic grid recalculation
- Pattern placement system for common Life patterns (glider, pulsar, etc.)
- State persistence with automatic save/load

### Key Features
- Interactive cell drawing with mouse/touch support
- Predefined patterns: glider, pulsar, beacon, toad, block
- Variable speed simulation (1-10 levels)
- Keyboard shortcuts: Space (play/pause), C (clear), R (random), S (step), Escape (exit pattern mode)
- PWA functionality with offline support and app installation prompts

## Development Commands

Since this is a client-side only application, there are no build commands. Simply serve the files through a web server:

```bash
# Using Python's built-in server
python -m http.server 8000

# Using Node.js serve
npx serve .

# Using PHP's built-in server
php -S localhost:8000
```

## File Structure

- `index.html` - Complete application (HTML, CSS, JavaScript)
- `service-worker.js` - PWA service worker for caching and offline support
- `manifest.json` - PWA manifest for app installation
- `icon-*.png` - App icons for various sizes
- `lifegame_icon_1.svg` - Source icon file

## Key Implementation Details

- Grid size automatically calculated based on available screen space (`index.html:365-366`)
- Cell size fixed at 8px for optimal performance and visibility
- Conway's rules implemented in `update()` method (`index.html:557-577`)
- Pattern definitions stored as 2D arrays (`index.html:683-718`)
- Service worker uses cache-first strategy for offline functionality

## Testing

Test the application by:
1. Opening in a web browser
2. Testing responsive behavior on different screen sizes
3. Verifying PWA installation prompts appear
4. Testing offline functionality after initial load
5. Verifying pattern placement and simulation accuracy