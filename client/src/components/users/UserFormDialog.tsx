import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { errorMessage } from '@/api/client'
import { useApp } from '@/context/app-context'
import { isValidEmail } from '@/lib/validation'
import { roleLabels } from '@/lib/task-options'
import type { Role, User } from '@/types/user'

const MIN_PASSWORD_LENGTH = 8
const MAX_PASSWORD_LENGTH = 72

interface UserFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user?: User // when set, the dialog edits this user
}

function UserFormDialog({ open, onOpenChange, user }: UserFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{user ? 'Edit user' : 'Add user'}</DialogTitle>
          <DialogDescription>{user ? 'Update the account details.' : 'Create a new account.'}</DialogDescription>
        </DialogHeader>
        <UserForm user={user} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function UserForm({ user, onDone }: { user?: User; onDone: () => void }) {
  const { currentUser, users, addUser, updateUser } = useApp()
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>(user?.role ?? 'user')
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({})
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)
  const isSelf = user?.id === currentUser?.id

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const nextErrors: typeof errors = {}

    if (!name.trim()) nextErrors.name = 'Name is required.'
    if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address.'
    } else if (users.some((item) => item.id !== user?.id && item.email.toLowerCase() === email.trim().toLowerCase())) {
      nextErrors.email = 'Another user already has this email.'
    }
    // A new user needs a password. When editing, an empty field keeps the current one.
    if ((!user || password) && (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH)) {
      nextErrors.password = `Password must be ${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH} characters.`
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const values = { name: name.trim(), email: email.trim(), role, password }
    setSaving(true)
    setSaveError('')
    try {
      if (user) {
        await updateUser(user.id, values)
      } else {
        await addUser(values)
      }
      onDone()
    } catch (submitError) {
      setSaveError(errorMessage(submitError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      {saveError && <p className="rounded-md bg-destructive/10 p-2 text-sm text-destructive">{saveError}</p>}
      <div className="grid gap-2">
        <Label htmlFor="user-name">Full name</Label>
        <Input id="user-name" value={name} onChange={(event) => setName(event.target.value)} aria-invalid={Boolean(errors.name)} />
        {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="user-email">Email</Label>
        <Input
          id="user-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(errors.email)}
        />
        {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="user-password">{user ? 'New password' : 'Password'}</Label>
        <Input
          id="user-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder={user ? 'Leave empty to keep the current password' : undefined}
          aria-invalid={Boolean(errors.password)}
        />
        {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
        {user && password && (
          <p className="text-xs text-muted-foreground">The user will be signed out and must use the new password.</p>
        )}
      </div>

      <div className="grid gap-2">
        <Label>Role</Label>
        <Select value={role} onValueChange={(value) => setRole(value as Role)} disabled={isSelf}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(roleLabels) as Role[]).map((item) => (
              <SelectItem key={item} value={item}>
                {roleLabels[item]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : user ? 'Save changes' : 'Add user'}
        </Button>
      </DialogFooter>
    </form>
  )
}

export default UserFormDialog
