'use client'

import { useState, useTransition } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
    User,
    Store,
    Bike,
    MoreVertical,
    Plus,
    Pencil,
    Trash2,
    X,
    Loader2,
} from 'lucide-react'
import {
    createUserAction,
    updateUserAction,
    deleteUserAction,
} from '@/features/admin/admin.actions'
import { useRouter } from 'next/navigation'

interface AdminUser {
    id: string
    name: string | null
    email: string
    phone: string | null
    createdAt: Date
    restaurant: { name: string } | null
    _count: {
        orders: number
        deliveries: number
    }
}

type UserRole = 'CLIENT' | 'RESTAURANT' | 'RIDER' | 'ADMIN'

// ─── User Form Dialog ─────────────────────────────────────────
interface UserFormDialogProps {
    open: boolean
    onClose: () => void
    mode: 'create' | 'edit'
    user?: AdminUser | null
    defaultRole?: UserRole
}

function UserFormDialog({ open, onClose, mode, user, defaultRole }: UserFormDialogProps): React.ReactElement | null {
    const router = useRouter()
    const [isPending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)

    if (!open) return null

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        const name = formData.get('name') as string
        const email = formData.get('email') as string
        const password = formData.get('password') as string
        const role = formData.get('role') as UserRole
        const phone = formData.get('phone') as string

        setError(null)
        startTransition(async () => {
            let result: { success: boolean; error?: string }

            if (mode === 'create') {
                result = await createUserAction({ name, email, password, role, phone })
            } else {
                result = await updateUserAction(user!.id, {
                    name,
                    email,
                    role,
                    phone,
                    ...(password.length >= 6 ? { password } : {}),
                })
            }

            if (result.success) {
                router.refresh()
                onClose()
            } else {
                setError(result.error || 'Error desconocido')
            }
        })
    }

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div
                className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-md"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-6 border-b">
                    <h3 className="text-lg font-semibold">
                        {mode === 'create' ? 'Añadir Usuario' : 'Editar Usuario'}
                    </h3>
                    <Button variant="ghost" size="icon" onClick={onClose}>
                        <X className="h-4 w-4" />
                    </Button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="text-sm font-medium block mb-1">Nombre *</label>
                        <input
                            name="name"
                            required
                            defaultValue={user?.name || ''}
                            className="w-full px-3 py-2 border rounded-lg bg-transparent focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                            placeholder="Nombre completo"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium block mb-1">Email *</label>
                        <input
                            name="email"
                            type="email"
                            required
                            defaultValue={user?.email || ''}
                            className="w-full px-3 py-2 border rounded-lg bg-transparent focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                            placeholder="email@ejemplo.com"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium block mb-1">
                            {mode === 'create' ? 'Contraseña *' : 'Nueva Contraseña (opcional)'}
                        </label>
                        <input
                            name="password"
                            type="password"
                            {...(mode === 'create' ? { required: true, minLength: 6 } : {})}
                            className="w-full px-3 py-2 border rounded-lg bg-transparent focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                            placeholder={mode === 'create' ? 'Mínimo 6 caracteres' : 'Dejar vacío para no cambiar'}
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium block mb-1">Rol *</label>
                        <select
                            name="role"
                            required
                            defaultValue={mode === 'edit' ? undefined : (defaultRole || 'CLIENT')}
                            className="w-full px-3 py-2 border rounded-lg bg-transparent focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                        >
                            <option value="CLIENT">Cliente</option>
                            <option value="RESTAURANT">Comercio</option>
                            <option value="RIDER">Rider</option>
                            <option value="ADMIN">Admin</option>
                        </select>
                    </div>

                    <div>
                        <label className="text-sm font-medium block mb-1">Teléfono</label>
                        <input
                            name="phone"
                            type="tel"
                            defaultValue={user?.phone || ''}
                            className="w-full px-3 py-2 border rounded-lg bg-transparent focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                            placeholder="Opcional"
                        />
                    </div>

                    {error && (
                        <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg">
                            {error}
                        </div>
                    )}

                    <div className="flex gap-3 pt-2">
                        <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
                            Cancelar
                        </Button>
                        <Button type="submit" className="flex-1" disabled={isPending}>
                            {isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Guardando...
                                </>
                            ) : mode === 'create' ? 'Crear Usuario' : 'Guardar Cambios'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}

// ─── Delete Confirmation Dialog ───────────────────────────────
interface DeleteDialogProps {
    open: boolean
    onClose: () => void
    user: AdminUser
}

function DeleteConfirmDialog({ open, onClose, user }: DeleteDialogProps): React.ReactElement | null {
    const router = useRouter()
    const [isPending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)

    if (!open) return null

    const handleDelete = (): void => {
        setError(null)
        startTransition(async () => {
            const result = await deleteUserAction(user.id)
            if (result.success) {
                router.refresh()
                onClose()
            } else {
                setError(result.error || 'Error al eliminar')
            }
        })
    }

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div
                className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-sm"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-6 text-center space-y-4">
                    <div className="w-12 h-12 mx-auto bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                        <Trash2 className="h-6 w-6 text-red-600" />
                    </div>
                    <h3 className="text-lg font-semibold">Eliminar Usuario</h3>
                    <p className="text-sm text-muted-foreground">
                        ¿Estás seguro de que quieres eliminar a <strong>{user.name || user.email}</strong>?
                        Esta acción no se puede deshacer.
                    </p>

                    {error && (
                        <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg">
                            {error}
                        </div>
                    )}

                    <div className="flex gap-3">
                        <Button variant="outline" className="flex-1" onClick={onClose}>
                            Cancelar
                        </Button>
                        <Button variant="destructive" className="flex-1" onClick={handleDelete} disabled={isPending}>
                            {isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Eliminando...
                                </>
                            ) : 'Eliminar'}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}

// ─── Actions Menu (per user row) ──────────────────────────────
interface ActionsMenuProps {
    user: AdminUser
    onEdit: (user: AdminUser) => void
    onDelete: (user: AdminUser) => void
}

function ActionsMenu({ user, onEdit, onDelete }: ActionsMenuProps): React.ReactElement {
    const [open, setOpen] = useState(false)

    return (
        <div className="relative">
            <Button variant="ghost" size="icon" onClick={() => setOpen(!open)}>
                <MoreVertical className="h-4 w-4" />
            </Button>
            {open && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
                    <div className="absolute right-0 top-full mt-1 z-50 bg-white dark:bg-gray-800 border rounded-lg shadow-lg py-1 w-40">
                        <button
                            onClick={() => { setOpen(false); onEdit(user); }}
                            className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                            <Pencil className="h-3 w-3" />
                            Editar
                        </button>
                        <button
                            onClick={() => { setOpen(false); onDelete(user); }}
                            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                            <Trash2 className="h-3 w-3" />
                            Eliminar
                        </button>
                    </div>
                </>
            )}
        </div>
    )
}

// ─── User List ────────────────────────────────────────────────
interface UserListProps {
    users: AdminUser[]
    type: 'client' | 'restaurant' | 'rider'
    onEdit: (user: AdminUser) => void
    onDelete: (user: AdminUser) => void
}

function UserList({ users, type, onEdit, onDelete }: UserListProps): React.ReactElement {
    if (users.length === 0) {
        return <div className="p-8 text-center text-gray-500">No hay usuarios en esta categoría.</div>
    }

    return (
        <ScrollArea className="h-[600px]">
            <div className="space-y-4">
                {users.map((user) => (
                    <div key={user.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <div className="flex items-center gap-4">
                            <Avatar>
                                <AvatarFallback>
                                    {user.name?.slice(0, 2).toUpperCase() || 'U'}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-medium">{user.name}</p>
                                <p className="text-sm text-gray-500">{user.email}</p>
                                <div className="flex flex-wrap gap-2 mt-1">
                                    <Badge variant="secondary" className="text-xs font-normal">
                                        Unido: {new Date(user.createdAt).toLocaleDateString()}
                                    </Badge>
                                    {type === 'client' && (
                                        <Badge variant="outline" className="text-xs">
                                            {user._count.orders} Pedidos
                                        </Badge>
                                    )}
                                    {type === 'rider' && (
                                        <Badge variant="outline" className="text-xs">
                                            {user._count.deliveries} Repartos
                                        </Badge>
                                    )}
                                    {type === 'restaurant' && user.restaurant && (
                                        <Badge variant="outline" className="text-xs">
                                            {user.restaurant.name}
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end sm:justify-center">
                            <ActionsMenu
                                user={user}
                                onEdit={onEdit}
                                onDelete={onDelete}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </ScrollArea>
    )
}

// ─── Main Component ───────────────────────────────────────────
export function UserManagement({ clients, restaurants, riders }: { clients: AdminUser[], restaurants: AdminUser[], riders: AdminUser[] }): React.ReactElement {
    const [createDialogOpen, setCreateDialogOpen] = useState(false)
    const [editUser, setEditUser] = useState<AdminUser | null>(null)
    const [deleteUser, setDeleteUser] = useState<AdminUser | null>(null)

    return (
        <>
            <Card>
                <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <CardTitle>Directorio de Usuarios</CardTitle>
                    <Button onClick={() => setCreateDialogOpen(true)} size="sm">
                        <Plus className="h-4 w-4 mr-2" />
                        Añadir Usuario
                    </Button>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="clients" className="w-full">
                        <TabsList className="grid w-full grid-cols-3 mb-8">
                            <TabsTrigger value="clients" className="flex gap-1 sm:gap-2 text-xs sm:text-sm">
                                <User className="h-4 w-4" />
                                <span className="hidden sm:inline">Clientes</span>
                                <span className="sm:hidden">Client.</span>
                                <Badge variant="secondary" className="ml-1 hidden sm:inline-flex">{clients.length}</Badge>
                            </TabsTrigger>
                            <TabsTrigger value="restaurants" className="flex gap-1 sm:gap-2 text-xs sm:text-sm">
                                <Store className="h-4 w-4" />
                                <span className="hidden sm:inline">Comercios</span>
                                <span className="sm:hidden">Comerc.</span>
                                <Badge variant="secondary" className="ml-1 hidden sm:inline-flex">{restaurants.length}</Badge>
                            </TabsTrigger>
                            <TabsTrigger value="riders" className="flex gap-1 sm:gap-2 text-xs sm:text-sm">
                                <Bike className="h-4 w-4" />
                                Riders
                                <Badge variant="secondary" className="ml-1 hidden sm:inline-flex">{riders.length}</Badge>
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="clients">
                            <UserList users={clients} type="client" onEdit={setEditUser} onDelete={setDeleteUser} />
                        </TabsContent>

                        <TabsContent value="restaurants">
                            <UserList users={restaurants} type="restaurant" onEdit={setEditUser} onDelete={setDeleteUser} />
                        </TabsContent>

                        <TabsContent value="riders">
                            <UserList users={riders} type="rider" onEdit={setEditUser} onDelete={setDeleteUser} />
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

            {/* Dialogs */}
            <UserFormDialog
                open={createDialogOpen}
                onClose={() => setCreateDialogOpen(false)}
                mode="create"
            />

            <UserFormDialog
                open={!!editUser}
                onClose={() => setEditUser(null)}
                mode="edit"
                user={editUser}
            />

            {deleteUser && (
                <DeleteConfirmDialog
                    open={!!deleteUser}
                    onClose={() => setDeleteUser(null)}
                    user={deleteUser}
                />
            )}
        </>
    )
}
