import { useCallback, useEffect, useState } from 'react'
import Header from './components/Header'
import RingkasanMenu from './components/RingkasanMenu'
import FormTambahMenu from './components/FormTambahMenu'
import DaftarMenu from './components/DaftarMenu'
import HalamanPesan from './components/HalamanPesan'
import HalamanAdmin from './components/HalamanAdmin'
import HalamanAuth from './components/HalamanAuth'
import Footer from './components/Footer'
import './App.css'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'
const TOKEN_STORAGE_KEY = 'remen_ramen_access_token'
const USER_STORAGE_KEY = 'remen_ramen_user'

const STATUS_TO_UI = {
  pending: 'Menunggu Kasir',
  cooking: 'Dimasak',
  ready: 'Siap Antar',
  completed: 'Selesai',
}

function mapOrderToAntrean(order) {
  return {
    id: order.id,
    idAntrean: `#${String(order.id).padStart(3, '0')}`,
    nomorMeja: order.isTakeaway ? 'Takeaway' : order.tableNumber || 'Meja -',
    namaPemesan: order.customerName,
    rincianItem:
      order.itemsSummary && order.itemsSummary.length > 0
        ? order.itemsSummary
        : [`${order.quantity}x ${order.menuName} (Rp ${order.totalPrice.toLocaleString('id-ID')})`],
    levelPedas: order.spiceLevel || 'Level 1',
    catatanDapur: order.kitchenNote || '',
    totalTagihan: order.totalPrice,
    metodeBayar: order.paymentMethod || 'Tunai',
    status: order.status,
    statusPesanan: STATUS_TO_UI[order.status] || 'Menunggu Kasir',
    isTakeaway: order.isTakeaway,
    orderDate: order.orderDate,
  }
}

const DATA_AWAL_MENU = [
  {
    no: 1,
    kode: 'RMN-01',
    nama: 'Tantan Ramen',
    kategori: 'Ramen Kuah',
    harga: 15000,
    tersedia: true,
    unggulan: true,
    tampilStokAdmin: true,
    badge: 'Best Seller',
    badgeClass: 'bg-danger',
    gambar: '/assets/images/Ramen_Tantan.webp',
    deskripsi:
      'Kuah creamy pedas gurih kental dan pekat khas wijen sangrai dengan taburan daging cincang lezat.',
  },
  {
    no: 2,
    kode: 'RMN-02',
    nama: 'Shoyu Ramen',
    kategori: 'Ramen Kuah',
    harga: 15000,
    tersedia: false,
    unggulan: true,
    tampilStokAdmin: true,
    badge: 'Kuah Bening',
    badgeClass: 'bg-dark',
    gambar: '/assets/images/Ramen_Shoyu.webp',
    deskripsi:
      'Kuah kaldu ayam bening yang gurih, segar, dan menenangkan dengan racikan shoyu Jepang istimewa.',
  },
  {
    no: 3,
    kode: 'RMN-03',
    nama: 'Abura Soba',
    kategori: 'Dry Ramen',
    harga: 15000,
    tersedia: true,
    unggulan: true,
    tampilStokAdmin: true,
    badge: 'Dry Ramen',
    badgeClass: 'bg-warning text-dark',
    gambar: '/assets/images/Ramen_AburaSoba.webp',
    deskripsi:
      'Ramen kering gurih tanpa kuah berpadu minyak bumbu pedas rahasia dengan 3 pilihan level kepedasan.',
  },
  {
    no: 4,
    kode: 'SNK-01',
    nama: 'Katsu',
    kategori: 'Snack Pendamping',
    harga: 7000,
    tersedia: true,
    unggulan: false,
    tampilStokAdmin: false,
  },
  {
    no: 5,
    kode: 'SNK-02',
    nama: 'Karage',
    kategori: 'Snack Pendamping',
    harga: 7000,
    tersedia: true,
    unggulan: false,
    tampilStokAdmin: false,
  },
  {
    no: 6,
    kode: 'MNM-01',
    nama: 'Tea (Hot / Ice)',
    kategori: 'Minuman Segar',
    harga: 3000,
    tersedia: true,
    unggulan: false,
    tampilStokAdmin: false,
  },
  {
    no: 7,
    kode: 'MNM-02',
    nama: 'Lychee Tea (Hot / Ice)',
    kategori: 'Minuman Segar',
    harga: 4000,
    tersedia: true,
    unggulan: false,
    tampilStokAdmin: false,
  },
  {
    no: 8,
    kode: 'MNM-03',
    nama: 'Lemon Tea (Hot / Ice)',
    kategori: 'Minuman Segar',
    harga: 5000,
    tersedia: true,
    unggulan: false,
    tampilStokAdmin: false,
  },
  {
    no: 9,
    kode: 'MNM-04',
    nama: 'Jeruk (Hot / Ice)',
    kategori: 'Minuman Segar',
    harga: 5000,
    tersedia: true,
    unggulan: false,
    tampilStokAdmin: false,
  },
  {
    no: 10,
    kode: 'MNM-05',
    nama: 'Matcha (Hot / Ice)',
    kategori: 'Minuman Segar',
    harga: 5000,
    tersedia: true,
    unggulan: false,
    tampilStokAdmin: false,
  },
]

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function App() {
  const [halamanAktif, setHalamanAktif] = useState('katalog') // 'katalog' | 'pesan' | 'admin'
  const [menuTerpilihAwal, setMenuTerpilihAwal] = useState('')
  const [daftarMenu, setDaftarMenu] = useState(DATA_AWAL_MENU)
  const [daftarAntrean, setDaftarAntrean] = useState([])
  const [authToken, setAuthToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '')
  const [userAktif, setUserAktif] = useState(loadStoredUser)
  const [pesanAuth, setPesanAuth] = useState('')

  const handleLogout = useCallback((pesan = '') => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    localStorage.removeItem(USER_STORAGE_KEY)
    setAuthToken('')
    setUserAktif(null)
    setDaftarAntrean([])
    setPesanAuth(pesan)
  }, [])

  const fetchOrders = useCallback(async () => {
    if (!authToken) return

    try {
      const res = await fetch(`${API_BASE_URL}/orders`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      })

      if (res.status === 401) {
        handleLogout('Sesi login telah berakhir atau token tidak valid. Silakan login kembali.')
        return
      }

      if (!res.ok) throw new Error('Gagal memuat antrean pesanan dari server.')
      const data = await res.json()
      setDaftarAntrean(data.map(mapOrderToAntrean))
    } catch (err) {
      console.error(err)
    }
  }, [authToken, handleLogout])

  useEffect(() => {
    if (!authToken) return

    let cancelled = false
    async function verifySessionAndLoadOrders() {
      try {
        const meRes = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        })

        if (meRes.status === 401) {
          if (!cancelled) {
            handleLogout('Sesi login sudah kedaluwarsa. Silakan login kembali.')
          }
          return
        }

        if (meRes.ok) {
          const profile = await meRes.json()
          if (!cancelled) {
            setUserAktif(profile)
            localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(profile))
          }
        }

        if (!cancelled) {
          await fetchOrders()
        }
      } catch (err) {
        console.error(err)
      }
    }

    verifySessionAndLoadOrders()
    return () => {
      cancelled = true
    }
  }, [authToken, fetchOrders, handleLogout])

  const handleLoginBerhasil = (accessToken, user) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, accessToken)
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
    setAuthToken(accessToken)
    setUserAktif(user)
    setPesanAuth('')
    setHalamanAktif('admin')
  }

  const tambahMenu = useCallback((menuBaru) => {
    setDaftarMenu((prev) => [...prev, menuBaru])
  }, [])

  const kosongkanMenu = useCallback(() => {
    setDaftarMenu([])
  }, [])

  const resetMenu = useCallback(() => {
    setDaftarMenu(DATA_AWAL_MENU)
  }, [])

  const handlePilihPesan = useCallback((namaMenu) => {
    const ramenUtama = ['Tantan Ramen', 'Shoyu Ramen', 'Abura Soba']
    if (ramenUtama.includes(namaMenu)) {
      setMenuTerpilihAwal(namaMenu)
    } else {
      setMenuTerpilihAwal('')
    }
    setHalamanAktif('pesan')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handlePindahHalaman = useCallback((halamanTujuan) => {
    setHalamanAktif(halamanTujuan)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // Endpoint publik untuk pelanggan membuat pesanan
  const tambahPesanan = async (payloadOrder) => {
    const res = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloadOrder),
    })

    const data = await res.json()
    if (!res.ok) {
      const pesan = Array.isArray(data.message) ? data.message.join(', ') : data.message
      throw new Error(pesan || 'Gagal mengirim pesanan ke server.')
    }

    const antreanBaru = mapOrderToAntrean(data)
    if (authToken) {
      setDaftarAntrean((prev) => [antreanBaru, ...prev])
    }
    return antreanBaru
  }

  // Endpoint privat Admin dengan header Authorization: Bearer <token>
  const updateStatusAntrean = async (orderId) => {
    const target = daftarAntrean.find((item) => item.id === orderId)
    if (!target) return

    let nextStatus = 'completed'
    if (target.status === 'pending') nextStatus = 'cooking'
    else if (target.status === 'cooking') nextStatus = 'ready'

    const payload = {
      status: nextStatus,
      ...(target.status === 'pending' && target.metodeBayar === 'Belum Bayar'
        ? { paymentMethod: 'Tunai' }
        : {}),
    }

    const res = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(payload),
    })

    if (res.status === 401) {
      handleLogout('Token tidak valid atau kedaluwarsa. Silakan login kembali.')
      throw new Error('Unauthorized (401). Silakan login kembali.')
    }

    if (!res.ok) {
      throw new Error('Gagal memperbarui status pesanan.')
    }

    const updated = mapOrderToAntrean(await res.json())
    setDaftarAntrean((prev) => prev.map((item) => (item.id === orderId ? updated : item)))
    return updated
  }

  const hapusAntrean = async (orderId) => {
    const res = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    })

    if (res.status === 401) {
      handleLogout('Token tidak valid atau kedaluwarsa. Silakan login kembali.')
      throw new Error('Unauthorized (401). Silakan login kembali.')
    }

    if (!res.ok) {
      throw new Error('Gagal menghapus pesanan.')
    }

    setDaftarAntrean((prev) => prev.filter((item) => item.id !== orderId))
  }

  const toggleStokMenu = useCallback((kodeMenu) => {
    setDaftarMenu((prev) =>
      prev.map((item) =>
        item.kode === kodeMenu ? { ...item, tersedia: !item.tersedia } : item
      )
    )
  }, [])

  const isAdminAuthenticated = halamanAktif === 'admin' && Boolean(authToken && userAktif)

  return (
    <div className={isAdminAuthenticated ? 'bg-admin-wrapper' : 'd-flex flex-column min-vh-100'}>
      <Header
        halamanAktif={halamanAktif}
        onPindahHalaman={handlePindahHalaman}
        userAktif={userAktif}
        onLogout={() => {
          handleLogout('Anda berhasil logout.')
          setHalamanAktif('admin')
        }}
      />

      {halamanAktif === 'katalog' && (
        <main className="container my-5">
          <DaftarMenu daftarMenu={daftarMenu} onPilihPesan={handlePilihPesan} />

          <RingkasanMenu
            totalMenu={daftarMenu.length}
            onKosongkan={kosongkanMenu}
            onReset={resetMenu}
          />

          <FormTambahMenu onTambah={tambahMenu} />
        </main>
      )}

      {halamanAktif === 'pesan' && (
        <HalamanPesan
          menuTerpilihAwal={menuTerpilihAwal}
          jumlahAntreanSaatIni={daftarAntrean.length}
          onTambahPesanan={tambahPesanan}
          onPindahHalaman={handlePindahHalaman}
        />
      )}

      {halamanAktif === 'admin' && !isAdminAuthenticated && (
        <HalamanAuth
          apiBaseUrl={API_BASE_URL}
          onLoginBerhasil={handleLoginBerhasil}
          onPindahHalaman={handlePindahHalaman}
          pesanInfoAwal={pesanAuth}
        />
      )}

      {isAdminAuthenticated && (
        <HalamanAdmin
          daftarMenu={daftarMenu}
          daftarAntrean={daftarAntrean}
          onUpdateStatusAntrean={updateStatusAntrean}
          onHapusAntrean={hapusAntrean}
          onToggleStokMenu={toggleStokMenu}
          onRefreshAntrean={fetchOrders}
        />
      )}

      {!isAdminAuthenticated && <Footer onPindahHalaman={handlePindahHalaman} />}
    </div>
  )
}

export default App
