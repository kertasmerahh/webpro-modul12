import { describe, expect, it } from 'vitest'
import { filterMenu, hitungTotalPesanan, validasiFormPesanan } from './orderUtils'

describe('hitungTotalPesanan', () => {
  it('menghitung total pesanan lengkap (ramen, snack, dan minuman) dengan benar (happy path)', () => {
    // Arrange
    const input = {
      varianRamen: 'Tantan Ramen',
      jumlahPorsi: 2,
      daftarSnack: ['Chicken Katsu', 'Chicken Karage'],
      pilihanMinuman: 'Lemon Tea (5K)',
      suhuMinuman: 'Dingin (Es)',
    }

    // Act
    const hasil = hitungTotalPesanan(input)

    // Assert
    expect(hasil.totalHarga).toBe(49000)
    expect(hasil.rincianItem).toHaveLength(4)
    expect(hasil.rincianItem[0]).toContain('2x Tantan Ramen')
    expect(hasil.rincianItem[3]).toContain('1x Lemon Tea Dingin (Es)')
  })

  it('menghitung total dengan benar saat memilih minuman 3K dan 4K tanpa snack', () => {
    // Arrange
    const input3K = {
      varianRamen: 'Shoyu Ramen',
      jumlahPorsi: 1,
      daftarSnack: [],
      pilihanMinuman: 'Tea (3K)',
      suhuMinuman: 'Panas / Hangat',
    }
    const input4K = {
      varianRamen: 'Abura Soba',
      jumlahPorsi: 1,
      daftarSnack: [],
      pilihanMinuman: 'Lychee Tea (4K)',
      suhuMinuman: 'Dingin (Es)',
    }

    // Act
    const hasil3K = hitungTotalPesanan(input3K)
    const hasil4K = hitungTotalPesanan(input4K)

    // Assert
    expect(hasil3K.totalHarga).toBe(18000)
    expect(hasil4K.totalHarga).toBe(19000)
  })

  it('mengabaikan ramen jika jumlahPorsi <= 0 atau bukan angka valid (edge case)', () => {
    // Arrange
    const inputNegatif = {
      varianRamen: 'Tantan Ramen',
      jumlahPorsi: -2,
      daftarSnack: ['Chicken Katsu'],
      pilihanMinuman: 'Tanpa Minuman',
    }
    const inputNaN = {
      varianRamen: 'Tantan Ramen',
      jumlahPorsi: 'bukan-angka',
      daftarSnack: [],
      pilihanMinuman: 'Tanpa Minuman',
    }

    // Act
    const hasilNegatif = hitungTotalPesanan(inputNegatif)
    const hasilNaN = hitungTotalPesanan(inputNaN)

    // Assert
    expect(hasilNegatif.totalHarga).toBe(7000)
    expect(hasilNegatif.rincianItem).toHaveLength(1)
    expect(hasilNaN.totalHarga).toBe(0)
    expect(hasilNaN.rincianItem).toEqual([])
  })

  it('mengembalikan total 0 dan rincian kosong saat input kosong atau tidak valid', () => {
    // Arrange
    const inputTidakValid = {
      varianRamen: '   ',
      jumlahPorsi: 2,
      daftarSnack: null,
      pilihanMinuman: 'Minuman Tidak Dikenal',
    }

    // Act
    const hasilDefault = hitungTotalPesanan()
    const hasilTidakValid = hitungTotalPesanan(inputTidakValid)

    // Assert
    expect(hasilDefault).toEqual({ totalHarga: 0, rincianItem: [] })
    expect(hasilTidakValid).toEqual({ totalHarga: 0, rincianItem: [] })
  })
})

describe('validasiFormPesanan', () => {
  it('mengembalikan array kosong jika seluruh data pemesanan valid (happy path)', () => {
    // Arrange
    const dataValid = {
      namaPemesan: 'Raka Pratama',
      nomorMeja: '7',
      varianRamen: 'Abura Soba',
      jumlahPorsi: 2,
    }

    // Act
    const errors = validasiFormPesanan(dataValid)

    // Assert
    expect(errors).toEqual([])
  })

  it('menerima batas minimum meja 1 dan maksimum meja 25 (edge case)', () => {
    // Arrange
    const mejaBatasBawah = {
      namaPemesan: 'Siti',
      nomorMeja: 1,
      varianRamen: 'Tantan Ramen',
      jumlahPorsi: 1,
    }
    const mejaBatasAtas = {
      namaPemesan: 'Budi',
      nomorMeja: 25,
      varianRamen: 'Shoyu Ramen',
      jumlahPorsi: 1,
    }

    // Act
    const errorsBawah = validasiFormPesanan(mejaBatasBawah)
    const errorsAtas = validasiFormPesanan(mejaBatasAtas)

    // Assert
    expect(errorsBawah).toEqual([])
    expect(errorsAtas).toEqual([])
  })

  it('mengembalikan semua pesan error yang sesuai ketika semua field kosong', () => {
    // Arrange
    const dataKosong = {
      namaPemesan: '   ',
      nomorMeja: '',
      varianRamen: '',
      jumlahPorsi: 0,
    }

    // Act
    const errors = validasiFormPesanan(dataKosong)

    // Assert
    expect(errors).toHaveLength(4)
    expect(errors).toContain('Nama Pemesan wajib diisi.')
    expect(errors).toContain('Nomor Meja wajib diisi dengan nomor meja yang valid (1 - 25).')
    expect(errors).toContain('Silakan pilih Varian Ramen terlebih dahulu.')
    expect(errors).toContain('Jumlah porsi ramen minimal 1 porsi.')
  })

  it('menolak nomor meja di luar rentang 1-25 atau desimal', () => {
    // Arrange
    const mejaNol = {
      namaPemesan: 'Andi',
      nomorMeja: '0',
      varianRamen: 'Tantan Ramen',
      jumlahPorsi: 1,
    }
    const mejaLebih = {
      namaPemesan: 'Andi',
      nomorMeja: 26,
      varianRamen: 'Tantan Ramen',
      jumlahPorsi: 1,
    }
    const mejaDesimal = {
      namaPemesan: 'Andi',
      nomorMeja: '3.5',
      varianRamen: 'Tantan Ramen',
      jumlahPorsi: 1,
    }

    // Act
    const errNol = validasiFormPesanan(mejaNol)
    const errLebih = validasiFormPesanan(mejaLebih)
    const errDesimal = validasiFormPesanan(mejaDesimal)

    // Assert
    expect(errNol).toEqual(['Nomor Meja wajib diisi dengan nomor meja yang valid (1 - 25).'])
    expect(errLebih).toEqual(['Nomor Meja wajib diisi dengan nomor meja yang valid (1 - 25).'])
    expect(errDesimal).toEqual(['Nomor Meja wajib diisi dengan nomor meja yang valid (1 - 25).'])
  })
})

describe('filterMenu', () => {
  const sampleMenu = [
    { kode: 'RMN-01', nama: 'Tantan Ramen', kategori: 'Ramen Kuah', harga: 15000 },
    { kode: 'RMN-02', nama: 'Shoyu Ramen', kategori: 'Ramen Kuah', harga: 15000 },
    { kode: 'RMN-03', nama: 'Abura Soba', kategori: 'Dry Ramen', harga: 15000 },
    { kode: 'SNK-01', nama: 'Katsu', kategori: 'Snack Pendamping', harga: 7000 },
    { kode: 'MNM-01', nama: 'Matcha (Hot / Ice)', kategori: 'Minuman Segar', harga: 5000 },
  ]

  it('menyaring menu berdasarkan kata kunci dan kategori secara bersamaan (happy path)', () => {
    // Arrange
    const keyword = 'tantan'
    const kategori = 'Ramen Kuah'

    // Act
    const hasil = filterMenu(sampleMenu, keyword, kategori)

    // Assert
    expect(hasil).toHaveLength(1)
    expect(hasil[0].kode).toBe('RMN-01')
  })

  it('bersifat case-insensitive, mengabaikan spasi berlebih, dan cocok pada kode menu (edge case)', () => {
    // Arrange
    const keywordNama = '  ABURA  '
    const keywordKode = 'snk-01'

    // Act
    const hasilNama = filterMenu(sampleMenu, keywordNama, 'Semua')
    const hasilKode = filterMenu(sampleMenu, keywordKode, 'Semua')

    // Assert
    expect(hasilNama).toHaveLength(1)
    expect(hasilNama[0].nama).toBe('Abura Soba')
    expect(hasilKode).toHaveLength(1)
    expect(hasilKode[0].nama).toBe('Katsu')
  })

  it('mengembalikan salinan seluruh menu saat keyword kosong dan kategori Semua tanpa memutasi input', () => {
    // Arrange
    const snapshotAwal = [...sampleMenu]

    // Act
    const hasil = filterMenu(sampleMenu, '', 'Semua')

    // Assert
    expect(hasil).toHaveLength(sampleMenu.length)
    expect(hasil).not.toBe(sampleMenu)
    expect(sampleMenu).toEqual(snapshotAwal)
  })

  it('mengembalikan array kosong jika input daftarMenu bukan array atau tidak ada yang cocok', () => {
    // Arrange
    const inputInvalid = null

    // Act
    const hasilInvalid = filterMenu(inputInvalid, 'ramen', 'Semua')
    const hasilTidakCocok = filterMenu(sampleMenu, 'Bakso', 'Semua')

    // Assert
    expect(hasilInvalid).toEqual([])
    expect(hasilTidakCocok).toEqual([])
  })
})
