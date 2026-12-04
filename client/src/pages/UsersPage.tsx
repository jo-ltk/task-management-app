import { useState } from 'react'
import { Eye, MoreHorizontal, Pencil, Plus, Search, UserSearch } from 'lucide-react'
import EmptyState from '@/components/shared/EmptyState'
import UserAvatar from '@/components/shared/UserAvatar'
import UserDetailsDialog from '@/components/users/UserDetailsDialog'
import UserFormDialog from '@/components/users/UserFormDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useApp } from '@/context/app-context'
import { formatDate } from '@/lib/format'
import { roleLabels } from '@/lib/task-options'
import type { Role, User } from '@/types/user'

function UsersPage() {
  const { currentUser, users, changeUserRole, toggleUserActive, isLoading } = useApp()

  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | undefined>()
  const [detailsUser, setDetailsUser] = useState<User | null>(null)

  const visibleUsers = users.filter((user) =>
    `${user.name} ${user.email}`.toLowerCase().includes(query.trim().toLowerCase()),
  )

  const openCreate = () => {
    setEditingUser(undefined)
    setFormOpen(true)
  }

  const openEdit = (user: User) => {
    setEditingUser(user)
    setFormOpen(true)
  }

  const changeRole = (user: User, role: Role) => {
    if (role !== user.role) void changeUserRole(user.id, role)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-heading text-3xl tracking-tight md:text-4xl">Users</h2>
          <p className="text-sm text-muted-foreground">Manage accounts, roles and access.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus /> Add user
        </Button>
      </div>

      <div className="relative w-full sm:w-72">
        <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by name or email..."
          className="pl-8"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : visibleUsers.length === 0 ? (
        <EmptyState
          icon={UserSearch}
          title="No users found"
          description="No user matches your search."
          action={
            <Button variant="outline" onClick={() => setQuery('')}>
              Clear search
            </Button>
          }
        />
      ) : (
        <>
        <ul className="grid gap-3 md:hidden">
          {visibleUsers.map((user) => {
            const isSelf = user.id === currentUser?.id
            return (
              <li key={user.id}>
                <article className="min-w-0 rounded-lg border border-still-ink/10 bg-still-paper p-3 shadow-[0_2px_8px_rgb(16_20_10/4%)]">
                  <div className="flex min-w-0 items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <UserAvatar user={user} />
                      <div className="min-w-0">
                        <p className="break-words text-sm font-medium">{user.name} {isSelf && <Badge variant="outline">You</Badge>}</p>
                        <p className="break-all text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${user.name}`}><MoreHorizontal /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={() => setDetailsUser(user)}><Eye /> View details</DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => openEdit(user)}><Pencil /> Edit</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-still-ink/10 pt-3">
                    <div className="min-w-0">
                      <p className="mb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Role</p>
                      <Select value={user.role} onValueChange={(value) => changeRole(user, value as Role)} disabled={isSelf}>
                        <SelectTrigger size="sm" className="w-full" aria-label={`Role of ${user.name}`}><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {(Object.keys(roleLabels) as Role[]).map((role) => <SelectItem key={role} value={role}>{roleLabels[role]}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="min-w-0">
                      <p className="mb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Account</p>
                      <div className="flex h-8 items-center gap-2">
                        <Switch checked={user.isActive} disabled={isSelf} onCheckedChange={() => toggleUserActive(user.id)} aria-label={`${user.isActive ? 'Deactivate' : 'Activate'} ${user.name}`} />
                        <span className="text-xs text-muted-foreground">{user.isActive ? 'Active' : 'Inactive'}</span>
                      </div>
                    </div>
                    <p className="col-span-2 text-xs text-muted-foreground">Joined {formatDate(user.createdAt)}</p>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>

        <div className="hidden overflow-x-auto rounded-sm border border-border/70 bg-card shadow-[0_2px_8px_rgb(16_20_10/4%)] md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleUsers.map((user) => {
                const isSelf = user.id === currentUser?.id
                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <UserAvatar user={user} />
                        <div>
                          <p className="font-medium">
                            {user.name} {isSelf && <Badge variant="outline">You</Badge>}
                          </p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={user.role}
                        onValueChange={(value) => changeRole(user, value as Role)}
                        disabled={isSelf}
                      >
                        <SelectTrigger size="sm" className="w-28" aria-label={`Role of ${user.name}`}>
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
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={user.isActive}
                          disabled={isSelf}
                          onCheckedChange={() => toggleUserActive(user.id)}
                          aria-label={`${user.isActive ? 'Deactivate' : 'Activate'} ${user.name}`}
                        />
                        <span className="text-sm text-muted-foreground">{user.isActive ? 'Active' : 'Inactive'}</span>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(user.createdAt)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${user.name}`}>
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onSelect={() => setDetailsUser(user)}>
                            <Eye /> View details
                          </DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => openEdit(user)}>
                            <Pencil /> Edit
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
        </>
      )}

      <UserFormDialog open={formOpen} onOpenChange={setFormOpen} user={editingUser} />
      <UserDetailsDialog user={detailsUser} onClose={() => setDetailsUser(null)} />
    </div>
  )
}

export default UsersPage
