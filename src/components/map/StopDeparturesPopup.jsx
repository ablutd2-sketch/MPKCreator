import { useMemo } from "react";
import LineBadge from "@/components/LineBadge";
import { DAY_LABELS, formatClock } from "@/lib/simulation";
import { groupByHour, stopDepartures, stopKey, stopLabel } from "@/lib/stopTimetable";

export default function StopDeparturesPopup({ name, lines = [], assignments = [], dayKey }) {
  const key = stopKey(name);

  const rows = useMemo(
    () => stopDepartures({ lines, assignments, dayKey, key }),
    [lines, assignments, dayKey, key]
  );
  const groups = useMemo(() => groupByHour(rows), [rows]);

  // W popupie pokazujemy tylko najbliższe odjazdy — pełna tabela jest w Rozkładzie jazdy.
  const visible = useMemo(() => {
    let budget = 40;
    const out = [];
    for (const group of groups) {
      if (budget <= 0) break;
      const items = group.items.slice(0, budget);
      out.push({ hour: group.hour, items });
      budget -= items.length;
    }
    return out;
  }, [groups]);

  return (
    <div className="w-[268px] text-foreground">
      <div className="border-b border-border/70 px-3 py-2">
        <p className="eyebrow">Tabela odjazdów</p>
        <p className="mt-0.5 truncate font-display text-[14px] font-semibold leading-tight">{stopLabel(name)}</p>
        <p className="mt-0.5 text-[10px] text-muted-foreground">
          {rows.length} odjazdów · {DAY_LABELS[dayKey] || "dziś"} · słupki 01/02 scalone
        </p>
      </div>

      {groups.length === 0 ? (
        <p className="px-3 py-5 text-center text-[11px] text-muted-foreground">Brak odjazdów w wybranym dniu.</p>
      ) : (
        <div className="max-h-[220px] overflow-y-auto">
          {visible.map((group) => (
            <div key={group.hour} className="flex gap-2 border-b border-border/40 px-3 py-1.5 last:border-0">
              <span className="num w-6 shrink-0 pt-0.5 text-[11px] font-semibold text-muted-foreground">
                {String(group.hour).padStart(2, "0")}
              </span>
              <ul className="min-w-0 flex-1 space-y-1">
                {group.items.map((row, index) => (
                  <li key={`${row.brigade}-${row.minutes}-${index}`} className="flex items-center gap-1.5">
                    <span className="num w-9 shrink-0 text-[11px] font-semibold">{formatClock(row.minutes)}</span>
                    <LineBadge line={row.line} size="sm" />
                    <span className="min-w-0 flex-1 truncate text-[11px]">→ {row.direction}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {rows.length > 40 && (
        <p className="border-t border-border/70 px-3 py-1.5 text-[10px] text-muted-foreground">
          Najbliższe 40 odjazdów · pełna tabela w Rozkładzie jazdy
        </p>
      )}
    </div>
  );
}
