<script lang="ts">
	import { stateAplikasi } from '#lib/state/aplikasiState.svelte';
	import { formatUkuranByte, formatWaktuIndonesia } from '#lib/utilities/format';
	import { History, Lock, ShieldCheck, Trash2 } from '@lucide/svelte';
</script>

<div class="space-y-6">
	<div class="kartu-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 sm:p-6">
		<div class="space-y-1">
			<h2 class="text-lg font-bold text-[var(--teks-utama)]">Riwayat Aktivitas Lokal</h2>
			<p class="text-xs leading-relaxed text-[var(--teks-sekunder)]">
				Hanya mencatat metadata operasi di perangkat Anda (nama file, dimensi, waktu, status).
				Plaintext pesan dan password tidak pernah disimpan ke mana pun.
			</p>
		</div>

		<div class="flex flex-wrap items-center gap-3">
			<label
				class="inline-flex items-center gap-2 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] px-3.5 py-2 text-xs font-medium text-[var(--teks-utama)]"
			>
				<input
					type="checkbox"
					checked={stateAplikasi.pengaturan.simpanRiwayatLokal}
					onchange={(event) => stateAplikasi.aturSimpanRiwayatLokal(event.currentTarget.checked)}
					class="h-4 w-4 rounded accent-[var(--aksen-biru)]"
				/>
				<span>Simpan di localStorage</span>
			</label>

			{#if stateAplikasi.riwayat.length > 0}
				<button
					type="button"
					onclick={() => stateAplikasi.hapusSemuaRiwayat()}
					class="tombol-sekunder inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-[var(--galat-teks)]"
				>
					<Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
					<span>Hapus Semua Riwayat</span>
				</button>
			{/if}
		</div>
	</div>

	<div
		class="flex items-start gap-2.5 rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-sekunder)] px-4 py-3 text-xs text-[var(--teks-sekunder)]"
	>
		<ShieldCheck class="mt-0.5 h-4 w-4 shrink-0 text-[var(--aksen-cyan)]" aria-hidden="true" />
		<p>
			Status penyimpanan permanen:
			<strong class="text-[var(--teks-utama)]">
				{stateAplikasi.pengaturan.simpanRiwayatLokal
					? 'Aktif (hanya di localStorage browser ini)'
					: 'Nonaktif (riwayat hanya berada di memori sesi dan hilang saat tab ditutup)'}
			</strong>.
		</p>
	</div>

	{#if stateAplikasi.riwayat.length === 0}
		<div
			class="kartu-panel flex min-h-[260px] flex-col items-center justify-center rounded-2xl px-6 py-10 text-center"
		>
			<div
				class="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--garis-halus)] bg-[var(--latar-input)] text-[var(--aksen-cyan)]"
			>
				<History class="h-6 w-6" aria-hidden="true" />
			</div>
			<p class="text-sm font-semibold text-[var(--teks-utama)]">Belum Ada Aktivitas Tercatat</p>
			<p class="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--teks-sekunder)]">
				Riwayat akan menampilkan ringkasan metadata setelah Anda menjalankan operasi encode atau
				decode di sesi ini.
			</p>
		</div>
	{:else}
		<div class="kartu-panel overflow-hidden rounded-2xl">
			<div class="divide-y divide-[var(--garis-halus)]">
				{#each stateAplikasi.riwayat as entri (entri.id)}
					<div class="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:px-6">
						<div class="space-y-1">
							<div class="flex flex-wrap items-center gap-2">
								<span
									class={`rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
										entri.jenisOperasi === 'encode'
											? 'bg-[var(--aksen-cyan-lembut)] text-[var(--aksen-cyan)]'
											: 'border border-[var(--garis-halus)] text-[var(--teks-utama)]'
									}`}
								>
									{entri.jenisOperasi}
								</span>
								<span class="text-sm font-semibold text-[var(--teks-utama)]">{entri.namaFile}</span>
								{#if entri.terenkripsi}
									<span
										class="inline-flex items-center gap-1 rounded border border-[var(--garis-halus)] px-1.5 py-0.5 text-[10px] text-[var(--teks-sekunder)]"
									>
										<Lock class="h-3 w-3" aria-hidden="true" />
										AES-GCM
									</span>
								{/if}
								<span
									class={`text-[11px] font-medium ${
										entri.berhasil ? 'text-[var(--sukses-teks)]' : 'text-[var(--galat-teks)]'
									}`}
								>
									{entri.berhasil ? 'Berhasil' : 'Gagal'}
								</span>
							</div>
							<p class="text-xs text-[var(--teks-sekunder)]">{entri.catatanRingkas}</p>
							<p class="font-mono text-[11px] text-[var(--teks-redup)]">
								{formatWaktuIndonesia(entri.waktuIso)} · {entri.dimensi} px · File {formatUkuranByte(
									entri.ukuranFileByte
								)} · Payload {entri.ukuranPayloadByte} B
							</p>
						</div>

						<button
							type="button"
							onclick={() => stateAplikasi.hapusEntriRiwayat(entri.id)}
							class="tombol-sekunder inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--teks-sekunder)] hover:text-[var(--galat-teks)]"
							aria-label={`Hapus riwayat ${entri.namaFile}`}
						>
							<Trash2 class="h-4 w-4" aria-hidden="true" />
						</button>
					</div>
				{/each}
			</div>
		</div>
	{/if}
</div>
