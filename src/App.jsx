import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  BrowserRouter,
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useNavigate,
  useParams,
} from 'react-router-dom'
import { createProject, deleteProject, fetchProjects, updateProject } from './projectApi'
import { translate } from './translations'
import './App.css'

const ProjectsContext = createContext(null)
const LanguageContext = createContext(null)
const STATUSES = ['In progress', 'Planning', 'Completed', 'On hold']
const statusClass = {
  'In progress': 'progress',
  Planning: 'planning',
  Completed: 'completed',
  'On hold': 'on-hold',
}

function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('id')
  const t = (text) => translate(language, text)

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

function useLanguage() {
  const value = useContext(LanguageContext)
  if (!value) throw new Error('useLanguage must be used within LanguageProvider')
  return value
}

function ProjectsProvider({ children }) {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true
    fetchProjects()
      .then((data) => {
        if (active) setProjects(data)
      })
      .catch((error) => {
        if (active) setLoadError(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function addProject(project) {
    const savedProject = await createProject(project)
    setProjects((current) => [savedProject, ...current])
  }

  async function saveProject(project) {
    const savedProject = await updateProject(project)
    setProjects((current) =>
      current.map((item) => (item.id === savedProject.id ? savedProject : item)),
    )
  }

  async function removeProject(project) {
    await deleteProject(project)
    setProjects((current) => current.filter((item) => item.id !== project.id))
  }

  const value = { projects, loading, loadError, addProject, saveProject, removeProject }
  return <ProjectsContext.Provider value={value}>{children}</ProjectsContext.Provider>
}

function useProjects() {
  const value = useContext(ProjectsContext)
  if (!value) throw new Error('useProjects must be used within ProjectsProvider')
  return value
}

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 16 9 5 9-5" /></>,
    chart: <><path d="M4 19V5" /><path d="M4 19h17" /><path d="m7 15 4-4 3 2 6-7" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.8 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.8-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.8-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.8 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    chevron: <path d="m7 10 5 5 5-5" />,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></>,
    dots: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    back: <><path d="m15 18-6-6 6-6" /><path d="M9 12h11" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
    dollar: <><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></>,
  }

  return (
    <svg
      aria-hidden="true"
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

function Sidebar() {
  const { projects } = useProjects()
  const { t } = useLanguage()

  return (
    <aside className="sidebar">
      <Link to="/projects" className="brand" aria-label={t('Mosaic home')}>
        <span className="brand-mark"><span /><span /><span /><span /></span>
        <span>mosaic</span>
      </Link>

      <div className="workspace-switcher">
        <div className="workspace-avatar">S</div>
        <div className="workspace-copy">
          <strong>Studio North</strong>
          <span>{t('Workspace')}</span>
        </div>
        <Icon name="chevron" size={15} />
      </div>

      <span className="nav-label">{t('WORKSPACE')}</span>
      <nav className="side-nav" aria-label={t('Main navigation')}>
        <NavLink to="/projects" className="nav-item">
          <Icon name="layers" /><span>{t('Projects')}</span><span className="nav-count">{projects.length}</span>
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <div className="upgrade-card">
          <div className="upgrade-icon"><Icon name="chart" size={17} /></div>
          <strong>{t('Make more room')}</strong>
          <p>{t('Upgrade your plan for unlimited projects.')}</p>
          <button type="button" className="upgrade-button">{t('Explore plans')} <Icon name="arrow" size={14} /></button>
        </div>
        <button type="button" className="nav-item settings-link">
          <Icon name="settings" /><span>{t('Settings')}</span>
        </button>
        <div className="profile">
          <div className="profile-avatar">AM</div>
          <div className="profile-copy"><strong>Alex Morgan</strong><span>alex@studionorth.co</span></div>
          <Icon name="dots" size={17} />
        </div>
      </div>
    </aside>
  )
}

function AppLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/projects" replace />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:projectId" element={<ProjectDetails />} />
          <Route path="*" element={<Navigate to="/projects" replace />} />
        </Routes>
      </main>
    </div>
  )
}

function ProjectForm({ project, onSave, onClose }) {
  const { t } = useLanguage()
  const [form, setForm] = useState(() => project ?? {
    name: '',
    client: '',
    category: 'Brand identity',
    status: 'Planning',
    dueDate: new Date().toISOString().slice(0, 10),
    budget: '',
    description: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await onSave({ ...form, budget: Number(form.budget) || 0 })
      onClose()
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !saving) onClose()
    }}>
      <section className="project-modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">{t(project ? 'PROJECT DETAILS' : 'NEW WORKSPACE PROJECT')}</span>
            <h2 id="form-title">{t(project ? 'Edit project' : 'Create a project')}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label={t('Close dialog')} disabled={saving}><Icon name="close" /></button>
        </div>
        <form onSubmit={submit}>
          <label className="form-field">
            <span>{t('Project name')}</span>
            <input name="name" value={form.name} onChange={updateField} required maxLength={90} placeholder={t('e.g. Summer campaign')} autoFocus />
          </label>
          <div className="form-grid">
            <label className="form-field">
              <span>{t('Client')}</span>
              <input name="client" value={form.client} onChange={updateField} required maxLength={60} placeholder={t('Client or company')} />
            </label>
            <label className="form-field">
              <span>{t('Category')}</span>
              <select name="category" value={form.category} onChange={updateField}>
                {['Brand identity', 'Web design', 'Product design', 'Marketing'].map((category) => <option key={category} value={category}>{t(category)}</option>)}
              </select>
            </label>
          </div>
          <div className="form-grid">
            <label className="form-field">
              <span>{t('STATUS')}</span>
              <select name="status" value={form.status} onChange={updateField}>
                {STATUSES.map((status) => <option key={status} value={status}>{t(status)}</option>)}
              </select>
            </label>
            <label className="form-field">
              <span>{t('Due date')}</span>
              <input type="date" name="dueDate" value={form.dueDate} onChange={updateField} required />
            </label>
          </div>
          <label className="form-field">
            <span>{t('Budget')}</span>
            <div className="input-prefix"><span>$</span><input type="number" min="0" name="budget" value={form.budget} onChange={updateField} placeholder="0.00" /></div>
          </label>
          <label className="form-field">
            <span>{t('Description')}</span>
            <textarea name="description" rows="3" value={form.description} onChange={updateField} maxLength={500} placeholder={t('What are we working on?')} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions">
            <button type="button" className="button button-secondary" onClick={onClose} disabled={saving}>{t('Cancel')}</button>
            <button type="submit" className="button button-primary" disabled={saving}>{saving ? t('Saving…') : t(project ? 'Save changes' : 'Create project')}</button>
          </div>
        </form>
      </section>
    </div>
  )
}

function StatusBadge({ status }) {
  const { t } = useLanguage()
  return <span className={`status-badge ${statusClass[status] ?? 'planning'}`}><span className="status-dot" />{t(status)}</span>
}

function ProjectAvatars({ count }) {
  const { t } = useLanguage()
  const avatars = ['JD', 'KL', 'MT', 'AR']
  return (
    <div className="avatar-stack" aria-label={`${count} ${t('team members')}`}>
      {Array.from({ length: Math.min(count, 3) }, (_, index) => (
        <span className={`team-avatar team-${index}`} key={index}>{avatars[index]}</span>
      ))}
      {count > 3 && <span className="team-more">+{count - 3}</span>}
    </div>
  )
}

function LoadingState() {
  const { t } = useLanguage()
  return <div className="state-card"><span className="spinner" /><strong>{t('Gathering your projects')}</strong><p>{t('Just a moment while everything loads.')}</p></div>
}

function getTodayLabel(language) {
  const locale = language === 'id' ? 'id-ID' : 'en-US'
  return new Date().toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric' })
}

function ProjectsPage() {
  const { projects, loading, loadError, addProject, removeProject } = useProjects()
  const { language, setLanguage, t } = useLanguage()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All projects')
  const [sortBy, setSortBy] = useState('dueDate')
  const [sortDirection, setSortDirection] = useState('asc')
  const [page, setPage] = useState(1)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const pageSize = 8

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase()
    return projects
      .filter((project) => statusFilter === 'All projects' || project.status === statusFilter)
      .filter((project) => !query || [project.name, project.client, project.category].some((value) => value.toLowerCase().includes(query)))
      .sort((a, b) => {
        const left = a[sortBy]
        const right = b[sortBy]
        const comparison = typeof left === 'number' ? left - right : String(left).localeCompare(String(right))
        return sortDirection === 'asc' ? comparison : -comparison
      })
  }, [projects, search, statusFilter, sortBy, sortDirection])

  const pageCount = Math.max(1, Math.ceil(filteredProjects.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleProjects = filteredProjects.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const activeCount = projects.filter((project) => project.status === 'In progress').length
  const completedCount = projects.filter((project) => project.status === 'Completed').length
  const totalBudget = projects.reduce((total, project) => total + project.budget, 0)

  async function confirmDelete() {
    setDeleting(true)
    setDeleteError('')
    try {
      await removeProject(deleteTarget)
      setDeleteTarget(null)
    } catch (error) {
      setDeleteError(error.message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <header className="topbar">
        <div className="breadcrumb"><span>{t('Workspace')}</span><span className="breadcrumb-slash">/</span><strong>{t('Projects')}</strong></div>
        <div className="topbar-right"><span className="today-label">{getTodayLabel(language)}</span><label className="language-control"><span className="sr-only">{t('Language')}</span><select aria-label={t('Language')} value={language} onChange={(event) => setLanguage(event.target.value)}><option value="id">ID</option><option value="en">EN</option></select></label><button className="top-avatar" type="button" aria-label={t('Account menu')}>AM</button></div>
      </header>

      <div className="page-wrap">
        <section className="page-heading">
          <div>
            <div className="heading-kicker"><span className="kicker-line" />{t('YOUR WORK, IN ONE PLACE')}</div>
            <h1>{t('Projects')} <span className="heading-count">{projects.length}</span></h1>
            <p className="page-subtitle">{t('A little structure for your big ideas.')}</p>
          </div>
          <button className="button button-primary create-button" type="button" onClick={() => setShowForm(true)}><Icon name="plus" size={17} /> {t('New project')}</button>
        </section>

        {loadError ? (
          <div className="state-card error-state" role="alert">
            <strong>{t('We couldn’t load your projects')}</strong>
            <p>{loadError}</p>
            <button className="button button-secondary" type="button" onClick={() => window.location.reload()}>{t('Try again')}</button>
          </div>
        ) : loading ? <LoadingState /> : (
          <>
            <section className="stats-grid" aria-label={t('Project summary')}>
              <article className="stat-card stat-card-primary">
                <div className="stat-top"><span>{t('Projects in motion')}</span><span className="stat-icon mint"><Icon name="layers" size={17} /></span></div>
                <div className="stat-value">{activeCount}<span className="stat-total"> / {projects.length}</span></div>
                <div className="stat-foot"><span className="stat-trend">↗ 12%</span><span>{t('vs. last month')}</span></div>
                <div className="stat-sparkline" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
              </article>
              <article className="stat-card">
                <div className="stat-top"><span>{t('Completed')}</span><span className="stat-icon lavender"><Icon name="check" size={17} /></span></div>
                <div className="stat-value">{completedCount}<span className="stat-total"> {t('projects')}</span></div>
                <div className="stat-foot"><span className="stat-trend">↗ 8.4%</span><span>{t('vs. last month')}</span></div>
                <div className="stat-sparkline sparkline-lavender" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
              </article>
              <article className="stat-card">
                <div className="stat-top"><span>{t('Portfolio value')}</span><span className="stat-icon peach"><Icon name="dollar" size={17} /></span></div>
                <div className="stat-value">${(totalBudget / 1000).toFixed(1)}k</div>
                <div className="stat-foot"><span className="stat-trend">↗ 6.2%</span><span>{t('across all projects')}</span></div>
                <div className="stat-sparkline sparkline-peach" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
              </article>
            </section>

            <section className="projects-section">
              <div className="section-title-row">
                <div><h2>{t('All projects')}</h2><p>{t('Keep an eye on everything you’re building.')}</p></div>
                <button className="text-button" type="button" onClick={() => setShowForm(true)}>{t('+ Add project')}</button>
              </div>
              <div className="project-toolbar">
                <label className="search-field">
                  <Icon name="search" size={17} />
                  <input aria-label={t('Search projects')} placeholder={t('Search projects...')} value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} />
                  <kbd>⌘ K</kbd>
                </label>
                <div className="toolbar-controls">
                  <label className="select-control">
                    <span className="sr-only">{t('Filter by status')}</span>
                    <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1) }}>
                      <option value="All projects">{t('All projects')}</option>
                      {STATUSES.map((status) => <option key={status} value={status}>{t(status)}</option>)}
                    </select><Icon name="chevron" size={14} />
                  </label>
                  <label className="select-control sort-select">
                    <span className="sr-only">{t('Sort projects by')}</span>
                    <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                      <option value="dueDate">{t('Due date')}</option>
                      <option value="name">{t('Name')}</option>
                      <option value="client">{t('Client')}</option>
                      <option value="budget">{t('Budget')}</option>
                    </select><Icon name="chevron" size={14} />
                  </label>
                  <button className="sort-direction" type="button" onClick={() => setSortDirection((direction) => direction === 'asc' ? 'desc' : 'asc')} aria-label={t(sortDirection === 'asc' ? 'Sort descending' : 'Sort ascending')} title={t(sortDirection === 'asc' ? 'Sort descending' : 'Sort ascending')}>
                    <span className={sortDirection === 'desc' ? 'reverse' : ''}>↕</span>
                  </button>
                </div>
              </div>

              {deleteError && <p className="inline-error" role="alert">{deleteError}</p>}
              <div className="table-scroll">
                <table className="projects-table">
                  <thead><tr><th>{t('PROJECT NAME')}</th><th>{t('STATUS')}</th><th>{t('TEAM')}</th><th>{t('DUE DATE')}</th><th>{t('PROGRESS')}</th><th>{t('Budget')}</th><th><span className="sr-only">{t('Actions')}</span></th></tr></thead>
                  <tbody>
                    {visibleProjects.map((project, index) => (
                      <tr key={project.id}>
                        <td>
                          <div className="project-cell">
                            <span className={`project-color color-${index % 5}`}>{project.name.slice(0, 1)}</span>
                            <span className="project-name-wrap"><Link to={`/projects/${project.id}`} className="project-name">{project.name}</Link><span className="project-client">{project.client} <span>·</span> {t(project.category)}</span></span>
                          </div>
                        </td>
                        <td><StatusBadge status={project.status} /></td>
                        <td><ProjectAvatars count={project.team} /></td>
                        <td><span className="due-date"><Icon name="calendar" size={14} />{formatDate(project.dueDate, language)}</span></td>
                        <td><div className="progress-cell"><div className="progress-track"><span style={{ width: `${project.progress}%` }} /></div><span>{project.progress}%</span></div></td>
                        <td className="budget-cell">${project.budget.toLocaleString()}</td>
                        <td><button className="row-action" type="button" aria-label={`${t('Delete')} ${project.name}`} title={t('Delete project')} onClick={() => setDeleteTarget(project)}><Icon name="dots" size={18} /></button></td>
                      </tr>
                    ))}
                    {!visibleProjects.length && <tr><td colSpan="7"><div className="empty-table"><div className="empty-search"><Icon name="search" size={20} /></div><strong>{t('No projects found')}</strong><span>{t('Try adjusting your search or filters.')}</span><button type="button" className="text-button" onClick={() => { setSearch(''); setStatusFilter('All projects') }}>{t('Clear filters')}</button></div></td></tr>}
                  </tbody>
                </table>
              </div>
              <footer className="table-footer">
                <span>{t('Showing')} <strong>{filteredProjects.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filteredProjects.length)}</strong> {t('of')} <strong>{filteredProjects.length}</strong> {t('projects')}</span>
                <div className="pagination">
                  <button type="button" className="page-button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={currentPage === 1}>{t('Previous')}</button>
                  {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => <button type="button" key={pageNumber} className={`page-number ${pageNumber === currentPage ? 'selected' : ''}`} onClick={() => setPage(pageNumber)} aria-current={pageNumber === currentPage ? 'page' : undefined}>{pageNumber}</button>)}
                  <button type="button" className="page-button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={currentPage === pageCount}>{t('Next')}</button>
                </div>
              </footer>
            </section>
            <div className="page-note"><span className="note-sparkle">✳</span> {t('Good work takes a little time. You’re right on track.')}</div>
          </>
        )}
      </div>

      {showForm && <ProjectForm onSave={addProject} onClose={() => setShowForm(false)} />}
      {deleteTarget && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleting) setDeleteTarget(null) }}>
          <section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-title">
            <div className="delete-icon"><Icon name="close" size={20} /></div>
            <h2 id="delete-title">{t('Delete this project?')}</h2>
            <p><strong>{deleteTarget.name}</strong> {t('will be removed from your workspace. This action can’t be undone.')}</p>
            {deleteError && <p className="form-error" role="alert">{deleteError}</p>}
            <div className="modal-actions">
              <button type="button" className="button button-secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>{t('Keep project')}</button>
              <button type="button" className="button button-danger" onClick={confirmDelete} disabled={deleting}>{deleting ? t('Deleting…') : t('Delete project')}</button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}

function ProjectDetails() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const { projects, loading, loadError, saveProject, removeProject } = useProjects()
  const { language, setLanguage, t } = useLanguage()
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [removing, setRemoving] = useState(false)
  const project = projects.find((item) => item.id === projectId)

  async function handleDelete() {
    if (!window.confirm(`${t('Delete')} "${project.name}"? ${t('This action can’t be undone.')}`)) return
    setRemoving(true)
    setError('')
    try {
      await removeProject(project)
      navigate('/projects')
    } catch (deleteError) {
      setError(deleteError.message)
      setRemoving(false)
    }
  }

  if (loading) return <div className="page-wrap"><LoadingState /></div>
  if (loadError) return <div className="page-wrap"><div className="state-card error-state" role="alert"><strong>{t('We couldn’t load your projects')}</strong><p>{loadError}</p></div></div>
  if (!project) return <div className="page-wrap"><div className="state-card"><strong>{t('Project not found')}</strong><p>{t('It may have been removed from this workspace.')}</p><Link className="button button-primary" to="/projects">{t('Back to projects')}</Link></div></div>

  return (
    <>
      <header className="topbar">
        <div className="breadcrumb"><Link to="/projects">{t('Projects')}</Link><span className="breadcrumb-slash">/</span><strong>{project.name}</strong></div>
        <div className="topbar-right"><span className="today-label">{getTodayLabel(language)}</span><label className="language-control"><span className="sr-only">{t('Language')}</span><select aria-label={t('Language')} value={language} onChange={(event) => setLanguage(event.target.value)}><option value="id">ID</option><option value="en">EN</option></select></label><button className="top-avatar" type="button" aria-label={t('Account menu')}>AM</button></div>
      </header>
      <div className="page-wrap detail-page">
        <Link to="/projects" className="back-link"><Icon name="back" size={16} /> {t('All projects')}</Link>
        <section className="detail-heading">
          <div className={`detail-project-mark color-${project.name.charCodeAt(0) % 5}`}>{project.name.slice(0, 1)}</div>
          <div className="detail-title">
            <div className="detail-title-row"><h1>{project.name}</h1><StatusBadge status={project.status} /></div>
            <p>{project.client} <span>·</span> {t(project.category)}</p>
          </div>
          <div className="detail-actions"><button className="button button-secondary" type="button" onClick={handleDelete} disabled={removing}>{removing ? t('Deleting…') : t('Delete')}</button><button className="button button-primary" type="button" onClick={() => setShowForm(true)}>{t('Edit project')}</button></div>
        </section>
        {error && <p className="inline-error" role="alert">{error}</p>}
        <div className="detail-grid">
          <section className="detail-card detail-overview">
            <div className="detail-card-heading"><div><span className="eyebrow">{t('OVERVIEW')}</span><h2>{t('Project at a glance')}</h2></div><button className="icon-button" type="button" aria-label={t('More project options')}><Icon name="dots" /></button></div>
            <p className="detail-description">{project.description || t('No description has been added to this project yet.')}</p>
            <div className="detail-progress-row"><span>{t('Overall progress')}</span><strong>{project.progress}%</strong></div>
            <div className="detail-progress-track"><span style={{ width: `${project.progress}%` }} /></div>
            <div className="detail-meta">
              <div><span className="meta-icon meta-calendar"><Icon name="calendar" size={17} /></span><span><small>{t('Due date')}</small><strong>{formatDate(project.dueDate, language)}</strong></span></div>
              <div><span className="meta-icon meta-budget"><Icon name="dollar" size={17} /></span><span><small>{t('Project budget')}</small><strong>${project.budget.toLocaleString(language === 'id' ? 'id-ID' : 'en-US')}</strong></span></div>
              <div><span className="meta-icon meta-team"><Icon name="users" size={17} /></span><span><small>{t('Team members')}</small><strong>{project.team} {t('people')}</strong></span></div>
            </div>
          </section>
          <section className="detail-card activity-card">
            <div className="detail-card-heading"><div><span className="eyebrow">{t('LATEST UPDATES')}</span><h2>{t('Activity')}</h2></div><span className="activity-live"><i /> {t('Live')}</span></div>
            <div className="activity-list">
              <div className="activity-item"><span className="activity-avatar activity-purple">AM</span><div><p><strong>Alex Morgan</strong> {t('updated the project status')}</p><span>{t('Moved to')} {t(project.status).toLowerCase()}</span></div><time>{t('2h ago')}</time></div>
              <div className="activity-item"><span className="activity-avatar activity-yellow">JD</span><div><p><strong>Jamie Davis</strong> {t('shared a new update')}</p><span>{t('Added a note to the project')}</span></div><time>{t('Yesterday')}</time></div>
              <div className="activity-item"><span className="activity-avatar activity-green">KL</span><div><p><strong>Kris Lee</strong> {t('joined the project')}</p><span>{t('Team member added')}</span></div><time>{t('2d ago')}</time></div>
            </div>
            <button className="activity-link" type="button">{t('View all activity')} <Icon name="arrow" size={14} /></button>
          </section>
        </div>
        <div className="detail-footer"><span><Icon name="clock" size={15} /> {t('Last updated just now')}</span><span>{t('Project ID')} <strong>#{project.id}</strong></span></div>
      </div>
      {showForm && <ProjectForm project={project} onSave={saveProject} onClose={() => setShowForm(false)} />}
    </>
  )
}

function formatDate(value, language = 'en') {
  if (!value) return 'No date'
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <ProjectsProvider>
          <AppLayout />
        </ProjectsProvider>
      </LanguageProvider>
    </BrowserRouter>
  )
}

export default App
