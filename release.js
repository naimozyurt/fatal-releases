// En yeni sürümün kurulum dosyasını indirme düğmesine koyar (sayfanın diline göre metin).
// GitHub'a ulaşılamazsa düğme sürüm sayfasına gitmeye devam eder.
;(async () => {
  const tr = document.documentElement.lang === 'tr'
  const t = tr
    ? {
        locale: 'tr-TR',
        info: (v, d, s) => `Sürüm ${v}, ${d}. Kurulum dosyası ${s}. Windows 10 ve 11, 64 bit.`,
        portable: (s) => `Kurulumsuz (taşınabilir) sürüm, ${s}`,
        notes: (v) => `${v} sürümünde neler yeni`
      }
    : {
        locale: 'en-GB',
        info: (v, d, s) => `Version ${v}, ${d}. Installer ${s}. Windows 10 and 11, 64-bit.`,
        portable: (s) => `Portable version (no install), ${s}`,
        notes: (v) => `What's new in ${v}`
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
    let body = rel.body
    if (tr) {
      // GitHub'daki not İngilizce; Türkçe çevirisi sitede (site/notes). Yoksa İngilizcesi gösterilir.
      const res = await fetch(`../notes/${version}.tr.md`).catch(() => null)
      if (res && res.ok) body = await res.text()
    }
    showNotes(body, version)
  } catch {
    // Bağlantı yoksa düğme sürüm sayfasına gider
  }

  // Sürüm notu: İngilizce sayfada GitHub'daki açıklama (docs/releases/<sürüm>.md), /tr/'de çevirisi
  function showNotes(body, version) {
    const text = String(body || '').replace(/\r\n/g, '\n').trim()
    if (!text) return
    const box = document.getElementById('notes')
    box.querySelector('summary').textContent = t.notes(version)
    box.querySelector('.notes-body').append(...render(text))
    box.hidden = false
  }

  // Küçük Markdown: ### başlık, "- " madde, paragraf; satır içinde **kalın** ve `kod`. HTML olarak yorumlanmaz.
  function inline(text, parent) {
    for (const piece of text.split(/(\*\*[^*]+\*\*|`[^`]+`)/)) {
      if (!piece) continue
      if (piece.startsWith('**') && piece.endsWith('**')) {
        const b = document.createElement('strong')
        b.textContent = piece.slice(2, -2)
        parent.append(b)
      } else if (piece.startsWith('`') && piece.endsWith('`')) {
        const c = document.createElement('code')
        c.textContent = piece.slice(1, -1)
        parent.append(c)
      } else parent.append(piece)
    }
  }

  function render(text) {
    const out = []
    let list = null
    for (const block of text.split(/\n{2,}/)) {
      for (const line of block.split('\n')) {
        if (/^###\s+/.test(line)) {
          list = null
          const h = document.createElement('h3')
          inline(line.replace(/^###\s+/, ''), h)
          out.push(h)
        } else if (/^[-*]\s+/.test(line)) {
          if (!list) out.push((list = document.createElement('ul')))
          const li = document.createElement('li')
          inline(line.replace(/^[-*]\s+/, ''), li)
          list.append(li)
        } else if (line.trim()) {
          list = null
          const p = document.createElement('p')
          inline(line, p)
          out.push(p)
        }
      }
      list = null
    }
    return out
  }
})()
