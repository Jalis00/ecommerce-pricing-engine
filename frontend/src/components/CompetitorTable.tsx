/**
 * Competitor Table Component
 * Displays list of competitors being monitored
 */

import type { Competitor } from '../types/models';

interface Props {
  competitors: Competitor[];
}

export default function CompetitorTable({ competitors }: Props) {
  return (
    <div className="competitor-table">
      <h3>Monitored Competitors</h3>

      {competitors.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>URL</th>
              <th>Status</th>
              <th>Added</th>
            </tr>
          </thead>
          <tbody>
            {competitors.map((competitor) => (
              <tr key={competitor.id}>
                <td>
                  <strong>{competitor.name}</strong>
                </td>
                <td>
                  <a href={competitor.url} target="_blank" rel="noopener noreferrer">
                    {competitor.url}
                  </a>
                </td>
                <td>
                  <span className={`status-badge ${competitor.active ? 'active' : 'inactive'}`}>
                    {competitor.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>{new Date(competitor.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="no-data">No competitors configured</p>
      )}
    </div>
  );
}
