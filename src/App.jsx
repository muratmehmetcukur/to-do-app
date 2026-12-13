
import { useEffect, useState } from 'react'
import './App.css'
import { request } from './api'

const filters = [
  { id: 'all', label: 'Tüm görevler', icon: '▦' },
  { id: 'active', label: 'Devam eden', icon: '◷' },
  { id: 'completed', label: 'Tamamlanan', icon: '✓' },
]

function App() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [input, setInput] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    request('GET', null, null, controller.signal)
      .then(data => {
        setTasks(data)
        setLoading(false)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError('Görevler yüklenemedi. API bağlantısını kontrol et.')
      })
    return () => controller.abort()
  }, [])

  async function save(action) {
    if (saving || loading) return
    setSaving(true)
    setError('')
    try {
      await action()
    } catch {
      setError('İşlem doğrulanamadı. Tekrar denemeden önce listeyi yenile.')
    } finally {
      setSaving(false)
    }
  }

  const completed = tasks.filter(task => task.completed).length
  const remaining = tasks.length - completed
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0

  const addTask = (e) => {
    e.preventDefault()
    if (!input.trim()) return

    save(async () => {
      const task = await request('POST', null, {
        text: input.trim(),
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      })
      setTasks(prev => [...prev, task])
      setInput('')
      setDueDate('')
    })
  }

  const updateTask = (task, changes, onSuccess) => save(async () => {
    const { id, text, completed, dueDate } = task
    const updated = await request('PUT', id, { text, completed, dueDate, ...changes })
    setTasks(prev => prev.map(item => item.id === id ? updated : item))
    onSuccess?.()
  })

  const startEditing = task => {
    setEditingId(task.id)
    setEditText(task.text)
  }

  const cancelEditing = () => {
    setEditingId(null)
    setEditText('')
  }

  const deleteTask = id => save(async () => {
    await request('DELETE', id)
    setTasks(prev => prev.filter(task => task.id !== id))
    if (editingId === id) cancelEditing()
  })

  const visibleTasks = tasks.filter(task => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && !task.completed) ||
      (filter === 'completed' && task.completed)

    return matchesFilter &&
      task.text.toLowerCase().includes(search.toLowerCase())
  })

  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(timer)
  }, [])

  const today = now.toLocaleDateString('tr-TR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <main className="dashboard">
      <aside className="sidebar">
        <a className="logo" href="#home">
          <span className="logo-mark">✓</span>
          <span>daily<span className="logo-dot">.</span></span>
        </a>

        <div className="side-label">ÇALIŞMA ALANI</div>

        <nav className="side-nav" aria-label="Görev filtreleri">
          {filters.map(item => (
            <button
              key={item.id}
              className={`nav-item ${filter === item.id ? 'selected' : ''}`}
              onClick={() => setFilter(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              <span className="nav-count">
                {item.id === 'all'
                  ? tasks.length
                  : item.id === 'active'
                    ? remaining
                    : completed}
              </span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="mini-progress">
            <div className="mini-progress-icon">✦</div>
            <strong>İyi gidiyorsun!</strong>
            <p>Her küçük adım seni hedefine yaklaştırır.</p>
            <div className="progress-track">
              <span style={{ width: `${progress}%` }} />
            </div>
            <div className="progress-caption">
              <span>Günlük ilerleme</span>
              <strong>%{progress}</strong>
            </div>
          </div>

          <div className="profile">
            <div className="avatar">D</div>
            <div className="profile-info">
              <strong>Günlük planım</strong>
              <span>Kişisel çalışma alanı</span>
            </div>
            <span className="profile-menu">•••</span>
          </div>
        </div>
      </aside>

      <section className="main-area" id="home">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Çalışma alanı</span>
            <span className="breadcrumb-separator">/</span>
            <strong>Görevlerim</strong>
          </div>
          <div className="topbar-date">
            <span className="date-dot" />
            {today}
          </div>
        </header>

        <div className="content">
          <section className="welcome-section">
            <div>
              <div className="welcome-tag">✦ YENİ BİR GÜN</div>
              <h1>Merhaba, <span>bugün ne yapıyoruz?</span></h1>
              <p>Planlarını düzenle, önceliklerini belirle ve ilerlemeni takip et.</p>
            </div>
            <div className="welcome-decoration" aria-hidden="true">
              <span>✳</span>
            </div>
          </section>

          <section className="stats-grid" aria-label="Görev istatistikleri">
            <article className="stat-card stat-total">
              <div className="stat-top">
                <span>Toplam görev</span>
                <span className="stat-icon">▦</span>
              </div>
              <div className="stat-value">{tasks.length}</div>
              <div className="stat-foot">Listenin tamamı</div>
            </article>

            <article className="stat-card stat-active">
              <div className="stat-top">
                <span>Devam eden</span>
                <span className="stat-icon">◷</span>
              </div>
              <div className="stat-value">{remaining}</div>
              <div className="stat-foot">Sıradaki adımların</div>
            </article>

            <article className="stat-card stat-completed">
              <div className="stat-top">
                <span>Tamamlanan</span>
                <span className="stat-icon">✓</span>
              </div>
              <div className="stat-value">{completed}</div>
              <div className="stat-foot">Harika iş çıkarıyorsun!</div>
            </article>
          </section>

          <section className="tasks-panel">
            <div className="tasks-heading">
              <div>
                <div className="section-eyebrow">PLANLA VE TAMAMLA</div>
                <h2>Görev listesi <span className="heading-count">{tasks.length}</span></h2>
              </div>

              <label className="search-box">
                <span>⌕</span>
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Görev ara..."
                  aria-label="Görev ara"
                />
                {search && (
                  <button type="button" onClick={() => setSearch('')} aria-label="Aramayı temizle">×</button>
                )}
              </label>
            </div>

            {error && <p role="alert">{error} <button onClick={() => window.location.reload()}>Yenile</button></p>}
            <form inert={loading || saving} className="add-task-form" onSubmit={addTask}>
              <span className="add-task-plus">＋</span>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Aklındaki görevi buraya yaz..."
                aria-label="Yeni görev"
              />
              <input
  type="datetime-local"
  className="due-date-input"
  value={dueDate}
  onChange={(e) => setDueDate(e.target.value)}
  aria-label="Görevin son tarihi ve saati"
/>
              <button type="submit" disabled={loading || saving || !input.trim()}>Görev ekle <span>↗</span></button>
            </form>

            <div className="task-tabs">
              {filters.map(item => (
                <button
                  key={item.id}
                  className={`task-tab ${filter === item.id ? 'active' : ''}`}
                  onClick={() => setFilter(item.id)}
                  type="button"
                >
                  {item.label}
                  <span>
                    {item.id === 'all'
                      ? tasks.length
                      : item.id === 'active'
                        ? remaining
                        : completed}
                  </span>
                </button>
              ))}
            </div>

            <div className="task-list" inert={saving}>
              {loading ? (error ? null : <p>Görevler yükleniyor…</p>) : visibleTasks.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-illustration">{search ? '⌕' : '✳'}</div>
                  <h3>
                    {search
                      ? 'Eşleşen görev bulamadık'
                      : filter === 'completed'
                        ? 'Henüz tamamlanan görev yok'
                        : filter === 'active'
                          ? 'Bekleyen görevin yok'
                          : 'Yeni bir başlangıç yap'}
                  </h3>
                  <p>
                    {search
                      ? 'Farklı bir kelimeyle tekrar deneyebilirsin.'
                      : 'Yeni görevini yukarıdaki alandan ekleyebilirsin.'}
                  </p>
                </div>
              ) : (
                visibleTasks.map((task, index) => (
                  <article className="task-row" key={task.id}>
                    <button
                      className={`task-check ${task.completed ? 'checked' : ''}`}
                      type="button"
                      onClick={() => updateTask(task, { completed: !task.completed })}
                      aria-label={task.completed ? 'Görevi geri al' : 'Görevi tamamla'}
                    >
                      {task.completed ? '✓' : ''}
                    </button>

<div className="task-details">
  {editingId === task.id ? (
    <form
      className="edit-task-form"
      onSubmit={(e) => {
        e.preventDefault()
        if (editText.trim()) updateTask(task, { text: editText.trim() }, cancelEditing)
      }}
    >
      <input
        className="edit-task-input"
        value={editText}
        onChange={(e) => setEditText(e.target.value)}
        autoFocus
        aria-label="Görev metnini düzenle"
        onKeyDown={(e) => {
          if (e.key === 'Escape') cancelEditing()
        }}
      />

      <div className="edit-actions">
        <button
          type="submit"
          className="edit-save"
          disabled={!editText.trim()}
        >
          Kaydet
        </button>

        <button
          type="button"
          className="edit-cancel"
          onClick={cancelEditing}
        >
          İptal
        </button>
      </div>
    </form>
  ) : (
    <>
      <span className={`task-name ${task.completed ? 'is-completed' : ''}`}>
        {task.text}
      </span>

      <span className="task-meta">
        <span className={`status-dot ${task.completed ? 'done' : ''}`} />
        {task.completed ? 'Tamamlandı' : 'Devam ediyor'}
      </span>
      {task.dueDate && (
  <span className="task-deadline">
    <span>◷</span>{' '}
    {new Date(task.dueDate).toLocaleString('tr-TR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })}
    {!task.completed && new Date(task.dueDate) < now && (
      <strong className="overdue-label">Gecikti</strong>
    )}
  </span>
)}
    </>
  )}
</div>

                    <span className="task-index">{String(index + 1).padStart(2, '0')}
                    </span>
                    {editingId !== task.id && (
  <button
    className="task-edit"
    type="button"
    onClick={() => startEditing(task)}
    aria-label={`${task.text} görevini düzenle`}
    title="Görevi düzenle"
  >
    ✎
  </button>
)}
                    <button
                      className="task-delete"
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      aria-label={`${task.text} görevini sil`}
                      title="Görevi sil"
                    >
                      ×
                    </button>
                  </article>
                ))
              )}
            </div>

            <footer className="tasks-footer">
              <span><span className="footer-sparkle">✦</span> Küçük adımlar, büyük sonuçlar.</span>
              <span>{completed} / {tasks.length} görev tamamlandı</span>
            </footer>
          </section>

          <footer className="main-footer">
            <span>DAILY <span className="logo-dot">.</span> KENDİ TEMPO'NDA İLERLE</span>
            <span>Sen yapabilirsin. ✦</span>
          </footer>
        </div>
      </section>
    </main>
  )
}

export default App
