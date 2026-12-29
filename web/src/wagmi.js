// Konfigurasi koneksi blockchain, mirip file setup axios.
import { createConfig, http, injected, mock } from "wagmi";
import { hardhat, sepolia } from "wagmi/chains";
import contract from "./contract.json";

const chain = contract.chainId === sepolia.id ? sepolia : hardhat;

// Akun tes bawaan `hardhat node`. Alamatnya sama di semua komputer dan
// kuncinya diketahui umum, jadi JANGAN pernah mengirim aset asli ke sini.
const akunTes = {
  Budi: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  Sari: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
};

// Akun demo hanya jalan di blockchain lokal: node-nya yang menandatangani.
// Di jaringan asli, tanda tangan selalu dilakukan oleh wallet pengguna.
const akunDemo = Object.entries(akunTes).map(([nama, alamat]) => {
  const buatConnector = mock({ accounts: [alamat] });
  return (config) => ({
    ...buatConnector(config),
    id: `demo-${nama}`,
    name: `Akun demo ${nama}`,
  });
});

export const wagmiConfig = createConfig({
  chains: [chain],
  connectors: chain.id === hardhat.id ? [...akunDemo, injected()] : [injected()],
  transports: { [chain.id]: http() },
});

export const registry = { address: contract.address, abi: contract.abi };
export const chainId = chain.id;
export const namaJaringan = chain.name;
