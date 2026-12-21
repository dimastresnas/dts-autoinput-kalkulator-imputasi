# Auto Imputasi Helper (Chrome Extension)

Ekstensi Chrome (Manifest V3) untuk membantu proses **Terima usulan** pada halaman `https://kalkulator-imputasi.32apps.id/`.

## Fitur
- **Popup di dalam halaman web** (Shadow DOM, dapat digeser dan diminimalkan).
- **Dukungan 2 mode halaman**:
  - **7 Komponen Keuangan** (`/`): memproses baris dengan `Usulan = dalam rentang` dan `Keputusan = belum`.
  - **Tenaga Kerja** (`/tk`):
    - **Adjustment NLP (`Simpan nilai saya`)**: membuka seluruh usaha dengan `Keputusan = belum`, menganalisis nama usaha via NLP (indikasi perempuan / kata sapaan `ibu`/`bu`/`teteh`/`teh`/dll → `0/1/0/1`; selain itu → `1/0/0/1`), mengisi 4 kolom TK, klik **Simpan nilai saya**, dan memverifikasi munculnya alert `"Tersimpan: ..."`.
    - **Terima Usulan**: memproses baris dengan `Status = usulan` dan `Keputusan = belum` serta memverifikasi kecocokan total jenis kelamin vs status dibayar (`cocok`).
- **Filter dinamis**: membaca dropdown & input filter langsung dari `<form class="flt">` halaman aktif dan menyimpan skema per mode, termasuk tombol cepat **Filter Wajib** dan navigasi halaman (`hal`).
- **Proses background tab & verifikasi server**: membuka link usaha di tab background, menunggu tombol `Terima usulan` aktif, mengklik submit, dan memverifikasi ke server bahwa data benar-benar tersimpan sebelum menutup tab dan lanjut ke usaha berikutnya.
- **Jeda otomatis saat CAPTCHA**: jika server menampilkan verifikasi CAPTCHA, antrean dijeda dan tab dibuka ke depan agar dapat diisi manual; setelah selesai dikirim, proses otomatis memverifikasi dan melanjutkan antrean.
- **Popup login**: muncul otomatis jika berada di halaman `/login` atau saat sesi berakhir, dengan opsi default password = username.
- **Tabel riwayat detail usaha**: menyimpan hasil dan rincian komponen (7 komponen keuangan maupun 4 komponen tenaga kerja) serta mendukung ekspor CSV.

## Cara Pasang (Load Unpacked)
1. Buka `chrome://extensions/` di Chrome.
2. Aktifkan **Developer mode**.
3. Klik **Load unpacked** dan pilih folder proyek ini.
4. Buka atau refresh `https://kalkulator-imputasi.32apps.id/`.
