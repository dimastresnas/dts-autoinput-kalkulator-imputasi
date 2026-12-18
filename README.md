# Auto Imputasi Helper (Chrome Extension)

Ekstensi Chrome (Manifest V3) untuk membantu proses **Terima usulan** pada halaman `https://kalkulator-imputasi.32apps.id/`.

## Fitur
- **Popup di dalam halaman web** (Shadow DOM, dapat digeser dan diminimalkan).
- **Sinkronisasi filter URL & halaman**: `kab`, `kategori`, `kelompok`, `cek`, `upah`, `nr` (Alasan NR), `status`, `q`, dan `hal`, lengkap dengan tombol cepat **Filter Wajib**.
- **Aturan keamanan**: hanya memproses baris dengan `cek = dalam rentang` dan `status = belum` (atau `belum diputuskan`), serta memverifikasi ulang status rasio NTB di halaman detail sebelum submit.
- **Proses background tab & verifikasi server**: membuka link usaha di tab background, menunggu tombol `Terima usulan` aktif, mengklik submit, dan memverifikasi ke server bahwa data benar-benar tersimpan sebelum menutup tab dan lanjut ke usaha berikutnya.
- **Jeda otomatis saat CAPTCHA**: jika server menampilkan verifikasi CAPTCHA, antrean dijeda dan tab dibuka ke depan agar dapat diisi manual; setelah selesai dikirim, proses otomatis memverifikasi dan melanjutkan antrean.
- **Popup login**: muncul otomatis jika berada di halaman `/login` atau saat sesi berakhir, dengan opsi default password = username.
- **Tabel riwayat detail usaha**: menyimpan hasil dan rincian 7 komponen keuangan usaha yang selesai diproses serta mendukung ekspor CSV.

## Cara Pasang (Load Unpacked)
1. Buka `chrome://extensions/` di Chrome.
2. Aktifkan **Developer mode**.
3. Klik **Load unpacked** dan pilih folder proyek ini.
4. Buka atau refresh `https://kalkulator-imputasi.32apps.id/`.
