// En yeni sürümün kurulum dosyasını indirme düğmesine koyar (sayfanın diline göre metin).
// GitHub'a ulaşılamazsa düğme sürüm sayfasına gitmeye devam eder.
;(async () => {
  const tr = document.documentElement.lang === 'tr'
  const t = tr
    ? {
        locale: 'tr-TR',
        info: (v, d, s) => `Sürüm ${v}, ${d}. Kurulum dosyası ${s}. Windows 10 ve 11, 64 bit.`,
        portable: (s) => `Kurulumsuz (taşınabilir) sürüm, ${s}`
      }
    : {
        locale: 'en-GB',
        info: (v, d, s) => `Version ${v}, ${d}. Installer ${s}. Windows 10 and 11, 64-bit.`,
        portable: (s) => `Portable version (no install), ${s}`
      }
  try {
    const res = await fetch('https://api.github.com/repos/naimozyurt/fatal-releases/releases/latest', {
      headers: { Accept: 'application/vnd.github+json' }
    })
    if (!res.ok) return
    const rel = await res.json()
    const setup = rel.assets.find((a) => /-setup\.exe$/i.test(a.name))
    const portable = rel.assets.find((a) => /-portable\.exe$/i.test(a.name))
    if (!setup) return
    const mb = (n) => `${Math.round(n / 1048576)} MB`
    const version = String(rel.tag_name).replace(/^v/, '')
    const date = new Date(rel.published_at).toLocaleDateString(t.locale, { day: 'numeric', month: 'long', year: 'numeric' })
    document.getElementById('download').href = setup.browser_download_url
    const info = document.getElementById('release')
    info.textContent = t.info(version, date, mb(setup.size))
    if (portable) {
      const a = document.createElement('a')
      a.href = portable.browser_download_url
      a.textContent = t.portable(mb(portable.size))
      info.append(document.createElement('br'), a)
    }
  } catch {
    // Bağlantı yoksa düğme sürüm sayfasına gider
  }
})()
