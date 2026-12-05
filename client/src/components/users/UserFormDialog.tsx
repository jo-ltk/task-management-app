import { useState, type FormEvent } from 'react'
import { errorMessage } from '@/api/client'
import { FormButtons, FormDialog } from '@/components/shared/FormDialog'
import FormField, { FormError } from '@/components/shared/FormField'
import OptionSelect from '@/components/shared/OptionSelect'
import { Input } from '@/components/ui/input'
import { useApp } from '@/context/app-context'
import { roleOptions } from '@/lib/task-options'
import { isValidEmail } from '@/lib/validation'
import type { Role, User } from '@/types/user'

const MIN_PASSWORD_LENGTH = 8
const MAX_PASSWORD_LENGTH = 72

interface UserFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user?: User // set when editing
}

function UserFormDialog({ open, onOpenChange, user }: UserFormDialogProps) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={user ? 'Edit user' : 'Add user'}
      description={user ? 'Update the account details.' : 'Create a new account.'}
    >
      <UserForm user={user} onDone={() => onOpenChange(false)} />
    </FormDialog>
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

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const nextErrors: typeof errors = {}

    if (!name.trim()) nextErrors.name = 'Name is required.'
    if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address.'
    } else if (users.some((item) => item.id !== user?.id && item.email.toLowerCase() === email.trim().toLowerCase())) {
      nextErrors.email = 'Another user already has this email.'
    }
    // When editing, an empty password keeps the current one.
    if ((!user || password) && (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH)) {
      nextErrors.password = `Password must be ${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH} characters.`
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const values = { name: name.trim(), email: email.trim(), role, password }
    setSaving(true)
    setSaveError('')
    try {
      if (user) await updateUser(user.id, values)
      else await addUser(values)
      onDone()
    } catch (error) {
      setSaveError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <FormError message={saveError} />
      <FormField id="user-name" label="Full name" error={errors.name}>
        <Input id="user-name" value={name} onChange={(event) => setName(event.target.value)} aria-invalid={Boolean(errors.name)} />
      </FormField>

      <FormField id="user-email" label="Email" error={errors.email}>
        <Input id="user-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={Boolean(errors.email)} />
      </FormField>

      <FormField
        id="user-password"
        label={user ? 'New password' : 'Password'}
        error={errors.password}
        hint={user && password ? 'The user will be signed out and must use the new password.' : ''}
      >
        <Input
          id="user-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder={user ? 'Leave empty to keep the current password' : undefined}
          aria-invalid={Boolean(errors.password)}
        />
      </FormField>

      <FormField label="Role">
        <OptionSelect value={role} onChange={(value) => setRole(value as Role)} options={roleOptions} className="w-full" disabled={user?.id === currentUser?.id} />
      </FormField>

      <FormButtons onCancel={onDone} saving={saving} submitLabel={user ? 'Save changes' : 'Add user'} />
    </form>
  )
}

export default UserFormDialog
