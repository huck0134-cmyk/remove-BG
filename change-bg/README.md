# Change BG — Automatic Background Remover & Editor

A clean, fast, client-side web application that removes photo backgrounds automatically and lets users download transparent PNGs or apply solid colors, gradients, and custom background photos.

## Features
- **Instant Upload**: Direct **Upload Photo** button and drag-and-drop zone right on the home screen.
- **Automatic AI Background Removal**: Runs directly in the browser (no paid API key or backend server required).
- **Transparent PNG Download**: Download the cutout image with a transparent background so users can edit it anywhere.
- **Add Background Options**:
  - **Transparent** (No background)
  - **Solid Colors** (15+ preset swatches + custom color picker)
  - **Gradients** (10 modern two-tone gradients)
  - **Custom Photo BG** (Upload any background photo + adjustable blur slider)
- **Hold to Compare**: Preview the original image anytime while editing.

## How to Run in VS Code (Live Server)
1. Extract this ZIP folder and open the `change-bg` folder in **VS Code**.
2. Install the **Live Server** extension (by Ritwick Dey) if you haven't already.
3. Right-click `index.html` and select **"Open with Live Server"** (or click **Go Live** at the bottom-right corner of VS Code).
4. Note: Because the AI model loads via ES module (`script.js`), always open it through **Live Server** (`http://127.0.0.1:5500`) rather than double-clicking the HTML file directly.
