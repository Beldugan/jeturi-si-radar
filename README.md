# 🚀 Jeturi și radar · Jets and Radar

Aplicație 3D pentru Eva (Year 4), în **română și engleză**. Arată cum un obiect împins de jeturi puternice poate **pluti** și **vira** (thrust vectoring – jetul orientabil), cum **„vede” radarul** fără ochi, cine le-a descoperit și ce a făcut NASA. La final, un joc: o mingiuță care plutește pe un jet și trebuie condusă prin **8 labirinturi**.

Merge pe laptop, fără internet: dublu-click pe `index.html`.

## Cele cinci secțiuni

| Secțiunea | Ce face Eva | Ce învață |
|---|---|---|
| 🎈 **1. Plutirea** | Reglează puterea jetului, schimbă masa mingii (1 sau 2 kg), pornește pilotul automat | împingere vs. greutate, forța rezultantă, de ce un obiect care plutește consumă totuși energie |
| ↗️ **2. Virajul** | **Jetul înclinat** (unghi + direcție, cu săgeți de tastatură) · **Virajul pe cerc** (rază, viteză, „oprește forța spre centru”) · **Rotirea** (duza din coada unui avion) | împărțirea împingerii în parte verticală și laterală, forța spre centru (m·v²/r), inerția, cuplul |
| 📡 **3. Radarul** | **Ecoul și distanța** (antenă care se rotește, unda albastră, ecoul roșu, ecranul radarului, nori) · **Efectul Doppler** (avion care vine sau pleacă) | distanța = 300 000 km/s × t ÷ 2, direcția din rotirea antenei, viteza din „înghesuirea” undelor |
| 📜 **4. Din istorie** | 12 cărți: Newton, Hertz, Hülsmeyer, Watson-Watt, V-2, Harrier, NASA LLRV, NASA F-18 HARV, Magellan, SRTM… | NASA nu a inventat nici jetul orientabil, nici radarul, dar a făcut experimente foarte importante |
| 🕹️ **5. Joacă** | Zbori **din mingiuță (FPV)** sau cu camera din spate prin 8 labirinturi tot mai grele. Urci și cobori ca să treci **peste ziduri joase, pe sub grinzi și prin ferestre**; apoi vânt, combustibil, lasere. Hartă mică, bara de înălțime cu zona prin care treci, stele pentru timp, progres salvat | împingere vs. greutate (urcare/coborâre), inerție, forțe în plus (vântul), energie (combustibilul) |

Toate scenele 3D arată **forțele ca săgeți colorate**: verde = împingere, roșu = greutate, galben = rezultantă, albastru = parte verticală, mov = parte laterală / spre centru, portocaliu = rotire.

## Controale în joc

`↑ ↓` înainte / înapoi · `← →` te rotești · `A D` lateral · `W` / `Spațiu` urci · `S` / `Shift` cobori · `C` camera (FPV / din spate) · `M` harta mare · `R` de la capăt · pe tabletă: butoanele din colț.

Link direct: adaugă `?tab=play` la adresă; pentru engleză `?lang=en`.

## Structura

```
index.html
assets/css/style.css
assets/js/  i18n.js · sound.js · engine.js · hover.js · vector.js · radar.js · history.js · mazes.js · game.js · app.js
assets/vendor/  three.min.js (r147) · OrbitControls.js
.github/workflows/pages.yml   (publicare automată pe GitHub Pages)
```

Licență MIT · © 2026 Adrian Mircea Beldugan
