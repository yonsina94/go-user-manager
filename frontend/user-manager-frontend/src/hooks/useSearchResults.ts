import { useEffect, useReducer, useState } from "react";
import type { SearchResponse } from "../types/query";
import type { ApiResponse } from "../types/response";

type Search<T> = () => Promise<ApiResponse<SearchResponse<T>>>;

interface Result<T> extends SearchResponse<T> {
  search: Search<T>;
  revision: number;
  error: string | null;
}

/**
 * Consulta una página al montar, cambiar la búsqueda o llamar a `reload()`.
 * Durante la carga conserva las filas y el total anteriores. Si falla la
 * consulta vigente, devuelve una lista vacía, total cero y un mensaje.
 *
 * @param search Función estable que devuelve la respuesta paginada. Usa
 *   `useCallback` con todos los filtros y la paginación como dependencias.
 *   Una función nueva en cada render provocaría consultas continuas.
 * @param fallback Mensaje para errores sin descripción.
 * @returns Filas, total, estado de carga, error y una función de recarga
 *   que programa otra consulta sin devolver una promesa.
 */
export function useSearchResults<T>(search: Search<T>, fallback: string) {
  const [revision, reload] = useReducer((value: number) => value + 1, 0);
  const [result, setResult] = useState<Result<T> | null>(null);

  useEffect(() => {
    // La limpieza descarta respuestas tardías aunque la petición HTTP siga en curso.
    let active = true;
    search()
      .then(({ data, message }) => {
        if (!active) return;
        if (!data) throw new Error(message || fallback);
        setResult({ search, revision, items: data.items ?? [], total: data.total ?? 0, error: null });
      })
      .catch((err: unknown) => {
        if (!active) return;
        setResult({
          search,
          revision,
          items: [],
          total: 0,
          error: err instanceof Error && err.message ? err.message : fallback,
        });
      });
    return () => {
      active = false;
    };
  }, [search, revision, fallback]);

  // La revisión distingue recargas consecutivas con los mismos filtros.
  const loading = result?.search !== search || result.revision !== revision;
  return {
    items: result?.items ?? [],
    totalCount: result?.total ?? 0,
    loading,
    error: loading ? null : result.error,
    reload,
  };
}
