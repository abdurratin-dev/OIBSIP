'use client';

import { cn } from '@/lib/utils';

interface DataTableProps<T> {
  columns: Array<{
    key: string;
    header: string;
    render?: (value: unknown, row: T) => React.ReactNode;
    className?: string;
  }>;
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
  className?: string;
  rowClassName?: (row: T, index: number) => string;
}

export function DataTable<T>({
  columns,
  data,
  loading = false,
  emptyMessage = 'No data available',
  className,
  rowClassName,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div className={cn('rounded-3xl border border-border bg-card p-6 shadow-sm', className)}>
        <div className="flex flex-col items-center justify-center py-12">
          <div className="h-6 w-6 rounded-full border-2 border-border border-t-primary animate-spin mb-2" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className={cn('rounded-3xl border border-border bg-card p-6 shadow-sm', className)}>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('rounded-3xl border border-border bg-card shadow-sm overflow-hidden', className)}>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-muted/50 border-b border-border">
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  'px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider',
                  col.className
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {data.map((row, index) => {
            const rowCls = rowClassName ? rowClassName(row, index) : '';
            return (
              <tr
                key={index}
                className={cn('border-b border-border/50 hover:bg-muted/20 transition-colors', rowCls)}
              >
                {columns.map((col) => {
                  const value = (row as unknown as Record<string, unknown>)[col.key];
                  return (
                    <td
                      key={col.key}
                      className={cn(
                        'px-4 py-3 text-sm text-foreground',
                        col.className
                      )}
                    >
                      {col.render ? col.render(value, row) : String(value ?? '')}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
