# Auto Imputasi Helper (Chrome Extension)

Ekstensi Chrome (Manifest V3) untuk membantu proses **Terima usulan** pada halaman `https://kalkulator-imputasi.32apps.id/`.

## Fitur
- **Popup di dalam halaman web** (Shadow DOM, dapat digeser dan diminimalkan).
- **Sinkronisasi filter URL & halaman**: `kab`, `kategori`, `kelompok`, `cek`, `upah`, `status`, `q`, dan `hal`.
- **Aturan keamanan**: hanya memproses baris dengan `cek = dalam rentang` dan `status = belum`, serta memverifikasi ulang status rasio NTB di halaman detail sebelum submit.
- **Proses background tab**: membuka link usaha di tab background, menunggu tombol `Terima usulan` aktif, mengklik submit, dan memastikan penyimpanan selesai sebelum lanjut ke usaha berikutnya.
- **Popup login**: muncul otomatis jika berada di halaman `/login` atau saat sesi berakhir, dengan opsi default password = username.
- **Tabel riwayat detail usaha**: menyimpan hasil dan rincian 7 komponen keuangan usaha yang selesai diproses serta mendukung ekspor CSV.

## Cara Pasang (Load Unpacked)
1. Buka `chrome://extensions/` di Chrome.
2. Aktifkan **Developer mode**.
3. Klik **Load unpacked** dan pilih folder proyek ini.
4. Buka atau refresh `https://kalkulator-imputasi.32apps.id/`.
