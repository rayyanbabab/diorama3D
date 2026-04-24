# Elevasi 3D Design

Prototype diorama 3D isometrik untuk ekosistem Elevasi. Project ini dibangun dengan React, Vite, dan Three.js untuk menampilkan ruang visual dua arah antara Varel Giovano dan Almeira Dewi, lengkap dengan kontrol status, orbit camera, dan interaksi ringan di dalam scene.

Desain awal mengacu pada file Figma berikut:
`https://www.figma.com/design/gojjHWnVskzcL9tHI6RUJ1/Interactive-Isometric-3D-Scene`

## Ringkasan

- Menampilkan diorama 3D fullscreen dengan dua karakter dan dua ruang utama.
- Menyediakan kontrol overlay untuk mengubah state masing-masing pengguna ke `studying`, `idle`, atau `sleep`.
- Menghubungkan state UI ke engine scene melalui `window.ElevasiDiorama`.
- Menggunakan orbit interaction untuk drag, zoom, dan klik pada elemen tertentu di dalam scene.
- Dibangun sebagai prototype visual terpisah dari aplikasi Android utama.

## Stack

- React 18
- TypeScript
- Vite
- Three.js
- Tailwind CSS
- Radix UI dan utilitas UI pendukung

## Struktur Penting

```text
src/
  app/
    App.tsx                    shell utama dan overlay kontrol status
    components/
      Diorama.tsx              host React untuk scene Three.js
      ui/                      komponen UI reusable
    diorama/
      sceneManager.ts          bootstrap scene dan lifecycle
      lighting.ts              setup pencahayaan
      orbitControls.ts         kontrol kamera
      interactions.ts          klik dan interaksi pengguna
      leftRoom.ts              isi ruang kiri
      rightRoom.ts             isi ruang kanan
      platform.ts              lantai / basis diorama
      paperAirplane.ts         animasi pesawat kertas
      state.ts                 state runtime diorama
      types.ts                 tipe internal
  styles/
    index.css
    theme.css
    fonts.css
  main.tsx
```

## Menjalankan Project

Prasyarat:

- Node.js 18 atau lebih baru
- npm atau pnpm

Install dependency:

```bash
npm install
```

Jalankan development server:

```bash
npm run dev
```

Build production:

```bash
npm run build
```

Output build akan tersedia di folder `dist/`.

## Cara Pakai

1. Jalankan project dengan `npm run dev`.
2. Buka URL Vite yang muncul di terminal, biasanya `http://localhost:5173`.
3. Gunakan panel kiri atas untuk state Varel Giovano.
4. Gunakan panel kanan atas untuk state Almeira Dewi.
5. Drag mouse untuk orbit camera, scroll untuk zoom, dan klik elemen interaktif di scene.

## Catatan

- Project ini fokus pada eksplorasi visual dan interaksi 3D, bukan integrasi API produksi.
- Beberapa asset dan referensi desain tambahan tersedia di `ATTRIBUTIONS.md` dan folder `guidelines/`.
