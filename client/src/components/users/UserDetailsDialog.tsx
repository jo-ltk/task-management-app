import { RoleBadge } from '@/components/shared/badges'
import DetailItem from '@/components/shared/DetailItem'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useApp } from '@/context/app-context'
import { formatDate, getInitials } from '@/lib/format'
import type { User } from '@/types/user'

interface UserDetailsDialogProps {
  user: User | null
  onClose: () => void
}

function UserDetailsDialog({ user, onClose }: UserDetailsDialogProps) {
  const { projects, tasks } = useApp()
  const userProjects = projects.filter((project) => user && project.memberIds.includes(user.id))
  const assignedTasks = tasks.filter((task) => task.assigneeId === user?.id)

  return (
    <Dialog open={user !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {user && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-3">
                <Avatar className="size-12">
                  <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                </Avatar>
                <div>
                  <DialogTitle>{user.name}</DialogTitle>
                  <DialogDescription>{user.email}</DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <dl className="grid grid-cols-2 gap-4 text-sm">
              <DetailItem label="Role">
                <RoleBadge role={user.role} />
              </DetailItem>
              <DetailItem label="Status">
                <Badge variant={user.isActive ? 'outline' : 'destructive'}>{user.isActive ? 'Active' : 'Inactive'}</Badge>
              </DetailItem>
              <DetailItem label="Joined">{formatDate(user.createdAt)}</DetailItem>
              <DetailItem label="Assigned tasks">{assignedTasks.length}</DetailItem>
            </dl>

            <div className="grid gap-2">
              <p className="text-sm text-muted-foreground">Projects</p>
              {userProjects.length === 0 ? (
                <p className="text-sm">Not a member of any project.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {userProjects.map((project) => (
                    <Badge key={project.id} variant="secondary">
                      {project.name}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default UserDetailsDialog
