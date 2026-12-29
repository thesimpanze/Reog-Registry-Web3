// Deploy contract, lalu simpan alamat + ABI supaya bisa dipakai frontend.
// ABI = daftar fungsi contract, mirip dokumentasi endpoint API.
import { writeFile } from "node:fs/promises";
import { network } from "hardhat";

const { viem, networkName } = await network.create();
const publicClient = await viem.getPublicClient();

console.log(`Deploy ke ${networkName}...`);
const registry = await viem.deployContract("ReogRegistry");

const hasil = {
  chainId: await publicClient.getChainId(),
  address: registry.address,
  abi: registry.abi,
};
const tujuan = new URL("../web/src/contract.json", import.meta.url);
await writeFile(tujuan, JSON.stringify(hasil, null, 2) + "\n");

console.log(`Alamat contract: ${registry.address}`);
console.log("Tersimpan di web/src/contract.json");
