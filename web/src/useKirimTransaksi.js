import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BaseError, ContractFunctionRevertedError } from "viem";
import { useConfig, useConnection } from "wagmi";
import {
  simulateContract,
  switchChain,
  waitForTransactionReceipt,
  writeContract,
} from "wagmi/actions";
import { chainId, registry } from "./wagmi.js";

// Terjemahan custom error dari ReogRegistry.sol
const PESAN = {
  NamaTidakValid: "Nama wajib diisi, maksimal 80 byte.",
  JenisTidakValid: "Jenis wajib diisi, maksimal 40 byte.",
  KaryaTidakAda: "Karya tidak ditemukan.",
  BukanPemilik: "Hanya pemilik karya yang boleh mengalihkannya.",
  PenerimaTidakValid: "Alamat penerima tidak valid.",
};

export function pesanError(error) {
  if (!(error instanceof BaseError)) return error.message;
  const revert = error.walk((e) => e instanceof ContractFunctionRevertedError);
  return PESAN[revert?.data?.errorName] ?? error.shortMessage;
}

/** Mengirim transaksi, dari pengecekan sampai masuk ke blok. */
export function useKirimTransaksi() {
  const config = useConfig();
  const connection = useConnection();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ functionName, args }) => {
      // 0. Pastikan wallet ada di jaringan yang sama dengan contract.
      if (connection.chainId !== chainId) await switchChain(config, { chainId });

      // 1. Simulasi: gratis, dan ketahuan lebih awal kalau akan ditolak.
      const { request } = await simulateContract(config, {
        ...registry,
        chainId,
        functionName,
        args,
        account: connection.address,
      });

      // 2. Kirim. Di sini wallet meminta tanda tangan pengguna.
      const hash = await writeContract(config, request);

      // 3. Tunggu masuk blok. Punya hash BELUM berarti transaksinya berhasil.
      await waitForTransactionReceipt(config, { hash, chainId });
      return hash;
    },
    // Data di blockchain berubah, jadi ambil ulang datanya.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["readContract"] }),
  });
}
