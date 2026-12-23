import { games } from '../games/registry';
import { rankByScore, totalPoints } from '../logic/scoring';
import type { AppState, Team } from '../state/types';
import { TeamTag } from './ui';

export function useStandings(s: AppState): { team: Team; place: number; total: number }[] {
  const ids = s.teams.map((t) => t.id);
  const totals = totalPoints(s.results, ids, s.order);
  const places = rankByScore(totals, ids, 'high');
  return s.teams.map((team) => ({ team, place: places[team.id], total: totals[team.id] })).sort((a, b) => a.place - b.place);
}

export function StandingsTable({ s, big }: { s: AppState; big?: boolean }) {
  const rows = useStandings(s);
  return (
    <table className={`standings ${big ? 'big' : ''}`}>
      <thead>
        <tr>
          <th>#</th>
          <th className="left">Team</th>
          {s.order.map((id) => (
            <th key={id} title={games[id].title}>
              {games[id].emoji}
            </th>
          ))}
          <th>Gesamt</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ team, place, total }, i) => (
          <tr key={team.id} style={big ? { animationDelay: `${i * 80}ms` } : undefined}>
            <td className="num">{place}.</td>
            <td className="left">
              <TeamTag team={team} />
            </td>
            {s.order.map((id) => (
              <td key={id} className="num muted">
                {s.results[id]?.points[team.id] ?? '–'}
              </td>
            ))}
            <td className="num total">{total}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
