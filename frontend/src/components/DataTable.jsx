export default function DataTable({ columns, rows, sortBy, order, onSort, onRowClick, empty = 'Nothing to show yet.' }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((c) => {
              const active = sortBy === c.key;
              return (
                <th key={c.key} aria-sort={active ? (order === 'asc' ? 'ascending' : 'descending') : 'none'}>
                  {c.sortable ? (
                    <button type="button" className="sort" onClick={() => onSort(c.key, active && order === 'asc' ? 'desc' : 'asc')}>
                      {c.label}
                      <span aria-hidden="true">{active ? (order === 'asc' ? ' ▲' : ' ▼') : ''}</span>
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr><td colSpan={columns.length} className="empty">{empty}</td></tr>
          )}
          {rows.map((row) => (
            <tr key={row.id} className={onRowClick ? 'clickable' : ''} onClick={() => onRowClick?.(row)}>
              {columns.map((c) => <td key={c.key}>{c.render ? c.render(row) : row[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
