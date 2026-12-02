import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useApp } from '@/context/app-context'
import { isValidEmail } from '@/lib/validation'
import { roleLabels } from '@/lib/task-options'
import type { Role, User } from '@/types/user'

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
  const { users, addUser, updateUser } = useApp()
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [role, setRole] = useState<Role>(user?.role ?? 'user')
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const nextErrors: typeof errors = {}

    if (!name.trim()) nextErrors.name = 'Name is required.'
    if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address.'
    } else if (users.some((item) => item.id !== user?.id && item.email.toLowerCase() === email.trim().toLowerCase())) {
      nextErrors.email = 'Another user already has this email.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const values = { name: name.trim(), email: email.trim(), role }
    if (user) {
      updateUser(user.id, values)
    } else {
      addUser(values)
    }
    onDone()
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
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
        <Label>Role</Label>
        <Select value={role} onValueChange={(value) => setRole(value as Role)}>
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
        <Button type="submit">{user ? 'Save changes' : 'Add user'}</Button>
      </DialogFooter>
    </form>
  )
}

export default UserFormDialog
