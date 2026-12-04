import { useState, type FormEvent } from 'react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { errorMessage } from '@/api/client'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useApp } from '@/context/app-context'
import { formatDate, getInitials } from '@/lib/format'
import { roleLabels } from '@/lib/task-options'
import { isValidEmail } from '@/lib/validation'
import type { User } from '@/types/user'

function ProfilePage() {
  const { currentUser } = useApp()
  if (!currentUser) return null
  // The key resets the form if the signed-in user changes.
  return <ProfileContent key={currentUser.id} user={currentUser} />
}

function ProfileContent({ user }: { user: User }) {
  const { users, updateProfile } = useApp()
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const nextErrors: typeof errors = {}

    if (!name.trim()) nextErrors.name = 'Name is required.'
    if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address.'
    } else if (users.some((item) => item.id !== user.id && item.email.toLowerCase() === email.trim().toLowerCase())) {
      nextErrors.email = 'Another user already has this email.'
    }

    setErrors(nextErrors)
    setSaved(false)
    setSaveError('')
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      await updateProfile({ name: name.trim(), email: email.trim() })
      setSaved(true)
    } catch (error) {
      setSaveError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="font-heading text-3xl tracking-tight md:text-4xl">Profile</h2>
        <p className="text-sm text-muted-foreground">Your account details.</p>
      </div>

      <Card className="border-border/70 shadow-[0_2px_8px_rgb(16_20_10/4%)]">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="size-14">
              <AvatarFallback className="text-lg">{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>{user.name}</CardTitle>
              <CardDescription>
                <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>{roleLabels[user.role]}</Badge>{' '}
                Member since {formatDate(user.createdAt)}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            {saveError && (
              <Alert variant="destructive">
                <AlertDescription>{saveError}</AlertDescription>
              </Alert>
            )}
            <div className="grid gap-2">
              <Label htmlFor="profile-name">Full name</Label>
              <Input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} aria-invalid={Boolean(errors.name)} />
              {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="profile-email">Email</Label>
              <Input id="profile-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={Boolean(errors.email)} />
              {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>
            <div className="flex items-center gap-3">
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save changes'}
              </Button>
              {saved && <span className="text-sm text-muted-foreground">Profile updated.</span>}
            </div>
          </form>
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">
        Your role and password are managed by an admin.
      </p>
    </div>
  )
}

export default ProfilePage
