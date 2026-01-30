# 🎵 WhatMeListenTo

**WhatMeListenTo** is a lightweight browser extension and OBS overlay system designed to broadcast your currently playing tracks from **YouTube Music** directly into your stream.

By leveraging **OBS WebSocket v5**, it pushes metadata like title, artist, and album art in real-time with zero noticeable lag.

---

## ✨ Features

* **Real-time Detection:** Instantly reflects track changes, pauses, and resumes.
* **Direct OBS Integration:** Uses the `CallVendorRequest` protocol to emit events directly to your Browser Source.
* **Dynamic Visuals:** Features a modern glassmorphism UI with an animated equalizer that reacts to the playback state.
* **Auto-Reconnect:** The background service worker automatically attempts to restore the connection if OBS is closed or restarted.

---

## 🛠 Project Structure

The project is divided into two logical components:

* 📂 **/ext**: The browser extension (Manifest v3).
* `content.js`: Scrapes metadata from the YouTube Music interface.
* `background.js`: Manages the WebSocket connection to OBS.


* 📂 **/source**: The visual presentation layer.
* `browser.html`: The customizable HTML/CSS overlay for OBS.



---

## 🚀 Installation & Setup

### 1. Install the Extension

1. Open any Chromium-based browser (Chrome, Edge, etc.).
2. Navigate to `chrome://extensions/`.
3. Enable **Developer mode** in the top right.
4. Click **Load unpacked** and select the `/ext` folder.

### 2. Configure OBS WebSocket

1. Ensure you are using **OBS Studio 28.0** or newer (WebSocket v5 is built-in).
2. Go to **Tools** -> **WebSocket Server Settings**.
3. Enable the server (default port is `4455`).
4. *Note:* The current version is configured for connections without a password.

### 3. Add the Overlay to OBS

1. Create a new **Browser Source** in your OBS scene.
2. Check **Local file** and browse to `browser.html` in the `/source` folder.
3. Set width to `500` and height to `200` (adjustable to your liking).
4. Start playing music on [music.youtube.com](https://music.youtube.com) and the overlay will appear automatically.

---

## 🎨 Customization

### Styling

You can modify the appearance directly in the `<style>` tag of `browser.html`. For example, to change the equalizer color:

```css
.eq-bar {
  background: linear-gradient(to top, #1db954, #1ed760); /* Spotify Green */
}

```

### Technical Detail

The extension communicates with OBS via the `obs-browser` vendor name, allowing the overlay to listen for the `whomelistento_track` event without needing a local web server.

---

## 📄 License

This project is released under the **MIT License**.