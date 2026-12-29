# Registri Reog

Contoh aplikasi web3 sederhana: pengrajin mendaftarkan karya Reog, lalu kepemilikannya bisa dialihkan ke orang lain. Proyek ini untuk belajar, contract-nya belum diaudit.

Urutan belajarnya ada di [ROADMAP.md](ROADMAP.md).

## Menjalankan

Butuh tiga terminal, semuanya di folder ini.

```bash
# Terminal 1: blockchain lokal, biarkan menyala
npm run node

# Terminal 2: pasang contract ke blockchain lokal
npm run deploy:local

# Terminal 3: website
npm run dev
```

Buka http://localhost:5173, lalu pilih **Akun demo Budi**. Wallet belum diperlukan.

Untuk mencoba pengalihan, daftarkan karya sebagai Budi lalu alihkan ke alamat Sari:

```
0x70997970C51812dc3A010C7d01b50e0d17dc79C8
```

Klik **Putuskan**, masuk sebagai Sari, dan karya itu sekarang miliknya.

Menjalankan test tidak butuh terminal lain:

```bash
npm test
```

## Isi folder

| File | Fungsi | Mirip dengan |
|---|---|---|
| `contracts/ReogRegistry.sol` | Data dan aturan | API PHP + tabel MySQL |
| `test/ReogRegistry.test.js` | Test contract | PHPUnit |
| `scripts/deploy.js` | Memasang contract | Script deploy |
| `hardhat.config.js` | Versi Solidity dan jaringan | Config proyek |
| `web/src/wagmi.js` | Koneksi ke blockchain | Setup axios |
| `web/src/useKirimTransaksi.js` | Mengirim transaksi | `axios.post` |
| `web/src/App.jsx` | Tampilan | Komponen React biasa |
| `web/src/contract.json` | Alamat dan ABI, ditulis otomatis oleh script deploy | URL dan dokumentasi API |

## Kalau ada masalah

- **"Contract tidak bisa dibaca"**: pastikan `npm run node` menyala, lalu jalankan `npm run deploy:local` lagi. Data blockchain lokal hilang setiap kali node dimatikan.
- **Setelah mengubah file `.sol`**: jalankan `npm test`, lalu deploy ulang. Hasilnya contract baru dengan data kosong, bukan pembaruan contract lama.
- **Port 8545 atau 5173 terpakai**: tutup proses lama di terminal lain dengan `Ctrl+C`.

## Keamanan

- Akun demo adalah akun tes yang kuncinya diketahui semua orang. Jangan pernah mengirim aset asli ke sana.
- Jangan menulis private key atau seed phrase di kode, `.env`, chat, atau hosting.
- Semua data di blockchain bisa dibaca publik dan tidak bisa benar-benar dihapus. Jangan menyimpan data pribadi.
