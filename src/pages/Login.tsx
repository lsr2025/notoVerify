import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldCheck, Eye, EyeOff } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import type { Role } from '@/types'
import { ROLE_LABELS } from '@/types'

const DEMO_CREDENTIALS = [
  { role: 'data_capture', email: 'thabo@npcdev.co.za' },
  { role: 'analyst',      email: 'priya@npcdev.co.za' },
  { role: 'manager',      email: 'sipho@npcdev.co.za' },
  { role: 'admin',        email: 'lerato@npcdev.co.za' },
] as const

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [email, setEmail]     = useState('thabo@npcdev.co.za')
  const [password, setPassword] = useState('demo1234')
  const [role, setRole]       = useState<Role>('data_capture')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password, role)
      navigate('/dashboard')
    } catch {
      setError('Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const pickDemo = (cred: typeof DEMO_CREDENTIALS[number]) => {
    setRole(cred.role as Role)
    setEmail(cred.email)
    setPassword('demo1234')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-bee-green mb-4">
            <ShieldCheck className="h-9 w-9 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">NotoVerify</h1>
          <p className="text-white/50 text-sm mt-1">B-BBEE Compliance Data Platform</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-1">Sign in</h2>
          <p className="text-sm text-slate-500 mb-6">NPC Enterprise Development</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@npcdev.co.za"
              required
            />
            <div className="space-y-1">
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="input-base pr-10"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Select
              label="Sign in as"
              value={role}
              onChange={e => setRole(e.target.value as Role)}
              options={Object.entries(ROLE_LABELS).map(([v, l]) => ({ value: v, label: l }))}
            />

            {error && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" loading={loading}>
              Sign in
            </Button>
          </form>

          {/* Demo accounts */}
          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3">Demo accounts</p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_CREDENTIALS.map(cred => (
                <button
                  key={cred.role}
                  type="button"
                  onClick={() => pickDemo(cred)}
                  className="text-left px-3 py-2 bg-slate-50 hover:bg-slate-100 rounded-lg transition border border-slate-200"
                >
                  <p className="text-xs font-semibold text-slate-700">{ROLE_LABELS[cred.role as Role]}</p>
                  <p className="text-xs text-slate-400 truncate">{cred.email}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-white/30 text-xs mt-6">
          NPC Enterprise & Supplier Development Programme · v1.0.0-beta
        </p>
      </div>
    </div>
  )
}
