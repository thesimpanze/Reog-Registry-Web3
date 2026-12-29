import { useState } from "react";
import { isAddress } from "viem";
import { useConnect, useConnection, useConnectors, useDisconnect, useReadContract } from "wagmi";
import { pesanError, useKirimTransaksi } from "./useKirimTransaksi.js";
import { chainId, namaJaringan, registry } from "./wagmi.js";

const ringkas = (alamat) => `${alamat.slice(0, 6)}…${alamat.slice(-4)}`;
const tanggal = (detik) =>
  new Date(Number(detik) * 1000).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

const gayaInput =
  "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-2 focus:outline-red-800";
const gayaTombol =
  "rounded-md bg-red-800 px-4 py-2 text-sm font-medium text-white hover:bg-red-900 disabled:cursor-not-allowed disabled:opacity-50";
const gayaTombolGaris =
  "rounded-md border border-stone-300 bg-white px-3 py-2 text-sm hover:bg-stone-100 disabled:opacity-50";

function Akun() {
  const { address, isConnected, connector } = useConnection();
  const connectors = useConnectors();
  const connect = useConnect();
  const disconnect = useDisconnect();

  if (isConnected) {
    return (
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span>
          {connector.name}: <code title={address}>{ringkas(address)}</code>
        </span>
        <button className={gayaTombolGaris} onClick={() => disconnect.mutate()}>
          Putuskan
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {connectors.map((c) => (
          <button
            key={c.uid}
            className={gayaTombolGaris}
            disabled={connect.isPending}
            onClick={() => connect.mutate({ connector: c })}
          >
            {c.name === "Injected" ? "Wallet browser" : c.name}
          </button>
        ))}
      </div>
      {connect.error && <PesanError error={connect.error} />}
    </div>
  );
}

function PesanError({ error }) {
  return (
    <p role="alert" className="mt-2 text-sm text-red-700">
      {pesanError(error)}
    </p>
  );
}

function FormDaftar() {
  const { isConnected } = useConnection();
  const kirim = useKirimTransaksi();
  const [nama, setNama] = useState("");
  const [jenis, setJenis] = useState("");

  const submit = (e) => {
    e.preventDefault();
    kirim.mutate(
      { functionName: "daftarkan", args: [nama.trim(), jenis.trim()] },
      {
        onSuccess: () => {
          setNama("");
          setJenis("");
        },
      },
    );
  };

  return (
    <form onSubmit={submit} className="rounded-lg border border-stone-200 bg-white p-5">
      <h2 className="font-semibold">Daftarkan karya</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm">
          Nama karya
          <input className={gayaInput} value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Dadak Merak" required />
        </label>
        <label className="text-sm">
          Jenis
          <input className={gayaInput} value={jenis} onChange={(e) => setJenis(e.target.value)} placeholder="Topeng" required />
        </label>
      </div>
      <button className={`${gayaTombol} mt-4`} disabled={!isConnected || kirim.isPending}>
        {kirim.isPending ? "Memproses transaksi…" : "Daftarkan"}
      </button>
      {!isConnected && <p className="mt-2 text-sm text-stone-600">Hubungkan akun dulu untuk mendaftarkan karya.</p>}
      {kirim.error && <PesanError error={kirim.error} />}
      {kirim.isSuccess && (
        <p role="status" className="mt-2 text-sm text-green-800">
          Tercatat. Hash transaksi: <code title={kirim.data}>{ringkas(kirim.data)}</code>
        </p>
      )}
    </form>
  );
}

function KartuKarya({ id, karya }) {
  const { address } = useConnection();
  const kirim = useKirimTransaksi();
  const [penerima, setPenerima] = useState("");
  const punyaSaya = address === karya.pemilik;

  const submit = (e) => {
    e.preventDefault();
    kirim.mutate(
      { functionName: "alihkan", args: [BigInt(id), penerima] },
      { onSuccess: () => setPenerima("") },
    );
  };

  return (
    <li className="rounded-lg border border-stone-200 bg-white p-5">
      <h3 className="font-semibold">
        #{id} {karya.nama}
      </h3>
      <dl className="mt-2 grid grid-cols-[6rem_1fr] gap-y-1 text-sm">
        <dt className="text-stone-600">Jenis</dt>
        <dd>{karya.jenis}</dd>
        <dt className="text-stone-600">Pengrajin</dt>
        <dd><code title={karya.pengrajin}>{ringkas(karya.pengrajin)}</code></dd>
        <dt className="text-stone-600">Pemilik</dt>
        <dd>
          <code title={karya.pemilik}>{ringkas(karya.pemilik)}</code> {punyaSaya && "(kamu)"}
        </dd>
        <dt className="text-stone-600">Dicatat</dt>
        <dd>{tanggal(karya.dibuatPada)}</dd>
      </dl>
      {punyaSaya && (
        <form onSubmit={submit} className="mt-4 flex flex-wrap gap-2">
          <input
            className={`${gayaInput} min-w-0 flex-1`}
            aria-label={`Alamat pemilik baru untuk ${karya.nama}`}
            placeholder="Alamat pemilik baru (0x…)"
            value={penerima}
            onChange={(e) => setPenerima(e.target.value.trim())}
          />
          <button className={gayaTombol} disabled={!isAddress(penerima) || kirim.isPending}>
            {kirim.isPending ? "Memproses…" : "Alihkan"}
          </button>
        </form>
      )}
      {kirim.error && <PesanError error={kirim.error} />}
    </li>
  );
}

function DaftarKarya() {
  // Membaca data: gratis, dan tidak perlu wallet.
  const { data, error, isPending } = useReadContract({ ...registry, chainId, functionName: "ambilSemua" });

  if (isPending) return <p className="text-sm text-stone-600">Memuat data dari blockchain…</p>;
  if (error) {
    return (
      <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm">
        <p>Contract tidak bisa dibaca. Pastikan blockchain-nya menyala dan contract sudah di-deploy.</p>
        <p className="mt-2">
          Setiap kali <code>npm run node</code> dijalankan ulang, datanya kosong lagi, jadi jalankan{" "}
          <code>npm run deploy:local</code> sekali lagi.
        </p>
      </div>
    );
  }
  if (data.length === 0) return <p className="text-sm text-stone-600">Belum ada karya. Daftarkan yang pertama.</p>;

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {data.map((karya, id) => <KartuKarya key={id} id={id} karya={karya} />).reverse()}
    </ul>
  );
}

export default function App() {
  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Registri Reog</h1>
          <p className="text-sm text-stone-600">Catatan pembuat dan pemilik kerajinan, di jaringan {namaJaringan}.</p>
        </div>
        <Akun />
      </header>
      {registry.address ? (
        <>
          <FormDaftar />
          <section>
            <h2 className="mb-4 font-semibold">Karya tercatat</h2>
            <DaftarKarya />
          </section>
        </>
      ) : (
        <p role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm">
          Contract belum di-deploy. Jalankan <code>npm run node</code>, lalu di terminal lain{" "}
          <code>npm run deploy:local</code>.
        </p>
      )}
    </main>
  );
}
