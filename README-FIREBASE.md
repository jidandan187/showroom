# Setup Login & Wishlist Firebase — Thomy Showroom v28

## 1. Buat / pilih project Firebase
1. Buka https://console.firebase.google.com/ lalu pilih project Thomy Showroom (atau buat project baru).
2. Tambahkan Web App dari Project settings > General > Your apps.
3. Salin konfigurasi SDK web.
4. Buka `firebase-config.js` dan ganti semua nilai `ISI_...` dengan konfigurasi project tersebut.

## 2. Aktifkan Email/Password
1. Firebase Console > Authentication > Get started.
2. Sign-in method > Email/Password.
3. Aktifkan Email/Password lalu Save.
4. Authentication > Settings > Authorized domains: pastikan `jidandan187.github.io` terdaftar (tambahkan jika belum).

## 3. Aktifkan Firestore
1. Firebase Console > Firestore Database > Create database.
2. Pilih lokasi database yang sesuai kebutuhan project.
3. Buka tab Rules, salin seluruh isi `firestore.rules`, lalu Publish.

## 4. Deploy ke GitHub Pages
Upload semua isi folder project ke root repository, termasuk file baru:
- `firebase-config.js`
- `firebase-init.js`
- `firestore.rules` (aturan ini juga harus dipublish ke Firebase Console; upload file saja tidak menerapkannya)
- `README-FIREBASE.md`

Pastikan folder `.github` tetap ada. Setelah deploy, lakukan hard refresh browser.

## Cara kerja wishlist
- Pengunjung menekan ikon love saat belum login: modal login/register terbuka.
- Setelah berhasil login/register, mobil yang tadi ditekan langsung disimpan ke wishlist akun.
- Data disimpan pada `users/{uid}/favorites/{carId}`.
- Pengguna hanya dapat membaca/menulis wishlist milik UID sendiri berdasarkan Firestore Rules.
- Favorit lama yang hanya tersimpan di localStorage tidak otomatis dipindahkan ke akun; pengguna perlu menyimpan ulang setelah login.

## Catatan keamanan
- `firebase-config.js` berisi konfigurasi web app (bukan service-account private key).
- Jangan pernah menaruh service-account JSON/private key di repository frontend.
- Jangan menggunakan Firestore dalam mode test terbuka. Terapkan `firestore.rules` di Console.
