import { useState } from 'react'

function HalamanAuth({ onLoginBerhasil, onPindahHalaman, apiBaseUrl, pesanInfoAwal = '' }) {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState(pesanInfoAwal)

  const gantiMode = (modeBaru) => {
    setMode(modeBaru)
    setError('')
    setSukses('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSukses('')
    setLoading(true)

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register'
      const payload =
        mode === 'login'
          ? { email: email.trim(), password }
          : { name: name.trim(), email: email.trim(), password }

      const res = await fetch(`${apiBaseUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json().catch(() => ({}))

      if (res.status === 429) {
        throw new Error(
          'Terlalu banyak percobaan login (HTTP 429 Too Many Requests). Tunggu 1 menit lalu coba lagi.'
        )
      }

      if (!res.ok) {
        const pesan = Array.isArray(data.message) ? data.message.join(', ') : data.message
        throw new Error(pesan || 'Autentikasi gagal. Periksa kembali data yang dimasukkan.')
      }

      if (mode === 'register') {
        setSukses('Registrasi berhasil! Password sudah di-hash dengan bcrypt. Silakan login.')
        setPassword('')
        setMode('login')
      } else {
        onLoginBerhasil(data.accessToken, data.user)
      }
    } catch (err) {
      setError(err.message || 'Gagal menghubungi server backend.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container my-5 flex-grow-1 d-flex align-items-center justify-content-center">
      <div className="col-12 col-md-8 col-lg-5">
        <div className="form-card p-4 p-md-5">
          <div className="text-center mb-4">
            <img
              src="/assets/images/Logo_RemenRamen.jpg"
              alt="Logo Remen Ramen"
              className="rounded-circle border shadow-sm mb-3"
              width="64"
              height="64"
            />
            <h1 className="h4 fw-bold text-dark mb-1">
              {mode === 'login' ? 'Login Staf & Kasir' : 'Registrasi Akun Staf'}
            </h1>
            <p className="text-muted small mb-0">
              Akses Panel Kitchen Hub dilindungi autentikasi JWT (Bearer Token)
            </p>
          </div>

          <div className="btn-group w-100 mb-4" role="group" aria-label="Pilih mode autentikasi">
            <button
              type="button"
              onClick={() => gantiMode('login')}
              className={`btn btn-sm fw-semibold ${
                mode === 'login' ? 'btn-danger' : 'btn-outline-secondary'
              }`}
            >
              <i className="bi bi-box-arrow-in-right me-1"></i>Login
            </button>
            <button
              type="button"
              onClick={() => gantiMode('register')}
              className={`btn btn-sm fw-semibold ${
                mode === 'register' ? 'btn-danger' : 'btn-outline-secondary'
              }`}
            >
              <i className="bi bi-person-plus me-1"></i>Register
            </button>
          </div>

          {error && (
            <div className="alert alert-danger py-2 px-3 small rounded-3" role="alert">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {error}
            </div>
          )}

          {sukses && (
            <div className="alert alert-success py-2 px-3 small rounded-3" role="status">
              <i className="bi bi-check-circle-fill me-2"></i>
              {sukses}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="mb-3">
                <label htmlFor="authName" className="form-label small fw-semibold text-secondary">
                  Nama Lengkap Staf
                </label>
                <input
                  id="authName"
                  type="text"
                  className="form-control"
                  placeholder="Contoh: Kasir 01"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                />
              </div>
            )}

            <div className="mb-3">
              <label htmlFor="authEmail" className="form-label small fw-semibold text-secondary">
                Email
              </label>
              <input
                id="authEmail"
                type="email"
                className="form-control"
                placeholder="kasir01@remenramen.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <label htmlFor="authPassword" className="form-label small fw-semibold text-secondary">
                Password
              </label>
              <input
                id="authPassword"
                type="password"
                className="form-control"
                placeholder={mode === 'register' ? 'Minimal 6 karakter' : 'Masukkan password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={mode === 'register' ? 6 : 1}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-brand w-100 py-2 fw-bold shadow-sm"
            >
              {loading ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                    aria-hidden="true"
                  ></span>
                  Memproses...
                </>
              ) : mode === 'login' ? (
                <>
                  <i className="bi bi-shield-lock-fill me-2"></i>Masuk ke Kitchen Hub
                </>
              ) : (
                <>
                  <i className="bi bi-person-check-fill me-2"></i>Daftar Akun Staf
                </>
              )}
            </button>
          </form>

          <div className="text-center mt-4 pt-3 border-top">
            <button
              type="button"
              onClick={() => onPindahHalaman('katalog')}
              className="btn btn-link text-secondary text-decoration-none small p-0"
            >
              <i className="bi bi-arrow-left me-1"></i>Kembali ke Katalog Pelanggan
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}

export default HalamanAuth
