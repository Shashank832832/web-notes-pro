# Web Notes Pro

A Chrome extension for taking screenshots and managing web notes with ease.

## Features

- **Screenshot Capture** - Take screenshots directly from your browser
- **Notes Management** - Organize and manage notes efficiently
- **Local Storage** - All notes are stored locally in your browser
- **PDF Export** - Export screenshots and notes as PDF documents
- **User-Friendly Dashboard** - Clean interface for managing your content

## Installation

1. Clone this repository or download the source code
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in the top right)
4. Click "Load unpacked" and select this folder
5. The extension will appear in your Chrome toolbar

## Files Overview

- `manifest.json` - Chrome extension configuration
- `background.js` - Service worker for background tasks
- `content.js` - Content script for web page interaction
- `dashboard.html` - Main UI for the extension
- `dashboard.js` - Dashboard logic and functionality
- `db.js` - Database/storage management
- `libs/jspdf.umd.min.js` - PDF generation library

## Usage

1. Click the extension icon in your Chrome toolbar
2. Use the dashboard to manage your screenshots and notes
3. Export notes as PDF when needed

## Version

Current version: 1.5

## License

MIT License - see LICENSE file for details

## Contributing

Contributions are welcome! Feel free to submit issues and pull requests.
