import { useState, type FormEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { errorMessage } from '@/api/client'
import FormField from '@/components/shared/FormField'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useApp } from '@/context/app-context'
import { isValidEmail } from '@/lib/validation'

// Set VITE_DEMO_PASSWORD at build time to fill the demo password too.
const demoPassword = import.meta.env.VITE_DEMO_PASSWORD ?? ''
const demoAccounts = [
  { role: 'Admin', email: 'mia@taskflow.dev' },
  { role: 'User', email: 'ava@taskflow.dev' },
]

interface LoginPanelProps {
  mobile: boolean
  onSuccess: () => void
}

function LoginPanel({ mobile, onSuccess }: LoginPanelProps) {
  const { login } = useApp()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [loginError, setLoginError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const nextErrors: typeof errors = {}
    if (!isValidEmail(email)) nextErrors.email = 'Enter a valid email address.'
    if (!password) nextErrors.password = 'Enter your password.'

    setErrors(nextErrors)
    setLoginError('')
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      await login(email, password, false)
      onSuccess()
    } catch (error) {
      setLoginError(errorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className={`login-screen ${mobile ? 'login-screen-mobile' : ''}`}>
      <section className="login-form-panel" aria-label="Sign in">
        <Card className="login-card w-full max-w-md border-0 bg-transparent shadow-none">
          <CardHeader className="items-start gap-1 px-6 pt-7 text-left sm:px-8 sm:pt-9">
            <p className="login-workspace-label mb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-still-terracotta-dark">Your workspace</p>
            <CardTitle className="font-heading text-4xl leading-none tracking-tight sm:text-5xl">Sign in</CardTitle>
            <CardDescription className="mt-1">Pick up where your team left off.</CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit} noValidate>
            <CardContent className="grid gap-4 px-6 pb-6 sm:px-8 sm:pb-7">
              {loginError && (
                <Alert variant="destructive">
                  <AlertDescription>{loginError}</AlertDescription>
                </Alert>
              )}

              <FormField id="email" label="Email" error={errors.email}>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-invalid={Boolean(errors.email)}
                />
              </FormField>

              <FormField id="password" label="Password" error={errors.password}>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="pr-10"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-invalid={Boolean(errors.password)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="absolute top-1/2 right-1 -translate-y-1/2"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
              </FormField>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Sign in'}
              </Button>
            </CardContent>
          </form>

          <CardFooter className="flex flex-col items-stretch gap-3 px-6 pb-6 text-sm text-muted-foreground sm:px-8 sm:pb-8">
            <div className="grid grid-cols-2 gap-2" aria-label="Choose account type">
              {demoAccounts.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => {
                    setEmail(account.email)
                    setPassword(demoPassword)
                    setLoginError('')
                  }}
                  className="rounded-sm border border-border bg-background/50 p-3 text-left transition-colors hover:border-primary/60 hover:bg-secondary/50 focus-visible:outline-2 focus-visible:outline-primary"
                  aria-label={`Use ${account.role} account`}
                >
                  <span className="block text-sm font-medium text-foreground">{account.role}</span>
                  <span className="mt-1 block break-all text-xs">{account.email}</span>
                </button>
              ))}
            </div>
          </CardFooter>
        </Card>
      </section>
      <div className="login-photo-wrap">
        <img className="login-photo" src="/images/login-photo.jpg" alt="The Task Manager team mascot working at a laptop." />
        <div className="login-photo-caption">
          <span className="mb-2 block size-1.5 rounded-full bg-studio-blue" />
          <p className="font-heading text-xl leading-tight sm:text-2xl">A little more organized, every day.</p>
          <p className="mt-2 text-xs text-still-cream/80">Plan clearly. Keep good work moving.</p>
        </div>
      </div>
    </div>
  )
}

export default LoginPanel
