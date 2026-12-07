import { useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'

type Role = 'DONOR' | 'RECIPIENT' | 'VOLUNTEER'

type RegistrationResult = {
  id: string
  email: string
  name: string
  role: Role
}

const apiUrl = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || 'http://localhost:3000'

const impactStats = [
  { value: '2.4k', label: 'Meals shared' },
  { value: '840kg', label: 'Food rescued' },
  { value: '18', label: 'Local partners' },
]

const opportunities = [
  { title: 'Fresh produce', place: 'Green Market', distance: '1.2 km', quantity: '18 kg', tone: 'green' },
  { title: 'Prepared meals', place: 'Community Kitchen', distance: '2.4 km', quantity: '24 portions', tone: 'orange' },
  { title: 'Bakery items', place: 'Corner Bakery', distance: '3.1 km', quantity: '12 kg', tone: 'yellow' },
]

function App() {
  const [activeView, setActiveView] = useState<'home' | 'register'>('home')
  const [role, setRole] = useState<Role>('DONOR')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('loading')
    setMessage('')

    const form = new FormData(event.currentTarget)
    const payload = {
      name: String(form.get('name')).trim(),
      email: String(form.get('email')).trim(),
      password: String(form.get('password')),
      phone: String(form.get('phone') || '').trim() || undefined,
      role,
    }

    try {
      const response = await fetch(`${apiUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const body = (await response.json()) as RegistrationResult | { message?: string | string[] }
      if (!response.ok) {
        throw new Error(
          Array.isArray((body as { message?: string[] }).message)
            ? (body as { message: string[] }).message.join(', ')
            : (body as { message?: string }).message || 'Registration failed',
        )
      }

      const registered = body as RegistrationResult
      setStatus('success')
      setMessage(`Welcome, ${registered.name}. Your ${registered.role.toLowerCase()} account is ready.`)
    } catch (error) {
      setStatus('error')
      setMessage(error instanceof Error ? error.message : 'Could not connect to the API')
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" type="button" onClick={() => setActiveView('home')} aria-label="Go to home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
          </span>
          <span>Rescue<span>Route</span></span>
        </button>
        <nav aria-label="Main navigation">
          <button className={activeView === 'home' ? 'nav-link active' : 'nav-link'} type="button" onClick={() => setActiveView('home')}>
            Discover
          </button>
          <button className="nav-link" type="button" onClick={() => setActiveView('register')}>Community</button>
        </nav>
        <button className="join-button" type="button" onClick={() => setActiveView('register')}>
          Join the route
          <span aria-hidden="true">↗</span>
        </button>
      </header>

      {activeView === 'home' ? (
        <main>
          <section className="hero-section">
            <div className="hero-copy">
              <p className="eyebrow"><span /> Good food deserves a second route</p>
              <h1>Rescue food.<br /><em>Build community.</em></h1>
              <p className="hero-description">
                Connect surplus food with nearby people and organizations. Every pickup makes a practical difference.
              </p>
              <div className="hero-actions">
                <button type="button" className="primary-button" onClick={() => setActiveView('register')}>
                  Become a partner
                  <span aria-hidden="true">→</span>
                </button>
                <a className="text-link" href="#opportunities">Explore donations <span aria-hidden="true">↓</span></a>
              </div>
              <div className="impact-row" aria-label="Community impact">
                {impactStats.map((stat) => (
                  <div className="impact-stat" key={stat.label}>
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="hero-visual" aria-label="Fresh food rescue illustration">
              <div className="sun" />
              <div className="leaf leaf-one" />
              <div className="leaf leaf-two" />
              <div className="crate">
                <div className="produce carrot" />
                <div className="produce tomato" />
                <div className="produce tomato small" />
                <div className="produce bread" />
                <div className="crate-front"><span>RESCUE</span><strong>12 kg</strong></div>
              </div>
              <div className="route-card">
                <span className="route-icon">⌖</span>
                <div><strong>Nearest pickup</strong><span>1.2 km away</span></div>
              </div>
            </div>
          </section>

          <section className="opportunities" id="opportunities">
            <div className="section-heading">
              <div>
                <p className="eyebrow"><span /> Available nearby</p>
                <h2>Today&apos;s rescue routes</h2>
              </div>
              <button type="button" className="filter-button" onClick={() => setActiveView('register')}>
                View all <span aria-hidden="true">→</span>
              </button>
            </div>
            <div className="opportunity-grid">
              {opportunities.map((item) => (
                <article className="opportunity-card" key={item.title}>
                  <div className={`food-preview ${item.tone}`}>
                    <div className="food-circle" />
                    <span>{item.quantity}</span>
                  </div>
                  <div className="card-copy">
                    <p>{item.place}</p>
                    <h3>{item.title}</h3>
                    <div><span>● {item.distance}</span><button type="button" aria-label={`View ${item.title}`}>→</button></div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </main>
      ) : (
        <main className="register-page">
          <section className="register-panel">
            <button type="button" className="back-link" onClick={() => setActiveView('home')}>← Back to home</button>
            <p className="eyebrow"><span /> Join the community</p>
            <h1>Create your route.</h1>
            <p>Choose how you want to help. Your account connects you with the right local opportunities.</p>

            <form onSubmit={handleRegister}>
              <fieldset>
                <legend>I am joining as</legend>
                <div className="role-grid">
                  {(['DONOR', 'RECIPIENT', 'VOLUNTEER'] as Role[]).map((option) => (
                    <label className={role === option ? 'role-option selected' : 'role-option'} key={option}>
                      <input type="radio" name="role" value={option} checked={role === option} onChange={() => setRole(option)} />
                      <span>{option === 'DONOR' ? 'Food donor' : option === 'RECIPIENT' ? 'Recipient' : 'Volunteer'}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label>Organization or full name<input name="name" type="text" minLength={2} required placeholder="Community Pantry" /></label>
              <label>Email address<input name="email" type="email" required placeholder="you@example.org" /></label>
              <label>Phone <small>optional</small><input name="phone" type="tel" placeholder="555-0100" /></label>
              <label>Password<input name="password" type="password" minLength={8} required placeholder="At least 8 characters" /></label>

              {message && <div className={`form-status ${status}`} role="status">{message}</div>}
              <button type="submit" className="primary-button form-submit" disabled={status === 'loading'}>
                {status === 'loading' ? 'Creating account…' : 'Create account'}
                <span aria-hidden="true">→</span>
              </button>
            </form>
          </section>
          <aside className="register-aside">
            <div className="aside-quote">
              <strong>“Every pickup keeps good food in the community.”</strong>
              <span>— RescueRoute volunteer</span>
            </div>
          </aside>
        </main>
      )}
    </div>
  )
}

export default App
