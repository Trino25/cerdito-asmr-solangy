# 🐷✨ Cerdito ASMR en las Nubes — Regalo Interactivo para Solangy

Videojuego 3D expresivo, táctil y optimizado a **60 FPS** para celulares (Android, iOS e incluso dentro del navegador interno de WhatsApp) y PC. Construido con **Three.js (ES Modules vía CDN)** y **Web Audio API procedural** sin archivos MP3 externos ni necesidad de `npm install`.

---

## 📁 Estructura del Proyecto

```text
juego-cerdito-asmr-solangy/
├── index.html         # Pantalla inicial, importmap Three.js, HUD con cerdito y modal final
├── style.css          # Diseño mobile-first (touch-action: none, glassmorphism neón pastel)
├── README.md          # Esta guía
└── src/
    ├── character.js   # Cerdito 3D articulado (parpadeo, orejas, patitas, colita rizada, squash & stretch)
    ├── audio.js       # Motor ASMR multi-material (galleta, almohada, gelatina, thock, trampolín + háptica)
    ├── world.js       # 35 plataformas (5 tipos), partículas, atmósfera evolutiva y MENSAJES_SOLANGY
    └── main.js        # Jugabilidad 1 mano, cámara cinematográfica, asistencia magnética y Bloom 1/2 res
```

---

## ▶️ 1. Cómo probarlo en VS Code con Live Server

1. Descomprime **`juego-cerdito-asmr-solangy.zip`**.
2. Abre **Visual Studio Code** → **Archivo → Abrir carpeta...** y elige `juego-cerdito-asmr-solangy`.
3. Instala la extensión **Live Server** (si aún no la tienes) desde Extensiones (`Ctrl + Shift + X`).
4. Haz clic derecho sobre **`index.html`** → **"Open with Live Server"**.
5. Sube el volumen (o ponte audífonos) y presiona **Comenzar a saltar**.

> **Importante:** Por el uso de ES Modules (`importmap`), siempre ábrelo con **Live Server** (no con doble clic directo `file://`) y con internet activo para cargar Three.js desde CDN.

---

## 💖 2. Dónde editar los mensajes para Solangy

Abre **`src/world.js`** en VS Code. Justo en las primeras líneas encontrarás:

* **`MENSAJES_SOLANGY`**: Los **5 mensajes románticos** que aparecen al activar cada Trampolín de Cristal Neón (niveles 6, 12, 18, 24 y 30).
* **`CARTA_FINAL_SOLANGY`**: El título, cuerpo de la carta y firma que se muestran al llegar al Santuario Cósmico (nivel 35).

Guarda con **`Ctrl + S`** y verás el cambio de inmediato.

---

## 🚀 3. Cómo publicarlo en GitHub Pages en 2 minutos

1. Crea un repositorio **Público** nuevo en [github.com](https://github.com) (por ejemplo `cerdito-asmr-solangy`).
2. Entra a **Add file → Upload files**, arrastra todo el contenido de la carpeta descomprimida (`index.html`, `style.css`, `README.md` y la carpeta `src/`) y haz clic en **Commit changes**.
3. Ve a **Settings → Pages**.
4. En **Branch**, elige **`main`** y **`/ (root)`**, luego haz clic en **Save**.
5. En 1 a 2 minutos recarga la página y tendrás tu enlace listo (`https://TU-USUARIO.github.io/cerdito-asmr-solangy/`) para enviárselo por WhatsApp.

---

## 🎮 Controles

* **Celular:** El cerdito salta automáticamente; solo desliza un dedo suavemente hacia izquierda o derecha en cualquier parte de la pantalla.
* **PC:** Flechas `←` `→` o teclas `A` / `D` para moverte • `M` para silenciar.
