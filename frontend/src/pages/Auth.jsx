
import { useState } from 'react'
import {
  BookOpen,
  GraduationCap,
  Users,
  CalendarDays,
  ShieldCheck,
  ArrowRight,
  Sparkles
} from 'lucide-react'

import { useApp } from '../context/AppContext'
import api from '../services/api'

export default function Auth() {
  const { setUser, notify, fail } = useApp()

  const [isNew, setNew] = useState(false)
  const [loading, setLoading] = useState(false)

  const submit = async e => {
    e.preventDefault()

    const body = Object.fromEntries(new FormData(e.target))

    try {
      setLoading(true)

      const response = await api.post(
        isNew ? '/auth/register' : '/auth/login',
        body
      )

      if (isNew) {
        notify(response.data.message)
        setNew(false)
      } else {
        setUser(response.data)
      }
    } catch (error) {
      fail(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      {/* Animated background */}
      <div className="auth-orb auth-orb-one" />
      <div className="auth-orb auth-orb-two" />
      <div className="auth-orb auth-orb-three" />

      <div className="auth-container">

        {/* LEFT: Introduction */}
        <section className="auth-intro">

          <div className="auth-brand">
            <div className="auth-brand-icon">
              <GraduationCap size={27} />
            </div>

            <div>
              <h2>Smart Campus</h2>
              <p>University Management System</p>
            </div>
          </div>

          <div className="auth-intro-content">

            <div className="auth-label">
              <Sparkles size={15} />
              <span>SMARTER UNIVERSITY EXPERIENCE</span>
            </div>

            <h1>
              Your campus.
              <br />
              Your future.
              <br />
              <span>One platform.</span>
            </h1>

            <p className="auth-description">
              Experience a connected university environment.
              Manage academic activities, access information,
              and stay connected through one intelligent platform.
            </p>

            <div className="auth-features">

              <div className="auth-feature">
                <div className="feature-icon">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h3>Academic Management</h3>
                  <p>Courses, grades and attendance.</p>
                </div>
              </div>

              <div className="auth-feature">
                <div className="feature-icon">
                  <Users size={20} />
                </div>
                <div>
                  <h3>Connected Community</h3>
                  <p>Students, lecturers and administrators.</p>
                </div>
              </div>

              <div className="auth-feature">
                <div className="feature-icon">
                  <CalendarDays size={20} />
                </div>
                <div>
                  <h3>Organized Campus Life</h3>
                  <p>Requests, announcements and updates.</p>
                </div>
              </div>

            </div>
          </div>

          <div className="auth-footer">
            <ShieldCheck size={16} />
            <span>A connected platform for university life.</span>
          </div>
        </section>

        {/* RIGHT: Authentication */}
        <section className="auth-form-section">

          <div className="auth-form-card">

            <div className="auth-form-icon">
              <GraduationCap size={30} />
            </div>

            <p className="auth-form-eyebrow">
              {isNew ? 'JOIN OUR COMMUNITY' : 'WELCOME TO SMART CAMPUS'}
            </p>

            <h2>
              {isNew ? 'Create your account' : 'Welcome back'}
            </h2>

            <p className="auth-form-description">
              {isNew
                ? 'Create your applicant account to begin your admission journey.'
                : 'Sign in to access your university portal.'}
            </p>

            <form onSubmit={submit} className="auth-form">

              {isNew && (
                <label>
                  Full name
                  <input
                    name="name"
                    required
                    className="input"
                    placeholder="Enter your full name"
                  />
                </label>
              )}

              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  required
                  className="input"
                  placeholder="you@example.com"
                />
              </label>

              <label>
                Password
                <input
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  className="input"
                  placeholder="Enter your password"
                />
              </label>

              <button
                type="submit"
                disabled={loading}
                className="auth-submit"
              >
                {loading
                  ? 'Please wait...'
                  : isNew
                    ? 'Create applicant account'
                    : 'Sign in to your account'}

                {!loading && <ArrowRight size={19} />}
              </button>

            </form>

            <div className="auth-switch">
              {isNew
                ? 'Already have an account?'
                : 'New to our university?'}

              <button
                type="button"
                onClick={() => setNew(!isNew)}
              >
                {isNew ? 'Sign in' : 'Apply for admission'}
              </button>
            </div>

            <div className="auth-security">
              <ShieldCheck size={15} />
              Secure university account access
            </div>

          </div>

          <p className="auth-copyright">
            © 2026 Smart Campus. University Management System.
          </p>

        </section>
      </div>
    </main>
  )
}
