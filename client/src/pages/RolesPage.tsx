import { Check, Minus, Shield, User as UserIcon } from 'lucide-react'
import UserAvatar from '@/components/shared/UserAvatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useApp } from '@/context/app-context'
import { permissions } from '@/lib/permissions'
import { roleLabels } from '@/lib/task-options'
import type { Role } from '@/types/user'

const roles: { role: Role; description: string; icon: typeof Shield }[] = [
  { role: 'admin', description: 'Full access, including users, roles and project deletion.', icon: Shield },
  { role: 'user', description: 'Work with projects and tasks. No access to administration.', icon: UserIcon },
]

function RolesPage() {
  const { users } = useApp()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-3xl tracking-tight md:text-4xl">Roles</h2>
        <p className="text-sm text-muted-foreground">
          Role permissions are fixed. Change a user's role from the Users page.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {roles.map(({ role, description, icon: Icon }) => {
          const members = users.filter((user) => user.role === role)
          return (
            <Card key={role} className="border-border/70 shadow-[0_2px_8px_rgb(16_20_10/4%)]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Icon className="size-4" /> {roleLabels[role]}
                  <Badge variant="secondary">{members.length}</Badge>
                </CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
              <CardContent>
                {members.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No users have this role.</p>
                ) : (
                  <ul className="grid gap-2">
                    {members.map((user) => (
                      <li key={user.id}>
                        <UserAvatar user={user} showName />
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card className="border-border/70 shadow-[0_2px_8px_rgb(16_20_10/4%)]">
        <CardHeader>
          <CardTitle>Permission overview</CardTitle>
          <CardDescription>What each role is allowed to do.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-3 md:hidden">
            {permissions.map((permission) => (
              <li key={permission.name} className="rounded-md border border-still-ink/10 bg-still-paper p-3">
                <p className="text-sm font-medium">{permission.name}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{permission.description}</p>
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-still-ink/10 pt-3">
                  {roles.map(({ role }) => (
                    <div key={role} className="flex items-center gap-2 text-xs">
                      {permission.roles.includes(role) ? <Check className="size-4 text-still-moss" aria-label="Allowed" /> : <Minus className="size-4 text-muted-foreground" aria-label="Not allowed" />}
                      <span>{roleLabels[role]}</span>
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Permission</TableHead>
                {roles.map(({ role }) => (
                  <TableHead key={role} className="w-24 text-center">
                    {roleLabels[role]}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {permissions.map((permission) => (
                <TableRow key={permission.name}>
                  <TableCell>
                    <p className="font-medium">{permission.name}</p>
                    <p className="text-sm whitespace-normal text-muted-foreground">{permission.description}</p>
                  </TableCell>
                  {roles.map(({ role }) => (
                    <TableCell key={role}>
                      {permission.roles.includes(role) ? (
                        <Check className="mx-auto size-4" aria-label="Allowed" />
                      ) : (
                        <Minus className="mx-auto size-4 text-muted-foreground" aria-label="Not allowed" />
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default RolesPage
