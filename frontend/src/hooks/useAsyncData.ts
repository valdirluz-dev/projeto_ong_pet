'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface AsyncDataState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch(): void;
}

export function useAsyncData<T>(
  load: () => Promise<T>,
  dependencies: readonly unknown[] = [],
): AsyncDataState<T> {
  const loadRef = useRef(load);
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [revision, setRevision] = useState(0);
  loadRef.current = load;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void loadRef.current().then((result) => {
      if (active) setData(result);
    }).catch((cause: unknown) => {
      if (active) {
        setData(null);
        setError(cause instanceof Error ? cause : new Error('Falha ao carregar os dados.'));
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  // The caller supplies the values that determine when the loader should run.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revision, ...dependencies]);

  const refetch = useCallback(() => setRevision((value) => value + 1), []);
  return { data, loading, error, refetch };
}
