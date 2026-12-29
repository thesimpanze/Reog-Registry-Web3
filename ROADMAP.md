# Roadmap belajar web3

Roadmap ini mengasumsikan kamu sudah mengenal React, API, dan MySQL. Setiap tahap punya bacaan kode, latihan, dan tanda selesai. Lanjut kalau tanda selesainya sudah terpenuhi, bukan karena sudah lewat sekian hari.

## Tahap 0: Jalankan dulu

- [ ] Ikuti README sampai website terbuka.
- [ ] Daftarkan karya sebagai Budi, alihkan ke Sari.
- [ ] Perhatikan terminal `npm run node` saat kamu menekan tombol. Setiap transaksi muncul di sana.

**Selesai kalau:** kamu bisa menunjuk mana yang blockchain, mana yang contract, dan mana yang website.

## Tahap 1: Konsep dasar

| Istilah | Arti singkat |
|---|---|
| Address | Identitas publik, mirip nomor rekening |
| Private key | Kunci untuk menandatangani. Siapa pun yang punya kunci ini menguasai akunnya |
| Seed phrase | Deretan kata yang bisa memulihkan semua private key di wallet |
| Transaksi | Permintaan mengubah data, harus ditandatangani |
| Gas | Biaya komputasi. Tetap dibayar walaupun transaksinya gagal (revert) |
| Blok | Kumpulan transaksi yang dicatat bersama |
| Testnet | Jaringan latihan, ETH-nya tidak bernilai |

- [ ] Baca pengantar di https://ethereum.org/developers/docs/
- [ ] Jelaskan dengan kata sendiri: kenapa membaca data gratis, tetapi mengubah data berbayar?
- [ ] Jelaskan: apa bedanya login pakai password dan membuktikan identitas pakai tanda tangan?

**Selesai kalau:** kamu bisa menjelaskan perjalanan satu klik "Daftarkan" sampai datanya tercatat.

## Tahap 2: Solidity

Baca `contracts/ReogRegistry.sol` dari atas ke bawah. Fokus ke: `struct`, array, `msg.sender`, `external`/`view`, `calldata`/`memory`/`storage`, `event`, dan `revert`.

Latihan, dari yang mudah:

- [ ] Tambahkan field `asalDaerah` ke `Karya`, lengkap dengan validasinya.
- [ ] Tambahkan fungsi `ubahJenis` yang hanya boleh dipanggil oleh **pengrajin**.
- [ ] Buat `ambilHalaman(uint256 mulai, uint256 batas)` sebagai pengganti `ambilSemua`. Ini pagination, mirip `LIMIT` dan `OFFSET`.
- [ ] Pelajari `mapping`, lalu pakai untuk menghitung jumlah karya setiap pengrajin.

Bahan: https://docs.soliditylang.org dan https://solidity-by-example.org

**Selesai kalau:** kamu bisa membuat fungsi baru tanpa menyalin fungsi yang ada.

## Tahap 3: Testing

Contract yang sudah terpasang pada dasarnya tidak bisa diedit, jadi test jauh lebih penting daripada di web biasa. Baca `test/ReogRegistry.test.js`.

- [ ] Hapus pengecekan `BukanPemilik` di contract, jalankan `npm test`, lihat test mana yang gagal. Kembalikan lagi.
- [ ] Tulis test untuk semua fungsi baru dari Tahap 2, termasuk kasus yang harus ditolak.
- [ ] Uji batas validasi: nama tepat 80 byte harus diterima.

**Selesai kalau:** setiap aturan di contract punya test yang gagal saat aturannya dihapus.

## Tahap 4: Frontend

Baca `web/src/wagmi.js`, lalu `useKirimTransaksi.js`, lalu `App.jsx`. Perhatikan urutannya: simulasi, tanda tangan, tunggu masuk blok, ambil ulang data.

- [ ] Tampilkan status berbeda untuk "menunggu tanda tangan" dan "menunggu masuk blok".
- [ ] Tambahkan filter "Karya milikku".
- [ ] Tampilkan riwayat pemilik dari event `KaryaDialihkan` memakai `getContractEvents`.
- [ ] Tampilkan field `asalDaerah` dari Tahap 2.

Bahan: https://wagmi.sh dan https://viem.sh

**Selesai kalau:** kamu bisa menjelaskan kenapa punya hash transaksi belum berarti berhasil.

## Tahap 5: Testnet Sepolia

Sebelum mulai:

- Buat wallet **baru khusus belajar**. Jangan pernah mengisinya dengan aset asli.
- Pasang wallet hanya dari situs resminya, bukan dari iklan hasil pencarian.
- Simpan seed phrase secara offline. Orang yang memintanya pasti penipu.

Langkahnya:

- [ ] Ambil ETH Sepolia gratis dari faucet. Daftarnya ada di https://ethereum.org/developers/docs/networks/
- [ ] Siapkan URL RPC Sepolia dari penyedia RPC pilihanmu.
- [ ] Simpan keduanya secara terenkripsi:

  ```bash
  npx hardhat keystore set SEPOLIA_RPC_URL
  npx hardhat keystore set SEPOLIA_PRIVATE_KEY
  ```

- [ ] Jalankan `npm run deploy:sepolia`, lalu `npm run dev`. Website otomatis pindah ke Sepolia, dan akun demo digantikan wallet browser.
- [ ] Cari alamat contract-mu di https://sepolia.etherscan.io dan temukan event-nya.

Untuk kembali ke lokal, jalankan lagi `npm run node` dan `npm run deploy:local`.

**Selesai kalau:** orang lain bisa melihat karya yang kamu daftarkan lewat Etherscan.

## Tahap 6: Keamanan dan standar

- [ ] Pelajari access control, reentrancy, dan manipulasi oracle.
- [ ] Kerjakan beberapa level https://ethernaut.openzeppelin.com
- [ ] Pelajari ERC-20 (token) dan ERC-721 (NFT) lewat https://docs.openzeppelin.com/contracts
- [ ] Tulis ulang registri ini sebagai ERC-721, lalu bandingkan dengan versi sekarang.

**Selesai kalau:** kamu bisa menyebutkan apa yang didapat dan apa yang jadi lebih rumit setelah memakai ERC-721.

## Tahap 7: Proyek sendiri

Sebelum menulis kode, jawab dulu: **kenapa ini tidak cukup pakai MySQL?** Blockchain masuk akal kalau beberapa pihak yang tidak saling percaya perlu memakai catatan yang sama. Kalau datanya dikelola satu perusahaan, database biasa hampir selalu lebih murah, cepat, dan mudah diperbaiki.

Pertanyaan untuk proyek ini:

- Siapa pun bisa mengaku sebagai pengrajin. Siapa yang seharusnya berhak memverifikasi?
- Bagaimana kalau catatannya dialihkan, tetapi topeng aslinya tidak?
- Apakah sertifikat digital menjaga autentisitas Reog, atau justru menambah komodifikasinya?

Tidak semua pertanyaan itu punya jawaban teknis, dan itu bagian penting dari belajar web3.
