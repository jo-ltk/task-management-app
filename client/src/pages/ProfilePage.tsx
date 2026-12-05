import { useState, type FormEvent } from 'react'
import { errorMessage } from '@/api/client'
import { RoleBadge } from '@/components/shared/badges'
import FormField from '@/components/shared/FormField'
import PageHeader from '@/components/shared/PageHeader'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useApp } from '@/context/app-context'
import { formatDate, getInitials } from '@/lib/format'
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
      <PageHeader title="Profile" description="Your account details." />

      <Card className="border-border/70 shadow-[0_2px_8px_rgb(16_20_10/4%)]">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="size-14">
              <AvatarFallback className="text-lg">{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>{user.name}</CardTitle>
              <CardDescription>
                <RoleBadge role={user.role} /> Member since {formatDate(user.createdAt)}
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
            <FormField id="profile-name" label="Full name" error={errors.name}>
              <Input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} aria-invalid={Boolean(errors.name)} />
            </FormField>
            <FormField id="profile-email" label="Email" error={errors.email}>
              <Input id="profile-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={Boolean(errors.email)} />
            </FormField>
            <div className="flex items-center gap-3">
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save changes'}
              </Button>
              {saved && <span className="text-sm text-muted-foreground">Profile updated.</span>}
            </div>
          </form>
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">Your role and password are managed by an admin.</p>
    </div>
  )
}

export default ProfilePage
