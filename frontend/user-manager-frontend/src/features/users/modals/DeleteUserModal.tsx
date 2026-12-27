import { useState, useTransition } from "react";
import { apiService } from "../../../services/api.service";
import type { User } from "../types/user";
import { UserAvatar } from "../../../components/ui/UserAvatar";
import { Modal } from "../../../components/ui/Modal";
import { Trash2, AlertTriangle } from "lucide-react";

/* Hallmark & vercel-composition-patterns · component: modal · genre: modern-minimal */

interface DeleteUserModalProps {
    user: User | null;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export const DeleteUserModal = ({ user, isOpen, onClose, onSuccess }: DeleteUserModalProps) => {
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<Error | null>(null);

    if (!user) return null;

    const handleDelete = () => {
        setError(null);
        startTransition(async () => {
            try {
                await apiService.deleteUser(user.id);
                onSuccess();
                onClose();
            } catch (err: any) {
                setError(err || new Error("Ocurrió un error al eliminar el usuario"));
            }
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="md">
            <Modal.Header
                title={<span className="text-(--color-danger)">Eliminar Usuario</span>}
                icon={<Trash2 className="w-5 h-5 text-(--color-danger) stroke-2" />}
                onClose={onClose}
            />

            <Modal.Body className="space-y-4">
                <div className="flex items-center space-x-3.5 p-3.5 bg-paper-3 rounded-xl border border-rule">
                    <UserAvatar
                        avatarUrl={user.avatarUrl}
                        email={user.email}
                        name={user.name}
                        size={58}
                    />
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-ink truncate">
                            {user.name} {user.lastname}
                        </p>
                        <p className="text-xs text-ink-2 truncate font-mono">
                            @{user.username} • {user.email}
                        </p>
                    </div>
                </div>

                <div className="p-3.5 bg-(--color-danger-bg) border border-(--color-danger)/30 text-(--color-danger) text-xs rounded-xl flex items-start space-x-2.5 leading-relaxed font-medium">
                    <AlertTriangle className="w-4 h-4 shrink-0 stroke-2 mt-0.5" />
                    <span>
                        ¿Estás seguro de que deseas eliminar esta cuenta? Esta acción es irreversible y eliminará de forma permanente los datos del usuario.
                    </span>
                </div>

                {error && (
                    <div className="p-3 bg-(--color-danger-bg) border border-(--color-danger)/30 text-(--color-danger) text-xs rounded-xl font-medium">
                        {error.message}
                    </div>
                )}
            </Modal.Body>

            <Modal.Footer>
                <form action={handleDelete} className="flex justify-end space-x-3 w-full">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isPending}
                        className="px-4 py-2.5 rounded-xl border border-rule text-ink-2 hover:text-ink hover:bg-paper-3 font-semibold text-sm transition-colors cursor-pointer"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={isPending}
                        className="px-4 py-2.5 rounded-xl bg-(--color-danger) hover:opacity-90 disabled:opacity-50 text-white font-semibold text-sm shadow-xs transition-opacity cursor-pointer flex items-center space-x-2"
                    >
                        <Trash2 className="w-4 h-4 stroke-2" />
                        <span>{isPending ? "Eliminando..." : "Sí, Eliminar Usuario"}</span>
                    </button>
                </form>
            </Modal.Footer>
        </Modal>
    );
};
