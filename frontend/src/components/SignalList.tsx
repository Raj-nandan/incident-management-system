import type { Signal } from '../api/incidents.api';

interface SignalListProps {
  signals: Signal[];
}

export function SignalList({ signals }: SignalListProps) {
  if (!signals || signals.length === 0) {
    return <div className="empty-state"><div className="empty-icon">📭</div><p>No signals recorded</p></div>;
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="signals-table">
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>Type</th>
            <th>Severity</th>
            <th>Message</th>
          </tr>
        </thead>
        <tbody>
          {signals.map((s) => (
            <tr key={s._id}>
              <td style={{ whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                {new Date(s.timestamp).toLocaleTimeString()}
              </td>
              <td>
                <code style={{ fontSize: '0.78rem', color: 'var(--accent)', background: 'rgba(10,132,255,0.1)', padding: '2px 6px', borderRadius: '4px' }}>
                  {s.type}
                </code>
              </td>
              <td><span className={`severity-badge ${s.severity}`} style={{ width: 'auto', height: 'auto', padding: '2px 8px', fontSize: '0.7rem' }}>{s.severity}</span></td>
              <td style={{ maxWidth: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                {s.message}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
