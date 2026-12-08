import { useState } from 'react';

/**
 * Shared table configuration for consistent pagination across the app
 */
export const DEFAULT_PAGINATION = {
  pageSize: 10,
  showSizeChanger: true,
  showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
  pageSizeOptions: [10, 20, 50, 100],
};

/**
 * Hook for controlled pagination - ensures page size selector works correctly
 */
export function useTablePagination(initialPageSize = 10) {
  const [pagination, setPagination] = useState({ current: 1, pageSize: initialPageSize });
  return {
    ...DEFAULT_PAGINATION,
    current: pagination.current,
    pageSize: pagination.pageSize,
    onChange: (page, pageSize) => {
      setPagination((prev) => ({
        current: pageSize !== prev.pageSize ? 1 : page,
        pageSize: pageSize || prev.pageSize,
      }));
    },
  };
}
