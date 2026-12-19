import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  User, Mail, Lock, Eye, EyeOff,
  Check, X, Loader2, MailCheck
} from 'lucide-react'
import AuthLayout from '../components/AuthLayout'
import { registerUser } from '../lib/api'

const RULES = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'Upper and lowercase letters', test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { label: 'At least one number', test: (p) => /\d/.test(p) },
  { label: 'A symbol (makes it stronger)', test: (p) => /[^A-Za-z0-9]/.test(p) },
]

const LEVELS = [
  { text: 'Too weak', color: 'bg-danger' },
  { text: 'Weak', color: 'bg-danger' },
  { text: 'Fair', color: 'bg-warn' },
  { text: 'Good', color: 'bg-mint' },
  { text: 'Strong', color: 'bg-mint' },
]

function Field({ icon: Icon, label, error, right, ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-ink/70">{label}</span>
      <div
        className={`flex items-center gap-3 rounded-xl border bg-bg/60 px-4 py-3 transition focus-within:border-brand focus-within:shadow-[0_0_0_3px_rgba(124,92,255,0.25)] ${
          error ? 'border-danger' : 'border-white/10'
        }`}
      >
        <Icon size={18} className="text-ink/50" />
        <input className="w-full bg-transparent outline-none placeholder:text-ink/30" {...props} />
        {right}
      </div>
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </label>
  )
}

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
    terms: false,
  })

  const [errors, setErrors] = useState({})
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')
  const [done, setDone] = useState(false)

  // --- NEW: Auto-redirect to login after 7 seconds ---
  useEffect(() => {
    if (done) {
      const timer = setTimeout(() => {
        navigate('/login');
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [done, navigate]);
  // ---------------------------------------------------

  const set = (k) => (e) =>
    setForm({
      ...form,
      [k]: e.target.type === 'checkbox'
        ? e.target.checked
        : e.target.value,
    })

  const score = RULES.filter((r) => r.test(form.password)).length
  const level = form.password ? LEVELS[score] : null

  function validate() {
    const e = {}

    if (form.name.trim().length < 2)
      e.name = 'Please enter your full name'

    if (!/^\S+@\S+\.\S+$/.test(form.email))
      e.email = 'Enter a valid email address'

    if (!RULES.slice(0, 3).every((r) => r.test(form.password)))
      e.password = 'Password does not meet the rules below'

    if (form.confirm !== form.password)
      e.confirm = 'Passwords do not match'

    if (!form.terms)
      e.terms = 'Please accept to continue'

    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function onSubmit(ev) {
    ev.preventDefault()
    setServerError('')

    if (!validate()) return

    setLoading(true)

    try {
      await registerUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      })

      setDone(true)
    } catch (err) {
      setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <AnimatePresence mode="wait">
        {!done ? (
          <motion.form
            key="form"
            onSubmit={onSubmit}
            noValidate
            className="rounded-3xl border border-white/10 bg-card/70 p-8 shadow-[0_0_60px_rgba(124,92,255,0.15)] backdrop-blur-xl"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="font-display text-3xl font-bold">
              Create your vault
            </h1>

            <p className="mt-1 text-sm text-ink/60">
              Start protecting what matters. It takes a minute.
            </p>

            <div className="mt-6 space-y-4">
              <Field
                icon={User}
                label="Full name"
                placeholder="Ayesha Khan"
                value={form.name}
                onChange={set('name')}
                error={errors.name}
                autoComplete="name"
              />

              <Field
                icon={Mail}
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={set('email')}
                error={errors.email}
                autoComplete="email"
              />

              <Field
                icon={Lock}
                label="Password"
                type={showPw ? 'text' : 'password'}
                placeholder="Create a strong password"
                value={form.password}
                onChange={set('password')}
                error={errors.password}
                autoComplete="new-password"
                right={
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="text-ink/50 hover:text-ink"
                    aria-label="Show or hide password"
                  >
                    {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
              />

              {form.password && (
                <div>
                  <div className="flex gap-1.5">
                    {[0, 1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={`h-1.5 flex-1 rounded-full transition-all ${
                          i < score ? level.color : 'bg-white/10'
                        }`}
                      />
                    ))}
                  </div>

                  <p className="mt-1 text-xs text-ink/60">
                    {level.text}
                  </p>

                  <ul className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
                    {RULES.map((r) => {
                      const ok = r.test(form.password)

                      return (
                        <li
                          key={r.label}
                          className={`flex items-center gap-1.5 text-xs ${
                            ok ? 'text-mint' : 'text-ink/40'
                          }`}
                        >
                          {ok ? <Check size={13} /> : <X size={13} />}
                          {r.label}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}

              <Field
                icon={Lock}
                label="Confirm password"
                type={showPw ? 'text' : 'password'}
                placeholder="Repeat your password"
                value={form.confirm}
                onChange={set('confirm')}
                error={errors.confirm}
                autoComplete="new-password"
              />

              <label className="flex cursor-pointer items-start gap-3 text-sm text-ink/70">
                <input
                  type="checkbox"
                  checked={form.terms}
                  onChange={set('terms')}
                  className="mt-1 h-4 w-4 accent-[#7C5CFF]"
                />

                <span>
                  I understand this is an academic prototype and I agree to the terms and privacy policy.

                  {errors.terms && (
                    <span className="mt-1 block text-xs text-danger">
                      {errors.terms}
                    </span>
                  )}
                </span>
              </label>
            </div>

            {serverError && (
              <div className="mt-4 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
                {serverError}
              </div>
            )}

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3.5 font-semibold shadow-[0_0_30px_rgba(124,92,255,0.5)] disabled:opacity-70"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : null}
              {loading ? 'Creating your vault...' : 'Create account'}
            </motion.button>

            <p className="mt-5 text-center text-sm text-ink/60">
              Already have an account?{' '}
              <Link to="/login" className="text-mint hover:underline">
                Log in
              </Link>
            </p>
          </motion.form>
        ) : (
          <motion.div
            key="done"
            className="rounded-3xl border border-white/10 bg-card/70 p-10 text-center shadow-[0_0_60px_rgba(45,226,176,0.15)] backdrop-blur-xl"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-mint/15 text-mint shadow-[0_0_40px_rgba(45,226,176,0.4)]"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
            >
              <MailCheck size={38} />
            </motion.div>

            <h2 className="mt-6 font-display text-3xl font-bold">
              Check your inbox
            </h2>

            <p className="mt-2 text-ink/70">
              We sent a verification link to{' '}
              <span className="text-ink">{form.email}</span>.
              Open it to activate your account.
            </p>
            <p className="mt-2 text-xs text-mint">
              (Redirecting to login in a few seconds...)
            </p>

            <button
              onClick={() =>
                registerUser({
                  name: form.name,
                  email: form.email,
                  password: form.password,
                })
              }
              className="mt-6 text-sm text-brand hover:underline"
            >
              Resend email
            </button>

            <button
              onClick={() => navigate('/login')}
              className="mt-4 block w-full rounded-xl border border-white/15 py-3 font-semibold hover:bg-white/5 transition"
            >
              Go to login
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthLayout>
  )
}

