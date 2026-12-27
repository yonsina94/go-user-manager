import { useSearchResults } from "../../../hooks/useSearchResults";
import { useState, useCallback } from "react";
import styled from "styled-components";
import { apiService } from "../../../services/api.service";
import { AuditAction } from "../types/audit";
import type { AuditLog } from "../types/audit";
import { QueryOperator } from "../../../types/query";
import type { QueryFilter } from "../../../types/query";
import { Pagination } from "../../../components/ui/Pagination";
import { AuditDetailModal } from "../modals/AuditDetailModal";
import { ShieldCheck, Search, Eye, Filter } from "lucide-react";

/* Hallmark · genre: modern-minimal · macrostructure: Workbench · design-system: design.md · designed-as-app */

const ActionBadge = styled.span.attrs<{ $action: AuditAction }>((props) => {
  let colorClasses = "bg-paper-3 text-ink-2 border-rule";

  switch (props.$action) {
    case AuditAction.USER_LOGIN:
    case AuditAction.USER_CREATED:
      colorClasses = "bg-(--color-success-bg) text-(--color-success) border-(--color-success)/30";
      break;
    case AuditAction.USER_UPDATED:
    case AuditAction.AVATAR_UPLOADED:
    case AuditAction.PASSWORD_CHANGED:
      colorClasses = "bg-paper-3 text-accent border-accent/30";
      break;
    case AuditAction.USER_DELETED:
    case AuditAction.USER_LOGIN_FAILED:
      colorClasses = "bg-(--color-danger-bg) text-(--color-danger) border-(--color-danger)/30";
      break;
  }

  return {
    className: `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${colorClasses}`,
  };
})``;

const FormSelect = styled.select.attrs({
  className:
    "px-3.5 py-2 text-sm border border-rule rounded-xl bg-paper text-ink focus:outline-none transition-colors cursor-pointer",
})``;

export const AuditLogsPage = () => {


  // Modal de Detalles
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Filtros y Paginación
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [actionFilter, setActionFilter] = useState<string>("ALL");
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const search = useCallback(async () => {
    const filter: QueryFilter = {
      pagination: {
        page: page,
        length: pageSize,
      },
      filters: {},
      orderBy: {
        createdAt: { order: "DESC" },
      },
    };

    if (actionFilter !== "ALL") {
      filter.filters!["action"] = actionFilter;
    }

    if (searchQuery.trim()) {
      filter.search = {
        or: {
          userEmail: { operator: QueryOperator.CONTAINS, value: searchQuery.trim() },
          details: { operator: QueryOperator.CONTAINS, value: searchQuery.trim() },
          ipAddress: { operator: QueryOperator.CONTAINS, value: searchQuery.trim() },
        },
      };
    }

    return apiService.searchAuditLogs(filter);
  }, [page, pageSize, actionFilter, searchQuery]);

  const { items: logs, totalCount, loading, error } =
    useSearchResults(search, "Error al cargar los logs de auditoría");

  const handleOpenDetail = (log: AuditLog) => {
    setSelectedLog(log);
    setIsModalOpen(true);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    return date.toLocaleString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 text-left">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink tracking-tight flex items-center space-x-2.5">
            <ShieldCheck className="w-6 h-6 text-accent stroke-2" />
            <span>Logs de Auditoría</span>
          </h1>
          <p className="text-sm text-ink-2 mt-0.5">
            Registro detallado de acciones, seguridad y eventos del sistema.
          </p>
        </div>
      </div>

      {/* Barra de Filtros */}
      <div className="bg-paper-2 border border-rule rounded-2xl p-4 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="w-full md:w-72 relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-ink-2 stroke-[1.75]" />
          <input
            type="text"
            placeholder="Buscar por correo, IP o detalle..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-rule rounded-xl bg-paper text-ink focus:outline-none transition-colors"
          />
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-ink-2 stroke-[1.75]" />
          <span className="text-xs text-ink-2 font-semibold uppercase tracking-wider">Evento:</span>
          <FormSelect
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="ALL">Todos los eventos</option>
            <option value={AuditAction.USER_LOGIN}>Login Exitoso</option>
            <option value={AuditAction.USER_LOGIN_FAILED}>Login Fallido</option>
            <option value={AuditAction.USER_CREATED}>Usuario Creado</option>
            <option value={AuditAction.USER_UPDATED}>Usuario Actualizado</option>
            <option value={AuditAction.USER_DELETED}>Usuario Eliminado</option>
            <option value={AuditAction.AVATAR_UPLOADED}>Avatar Actualizado</option>
            <option value={AuditAction.PASSWORD_CHANGED}>Contraseña Cambiada</option>
          </FormSelect>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-3.5 rounded-xl border bg-(--color-danger-bg) border-(--color-danger)/30 text-(--color-danger) text-sm font-medium">
          {error}
        </div>
      )}

      {/* Tabla de Auditoría */}
      <div className="bg-paper-2 border border-rule rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-ink-2 border-collapse">
            <thead className="bg-paper-3 border-b border-rule text-xs uppercase font-semibold text-ink-2">
              <tr>
                <th className="py-3.5 px-4">Fecha y Hora</th>
                <th className="py-3.5 px-4">Usuario</th>
                <th className="py-3.5 px-4">Acción</th>
                <th className="py-3.5 px-4">Entidad</th>
                <th className="py-3.5 px-4">IP</th>
                <th className="py-3.5 px-4">Detalles</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-ink-2">
                    Cargando logs de auditoría...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-ink-2">
                    No se encontraron registros de auditoría.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-paper-3/50 transition-colors">
                    <td className="py-3.5 px-4 text-xs font-mono text-ink-2 whitespace-nowrap">
                      {formatDate(log.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-ink whitespace-nowrap">
                      {log.userEmail || "Sistema / Anónimo"}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <ActionBadge $action={log.action}>{log.action}</ActionBadge>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-ink-2 whitespace-nowrap">
                      {log.entity}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-ink-2 whitespace-nowrap">
                      {log.ipAddress || "127.0.0.1"}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-ink-2 max-w-xs truncate" title={log.details}>
                      {log.details || "-"}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleOpenDetail(log)}
                        className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-paper-3 border border-rule text-accent hover:bg-accent hover:text-accent-ink transition-colors cursor-pointer inline-flex items-center space-x-1.5"
                      >
                        <Eye className="w-3.5 h-3.5 stroke-2" />
                        <span>Ver Detalle</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        <Pagination
          currentPage={page}
          pageSize={pageSize}
          totalItems={totalCount}
          onPageChange={(newPage) => setPage(newPage)}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setPage(1);
          }}
        />
      </div>

      {/* Modal de Detalle Extendido */}
      <AuditDetailModal
        log={selectedLog}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedLog(null);
        }}
      />
    </div>
  );
};

