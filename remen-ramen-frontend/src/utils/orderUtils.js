const HARGA_RAMEN = 15000
const HARGA_SNACK = 7000

/**
 * Menghitung total harga pesanan dan rincian item berdasarkan pilihan menu pelanggan.
 * Tidak pernah mengembalikan nilai negatif atau NaN dan tidak memutasi input.
 */
export function hitungTotalPesanan({
  varianRamen = '',
  jumlahPorsi = 0,
  daftarSnack = [],
  pilihanMinuman = 'Tanpa Minuman',
  suhuMinuman = 'Dingin (Es)',
} = {}) {
  let totalHarga = 0
  const rincianItem = []

  const namaRamen = typeof varianRamen === 'string' ? varianRamen.trim() : ''
  const porsi = Number(jumlahPorsi)

  if (namaRamen && Number.isFinite(porsi) && porsi > 0) {
    const subtotalRamen = HARGA_RAMEN * porsi
    totalHarga += subtotalRamen
    rincianItem.push(
      `${porsi}x ${namaRamen} (Rp ${subtotalRamen.toLocaleString('id-ID')})`
    )
  }

  if (Array.isArray(daftarSnack)) {
    daftarSnack.forEach((snack) => {
      if (typeof snack === 'string' && snack.trim()) {
        totalHarga += HARGA_SNACK
        rincianItem.push(`1x ${snack.trim()} (+Rp ${HARGA_SNACK.toLocaleString('id-ID')})`)
      }
    })
  }

  const minuman = typeof pilihanMinuman === 'string' ? pilihanMinuman.trim() : ''
  if (minuman && minuman !== 'Tanpa Minuman') {
    let hargaMinuman = 0
    if (minuman.includes('3K')) hargaMinuman = 3000
    else if (minuman.includes('4K')) hargaMinuman = 4000
    else if (minuman.includes('5K')) hargaMinuman = 5000

    if (hargaMinuman > 0) {
      totalHarga += hargaMinuman
      const namaBersih = minuman.replace(/\s*\(\d+K\)/, '')
      const suhu = typeof suhuMinuman === 'string' && suhuMinuman.trim() ? suhuMinuman.trim() : 'Dingin (Es)'
      rincianItem.push(
        `1x ${namaBersih} ${suhu} (+Rp ${hargaMinuman.toLocaleString('id-ID')})`
      )
    }
  }

  return { totalHarga, rincianItem }
}

/**
 * Memvalidasi data formulir pemesanan meja dan mengembalikan daftar pesan error.
 * Mengembalikan array kosong jika seluruh input valid.
 */
export function validasiFormPesanan({
  namaPemesan = '',
  nomorMeja = '',
  varianRamen = '',
  jumlahPorsi = 0,
} = {}) {
  const errors = []

  if (!String(namaPemesan ?? '').trim()) {
    errors.push('Nama Pemesan wajib diisi.')
  }

  const mejaStr = String(nomorMeja ?? '').trim()
  const mejaNum = Number(mejaStr)
  if (!mejaStr || !Number.isInteger(mejaNum) || mejaNum < 1 || mejaNum > 25) {
    errors.push('Nomor Meja wajib diisi dengan nomor meja yang valid (1 - 25).')
  }

  if (!String(varianRamen ?? '').trim()) {
    errors.push('Silakan pilih Varian Ramen terlebih dahulu.')
  }

  const porsiNum = Number(jumlahPorsi)
  if (!Number.isFinite(porsiNum) || porsiNum < 1) {
    errors.push('Jumlah porsi ramen minimal 1 porsi.')
  }

  return errors
}

/**
 * Menyaring daftar menu berdasarkan kata kunci (nama, kategori, kode) dan kategori.
 * Tidak memutasi array input; mengembalikan array kosong jika input tidak valid.
 */
export function filterMenu(daftarMenu, keyword = '', kategori = 'Semua') {
  if (!Array.isArray(daftarMenu)) {
    return []
  }

  const normalizedKeyword = String(keyword ?? '').trim().toLowerCase()
  const normalizedKategori = String(kategori ?? 'Semua').trim()

  return daftarMenu.filter((item) => {
    if (!item || typeof item !== 'object') return false

    const cocokKategori =
      !normalizedKategori ||
      normalizedKategori === 'Semua' ||
      item.kategori === normalizedKategori

    const cocokKeyword =
      !normalizedKeyword ||
      [item.nama, item.kategori, item.kode].some((field) =>
        String(field ?? '')
          .toLowerCase()
          .includes(normalizedKeyword)
      )

    return cocokKategori && cocokKeyword
  })
}
