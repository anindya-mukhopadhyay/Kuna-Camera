# 📸 Kuna Camera (LuminaCam Pro)

A modern, responsive, professional camera web application built with **React**, **Vite**, and modern **CSS**, featuring Snapchat-style AR filters, pro color grading looks, authentic camera sound effects, and high-resolution photo download.

---

## ✨ Features

- **📷 Live Viewfinder & Camera Stream**:
  - Full support for front selfie and rear environment cameras (`facingMode`).
  - Framing aspect ratios: **4:3 Classic**, **1:1 Square**, **16:9 Cinema**, and **Full**.
  - Interactive **Tap-to-Focus** with animated reticle and DSLR autofocus chime.
  - Level horizon balance indicator (turns emerald when level).
  - Rule of Thirds composition grid overlay.
  - Pro telemetry readout (ISO 100, 1/125s shutter, EV +0.0, live FPS counter, 4K UHD badge).
  - 3s / 5s / 10s countdown timer with audio beeps.
  - Screen flash strobe simulation.

- **🐶 Cute Snapchat-Style AR Filters (Real-Time Face Tracking)**:
  - Powered by **MediaPipe Face Landmarker** with smooth coordinate interpolation:
    - 🐶 **Puppy Dog**: Floppy puppy ears, glossy wet nose & tongue.
    - 🕶️ **Cool Shades**: Celebrity dark aviators with shine reflection highlights.
    - 🌸 **Flower Crown**: Pastel blooming roses, daisies & leaf wreath.
    - 🐱 **Kawaii Kitty**: White/pink cat ears, heart nose & whiskers.
    - 🐰 **Fluffy Bunny**: Tall fluffy ears with twitchy pink nose.
    - 💖 **Heart Blush**: Rosy airbrush cheeks & floating neon hearts.
    - 👑 **Royal Crown**: 24K gold imperial crown with rubies & sapphires.
    - 🥸 **Gentleman**: Curled vintage handlebar mustache & monocle.
    - 👽 **Cyber Visor**: Glowing futuristic sci-fi HUD visor.
    - ✨ **Fairy Dust**: Shimmering golden stars & magic dust.

- **🎞️ Pro Photographic Color Grades**:
  - **Original**: Crisp, true-to-life tone.
  - **Kodak Film**: Warm 35mm analog grain and vintage vignette.
  - **Leica Noir**: High-contrast dramatic black and white.
  - **Cyberpunk 2077**: Deep cyan and neon magenta duotone.
  - **Golden Hour**: Sunset amber warmth and golden glow.
  - **Soft Glam**: Radiant skin glow and gentle pink bloom.
  - **Teal & Orange**: Hollywood cinematic color grading.
  - **Vivid Pop**: Punchy saturation and contrast.

- **📥 Photo Review, Adjustments & Download**:
  - High-resolution composite capture directly from the camera sensor.
  - One-click instant download (`LuminaCam_YYYYMMDD_HHMMSS.jpg`).
  - Post-capture sliders: Brightness, Contrast, Saturation, Warmth, and Vignette.
  - Local session gallery with thumbnail badges.
  - Built-in Virtual Studio Camera simulator for testing on devices without webcams.

---

## 🛠️ Tech Stack

- **React 18**
- **Vite 5**
- **MediaPipe Tasks Vision** (`@mediapipe/tasks-vision`)
- **Web Audio API** (Procedural camera shutter and timer synthesizer)
- **Lucide React** (Icons)
- **Canvas Confetti**

---

## 🚀 Getting Started

1. **Clone the repository**:
   ```bash
   git clone https://github.com/anindya-mukhopadhyay/Kuna-Camera.git
   cd Kuna-Camera
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

---

## 📄 License

MIT
