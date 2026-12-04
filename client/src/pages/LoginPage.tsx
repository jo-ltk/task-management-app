import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ListTodo, Eye, EyeOff } from 'lucide-react'
import ForgotPasswordDialog from '@/components/auth/ForgotPasswordDialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useApp } from '@/context/app-context'
import { errorMessage } from '@/api/client'
import { isValidEmail } from '@/lib/validation'

export function LoginPanel({ onSuccess }: { onSuccess?: () => void }) {
  const { currentUser, isCheckingSession, login } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [loginError, setLoginError] = useState('')
  const [forgotOpen, setForgotOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const demoAccounts = [
    { role: 'Admin', name: 'Mia Torres', email: 'mia@taskflow.dev' },
    { role: 'User', name: 'Ava Chen', email: 'ava@taskflow.dev' },
  ]
  // Demo accounts are intentionally public, so use a safe local demo credential
  // unless the workspace has configured the seed password explicitly.
  const demoPassword = import.meta.env.VITE_DEMO_PASSWORD || 'Demo@1234'

  if (isCheckingSession) return null

  if (currentUser) {
    return <Navigate to={redirectTo} replace />
  }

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
      await login(email, password, remember)
      if (onSuccess) onSuccess()
      else navigate(redirectTo, { replace: true })
    } catch (error) {
      setLoginError(errorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Card className="w-full max-w-md border-border/70 bg-[#FFF9EA] shadow-[0_18px_60px_rgb(16_20_10/10%)]">
        <CardHeader className="items-center gap-1 px-8 pt-9 text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-sm bg-[#10140A] text-[#FBEFCD]">
            <ListTodo className="size-5" />
          </div>
          <CardTitle className="font-heading text-3xl">Sign in to Task Manager</CardTitle>
          <CardDescription>Manage projects, assign tasks and track your team’s progress.</CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="grid gap-4 px-8 pb-7">
            {loginError && (
              <Alert variant="destructive">
                <AlertDescription>{loginError}</AlertDescription>
              </Alert>
            )}

            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Button type="button" variant="link" size="xs" className="h-auto p-0" onClick={() => setForgotOpen(true)}>
                  Forgot password?
                </Button>
              </div>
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
                  onClick={() => setShowPassword((current) => !current)}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </Button>
              </div>
              {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
            </div>

            <div className="flex items-center gap-2">
              <Checkbox id="remember" checked={remember} onCheckedChange={(checked) => setRemember(checked === true)} />
              <Label htmlFor="remember">Remember me</Label>
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </CardContent>
        </form>

        <CardFooter className="flex flex-col items-stretch gap-4 px-8 pb-8 text-sm text-muted-foreground">
          <p>Accounts are created by an admin. Ask your admin if you cannot sign in.</p>
          <div className="grid grid-cols-2 gap-2" aria-label="Demo accounts">
            {demoAccounts.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => {
                  setEmail(account.email)
                  setPassword(demoPassword)
                  setLoginError('')
                }}
                className="rounded-sm border border-dashed border-border bg-background/50 p-3 text-left transition-colors hover:border-primary/60 hover:bg-secondary/50 focus-visible:outline-2 focus-visible:outline-primary"
                aria-label={`Use ${account.role} demo account, ${account.name}`}
              >
                <span className="block text-xs font-semibold text-foreground">{account.role}</span>
                <span className="mt-0.5 block text-sm text-foreground">{account.name}</span>
                <span className="mt-1 block break-all text-xs">{account.email}</span>
              </button>
            ))}
          </div>
          <p className="text-xs">Demo workspace with sample data, saved in this browser.</p>
          <p className="text-xs">Demo accounts are available when demo data is enabled on the server.</p>
        </CardFooter>
      </Card>

      <ForgotPasswordDialog open={forgotOpen} onOpenChange={setForgotOpen} />
    </>
  )
}

function LoginPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-[#FBEFCD] p-4">
      <LoginPanel />
    </main>
  )
}

export default LoginPage
