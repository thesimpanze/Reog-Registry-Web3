// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title Registri kerajinan Reog
/// @notice Mencatat KLAIM siapa pembuat dan pemilik sebuah karya.
///         Contract ini tidak bisa membuktikan bahwa barang fisiknya asli.
/// @dev Contract latihan, belum diaudit. Jangan dipakai untuk aset sungguhan.
contract ReogRegistry {
    // struct = bentuk satu baris data, mirip satu row di tabel MySQL.
    struct Karya {
        string nama;
        string jenis;
        address pengrajin; // pendaftar pertama, tidak pernah berubah
        address pemilik; // berubah setiap kali karya dialihkan
        uint256 dibuatPada; // unix timestamp, dalam detik
    }

    // Array di storage = "tabel" kita. `private` hanya berarti contract lain
    // tidak bisa membacanya langsung. Isinya TETAP terlihat publik di blockchain.
    Karya[] private daftar;

    // Event = catatan log. Frontend bisa membacanya sebagai riwayat.
    event KaryaDidaftarkan(uint256 indexed id, address indexed pengrajin, string nama);
    event KaryaDialihkan(uint256 indexed id, address indexed dari, address indexed ke);

    // Custom error lebih hemat gas daripada pesan string panjang.
    error NamaTidakValid();
    error JenisTidakValid();
    error KaryaTidakAda(uint256 id);
    error BukanPemilik(uint256 id, address pemanggil);
    error PenerimaTidakValid();

    /// @notice Mirip INSERT. Siapa pun boleh mendaftarkan karya.
    function daftarkan(string calldata nama, string calldata jenis) external returns (uint256 id) {
        // Validasi wajib ada di sini. Validasi frontend bisa dilewati siapa saja.
        // `bytes(...).length` menghitung byte, bukan huruf.
        if (bytes(nama).length == 0 || bytes(nama).length > 80) revert NamaTidakValid();
        if (bytes(jenis).length == 0 || bytes(jenis).length > 40) revert JenisTidakValid();

        id = daftar.length; // id pertama = 0

        // msg.sender = alamat yang menandatangani transaksi. Tidak bisa dipalsukan.
        daftar.push(
            Karya({
                nama: nama,
                jenis: jenis,
                pengrajin: msg.sender,
                pemilik: msg.sender,
                dibuatPada: block.timestamp
            })
        );

        emit KaryaDidaftarkan(id, msg.sender, nama);
    }

    /// @notice Mirip UPDATE, tetapi hanya pemilik saat ini yang boleh.
    function alihkan(uint256 id, address pemilikBaru) external {
        if (id >= daftar.length) revert KaryaTidakAda(id);

        // `storage` = referensi ke data asli, jadi perubahannya tersimpan.
        Karya storage karya = daftar[id];

        if (karya.pemilik != msg.sender) revert BukanPemilik(id, msg.sender);
        if (pemilikBaru == address(0) || pemilikBaru == msg.sender) revert PenerimaTidakValid();

        karya.pemilik = pemilikBaru;
        emit KaryaDialihkan(id, msg.sender, pemilikBaru);
    }

    /// @notice Mirip SELECT ... WHERE id = ?
    function ambil(uint256 id) external view returns (Karya memory) {
        if (id >= daftar.length) revert KaryaTidakAda(id);
        return daftar[id];
    }

    /// @notice Mirip SELECT COUNT(*)
    function jumlah() external view returns (uint256) {
        return daftar.length;
    }

    /// @notice Mirip SELECT *. Cukup untuk latihan, tetapi akan gagal kalau
    ///         datanya sudah sangat banyak. Lihat latihan pagination di ROADMAP.md.
    function ambilSemua() external view returns (Karya[] memory) {
        return daftar;
    }
}
