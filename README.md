# Kebun Nusantara — Empat Musim

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Rizaltri13/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Rizaltri13/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Game berkebun 2D untuk kompetisi [make.fun — Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200) (best-gardening-game-20261201-2200).

Kelola sepetak kebun Nusantara melewati empat musim dalam 28 hari: tanam benih di 24 bedengan, siram dengan gembor, dan panen sebelum musim berganti. Hujan menyiram gratis di Musim Hujan; tanah mengering di Musim Kemarau; harga panen naik 50% di Musim Panen. Raih 400 koin untuk menang.

## Cara main

Buka `game/index.html` di desktop Chrome (atau `node serve.ts` lalu buka http://localhost:8080).

- **Klik bedengan** — menanam / menyiram / memanen menurut alat yang dipilih
- **Klik panel Benih** — memilih benih (atau tombol `+koin` untuk membeli 1 benih)
- **1–6** — memilih benih Wortel, Tomat, Padi, Cabai, Bunga Matahari, Jagung
- **Q** — memilih gembor, **R** — mengisi gembor di kolam (atau klik kolam)
- **N** — mengakhiri hari, **P** — jeda, **M** — bisu, **Enter** — mulai

## Aturan

- Setahun 28 hari: Musim Hujan (hari 1–7), Pancaroba (8–14), Kemarau (15–21), Panen (22–28).
- **Air**: tanaman hanya tumbuh bila tanahnya basah (kelembapan ≥ 25). Gembor menampung 10 air; isi ulang gratis di kolam. Hujan menyiram semua bedengan (pasti di Musim Hujan, kadang di Pancaroba/Panen, tidak pernah di Kemarau).
- **Layu & mati**: tanaman yang kering 2 hari berturut-turut layu, 3 hari mati. Siram untuk menyelamatkannya.
- **Musim favorit**: tanaman yang ditanam di musim favoritnya tumbuh 1 tahap ekstra per hari (Tomat & Padi suka Hujan, Cabai & Jagung suka Kemarau, Wortel suka Pancaroba, Bunga Matahari suka Panen).
- **Panen**: tanaman matang (tahap 4) diklik untuk dipanen dan langsung terjual. Harga jual naik 50% di Musim Panen.
- **Menang**: koin ≥ 400 di akhir hari ke-28. Bintang di 400 / 600 / 900 koin.

## Tanaman

| Tanaman | Hari | Benih | Jual | Musim favorit |
|---|---|---|---|---|
| Wortel | 3 | 5 | 14 | Pancaroba |
| Tomat | 4 | 8 | 22 | Hujan |
| Padi | 4 | 6 | 18 | Hujan |
| Cabai | 5 | 10 | 30 | Kemarau |
| Bunga Matahari | 5 | 9 | 26 | Panen |
| Jagung | 6 | 12 | 38 | Kemarau |

## Teknologi

Canvas 2D murni, tanpa library dan tanpa jaringan — semua gambar digambar vektor, semua suara disintesis WebAudio. `main.ts` (Node 22, pustaka standar saja) menyalin `game/` dan `screenshots/` ke output dan menulis `dossier.json` dengan `vendor/makefun-game.ts` dari kit. Tangkapan layar di-render dari kode game itu sendiri lewat headless Chromium (`?shot=title|play|kemarau|win&seed=1`).

## Lisensi

MIT — lihat `LICENSE`.
