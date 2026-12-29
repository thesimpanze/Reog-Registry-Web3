import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { getAddress, zeroAddress } from "viem";

describe("ReogRegistry", async () => {
  // Blockchain sementara di memori, hilang setelah test selesai.
  const { viem } = await network.create();
  const [budi, sari] = await viem.getWalletClients();
  const alamat = (wallet) => getAddress(wallet.account.address);

  // Setiap test memakai contract baru supaya tidak saling memengaruhi.
  const deploy = () => viem.deployContract("ReogRegistry");

  it("mencatat pendaftar sebagai pengrajin dan pemilik", async () => {
    const registry = await deploy();
    await registry.write.daftarkan(["Dadak Merak", "Topeng"]);

    const karya = await registry.read.ambil([0n]);
    assert.equal(karya.nama, "Dadak Merak");
    assert.equal(karya.jenis, "Topeng");
    assert.equal(karya.pengrajin, alamat(budi));
    assert.equal(karya.pemilik, alamat(budi));
    assert.ok(karya.dibuatPada > 0n);
    assert.equal(await registry.read.jumlah(), 1n);
  });

  it("mengirim event saat karya didaftarkan", async () => {
    const registry = await deploy();
    await viem.assertions.emitWithArgs(
      registry.write.daftarkan(["Dadak Merak", "Topeng"]),
      registry,
      "KaryaDidaftarkan",
      [0n, alamat(budi), "Dadak Merak"],
    );
  });

  it("menolak nama dan jenis yang kosong atau terlalu panjang", async () => {
    const registry = await deploy();
    for (const nama of ["", "a".repeat(81)]) {
      await viem.assertions.revertWithCustomError(
        registry.write.daftarkan([nama, "Topeng"]),
        registry,
        "NamaTidakValid",
      );
    }
    for (const jenis of ["", "a".repeat(41)]) {
      await viem.assertions.revertWithCustomError(
        registry.write.daftarkan(["Dadak Merak", jenis]),
        registry,
        "JenisTidakValid",
      );
    }
  });

  it("mengganti pemilik tanpa mengubah pengrajin", async () => {
    const registry = await deploy();
    await registry.write.daftarkan(["Dadak Merak", "Topeng"]);

    await viem.assertions.emitWithArgs(
      registry.write.alihkan([0n, alamat(sari)]),
      registry,
      "KaryaDialihkan",
      [0n, alamat(budi), alamat(sari)],
    );

    const [karya] = await registry.read.ambilSemua();
    assert.equal(karya.pemilik, alamat(sari));
    assert.equal(karya.pengrajin, alamat(budi));
  });

  it("menolak pengalihan oleh orang yang bukan pemilik", async () => {
    const registry = await deploy();
    await registry.write.daftarkan(["Dadak Merak", "Topeng"]);

    await viem.assertions.revertWithCustomErrorWithArgs(
      registry.write.alihkan([0n, alamat(sari)], { account: sari.account }),
      registry,
      "BukanPemilik",
      [0n, alamat(sari)],
    );
  });

  it("menolak penerima yang tidak valid", async () => {
    const registry = await deploy();
    await registry.write.daftarkan(["Dadak Merak", "Topeng"]);

    for (const penerima of [zeroAddress, alamat(budi)]) {
      await viem.assertions.revertWithCustomError(
        registry.write.alihkan([0n, penerima]),
        registry,
        "PenerimaTidakValid",
      );
    }
  });

  it("menolak id yang tidak ada", async () => {
    const registry = await deploy();
    await viem.assertions.revertWithCustomError(
      registry.read.ambil([99n]),
      registry,
      "KaryaTidakAda",
    );
    await viem.assertions.revertWithCustomError(
      registry.write.alihkan([99n, alamat(sari)]),
      registry,
      "KaryaTidakAda",
    );
  });
});
