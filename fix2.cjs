const fs = require('fs');
let code = fs.readFileSync('src/WorldCupPool.jsx', 'utf8');

const startStr = "/* ---------------------------------------------------------------------------\n   Teams editor — the source of truth for live standings\n--------------------------------------------------------------------------- */\nfunction TeamsEditor";

const endStr = "/* ---------------------------------------------------------------------------\n   Rules & payouts\n--------------------------------------------------------------------------- */";

const startIndex = code.indexOf(startStr);
const endIndex = code.indexOf(endStr);

if (startIndex === -1 || endIndex === -1) {
  console.log("Could not find start or end bounds.");
  process.exit(1);
}

const matchResultsCode = `/* ---------------------------------------------------------------------------
   Match Results
--------------------------------------------------------------------------- */
function MatchResults({ matches, search, setSearch, syncResults, isSyncing }) {
  const filtered = matches.filter(m => {
    const s = search.toLowerCase().trim();
    if (!s) return true;
    const t1 = (ALIAS[m.team1] || m.team1 || "").toLowerCase();
    const t2 = (ALIAS[m.team2] || m.team2 || "").toLowerCase();
    return t1.includes(s) || t2.includes(s);
  });

  return (
    <div>
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <button className="wc-chip" onClick={syncResults} disabled={isSyncing}
          style={{ background: "var(--accent)", border: "none", color: "var(--ink)", borderRadius: 8, padding: "10px 18px", fontSize: 14, fontWeight: 800, opacity: isSyncing ? 0.7 : 1 }}>
          {isSyncing ? "Syncing Live Data…" : "Sync Live Results"}
        </button>
        <input
          className="wc-field" placeholder="Search matches by team…" value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: "1 1 200px", padding: "10px 14px", fontFamily: "var(--disp)", fontSize: 14 }}
        />
      </div>

      {matches.length === 0 && (
        <div style={{ padding: "40px 20px", textAlign: "center", color: "var(--muted)", background: "var(--panel)", borderRadius: 12, border: "1px solid var(--line)" }}>
          No matches loaded yet. Click <b>Sync Live Results</b> to pull the latest tournament data.
        </div>
      )}

      {matches.length > 0 && filtered.length === 0 && (
        <div style={{ padding: "40px 20px", textAlign: "center", color: "var(--muted)" }}>
          No matches found for “{search}”.
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 12 }}>
        {filtered.map((m, i) => {
          const t1 = ALIAS[m.team1] || m.team1;
          const t2 = ALIAS[m.team2] || m.team2;
          const s1 = m.score?.ft?.[0];
          const s2 = m.score?.ft?.[1];
          const p1 = m.score?.p?.[0];
          const p2 = m.score?.p?.[1];
          
          return (
            <div key={i} style={{ background: "var(--panel)", border: "1px solid var(--line)", borderRadius: 12, padding: "14px 16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, fontSize: 11, color: "var(--dim)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>
                <span>{m.round} {m.group ? \` · \${m.group}\` : ""}</span>
                <span>{m.date}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <span style={{ fontWeight: 700, fontSize: 16 }}>{t1}</span>
                <span className="num" style={{ fontWeight: 800, fontSize: 20 }}>{s1 !== undefined ? s1 : "-"}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: 700, fontSize: 16 }}>{t2}</span>
                <span className="num" style={{ fontWeight: 800, fontSize: 20 }}>{s2 !== undefined ? s2 : "-"}</span>
              </div>
              {(p1 !== undefined && p2 !== undefined) && (
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px dashed var(--line)", fontSize: 12, color: "var(--muted)", textAlign: "center" }}>
                  Penalties: {t1} <b>{p1}</b> - <b>{p2}</b> {t2}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

`;

code = code.substring(0, startIndex) + matchResultsCode + code.substring(endIndex);
fs.writeFileSync('src/WorldCupPool.jsx', code);
