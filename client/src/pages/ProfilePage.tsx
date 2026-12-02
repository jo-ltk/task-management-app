import { useState, type FormEvent } from 'react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useApp } from '@/context/app-context'
import { formatDate, getInitials } from '@/lib/format'
import { roleLabels } from '@/lib/task-options'
import { isValidEmail } from '@/lib/validation'
import type { Role, User } from '@/types/user'

function ProfilePage() {
  const { currentUser } = useApp()
  if (!currentUser) return null
  // The key resets the form if the signed-in user changes.
  return <ProfileContent key={currentUser.id} user={currentUser} />
}

function ProfileContent({ user }: { user: User }) {
  const { users, updateUser, switchRole } = useApp()
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})
  const [saved, setSaved] = useState(false)

  const handleSubmit = (event: FormEvent) => {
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
    if (Object.keys(nextErrors).length > 0) return

    updateUser(user.id, { name: name.trim(), email: email.trim(), role: user.role })
    setSaved(true)
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Profile</h2>
        <p className="text-sm text-muted-foreground">Your account details.</p>
      </div>

      <Card>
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
              <Button type="submit">Save changes</Button>
              {saved && <span className="text-sm text-muted-foreground">Profile updated.</span>}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Test role</CardTitle>
          <CardDescription>
            Prototype only: switch your own role to check which navigation items and actions each role sees.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={user.role} onValueChange={(value) => switchRole(value as Role)}>
            <SelectTrigger className="w-full sm:w-48" aria-label="Switch role">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(roleLabels) as Role[]).map((role) => (
                <SelectItem key={role} value={role}>
                  {roleLabels[role]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
    </div>
  )
}

export default ProfilePage
