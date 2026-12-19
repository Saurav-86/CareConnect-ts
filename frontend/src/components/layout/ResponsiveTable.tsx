import type { ReactNode } from "react";

export type TableColumn<Row> = {
  key: string;
  header: string;
  render: (row: Row) => ReactNode;
};

type ResponsiveTableProps<Row> = {
  rows: Row[];
  columns: TableColumn<Row>[];
  getRowKey: (row: Row) => string;
  renderCard: (row: Row) => ReactNode;
  emptyMessage: string;
};

export function ResponsiveTable<Row>({
  rows,
  columns,
  getRowKey,
  renderCard,
  emptyMessage,
}: ResponsiveTableProps<Row>) {
  if (rows.length === 0) {
    return <p className="rounded-lg border border-border bg-white p-6 text-sm text-muted">{emptyMessage}</p>;
  }
  return (
    <>
      <div className="hidden overflow-x-auto rounded-[10px] border border-border bg-white md:block">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead className="bg-[#f4f7f8] text-xs font-semibold text-muted">
            <tr>{columns.map((column) => <th key={column.key} scope="col" className="px-3 py-3">{column.header}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={getRowKey(row)} className="border-t border-border">
                {columns.map((column) => <td key={column.key} className="px-3 py-3.5 text-ink">{column.render(row)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-3 md:hidden">
        {rows.map((row) => <div key={getRowKey(row)}>{renderCard(row)}</div>)}
      </div>
    </>
  );
}
