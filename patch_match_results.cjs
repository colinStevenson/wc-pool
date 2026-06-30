const fs = require('fs');

let content = fs.readFileSync('src/WorldCupPool.jsx', 'utf8');

// 1. State changes: add matches to state
content = content.replace(
  'const [teamSearch, setTeamSearch] = useState("");',
  'const [teamSearch, setTeamSearch] = useState("");\n  const [matches, setMatches] = useState([]);'
);

// 2. syncResults: save data.matches to state
content = content.replace(
  'const data = await res.json();',
  'const data = await res.json();\n      setMatches(data.matches || []);'
);

// 3. Load effect: read matches
content = content.replace(
  'if (s.milestones)',
  'if (s.matches) setMatches(s.matches);\n          if (s.milestones)'
);

// 4. Save effect: write matches
content = content.replace(
  'localStorage.setItem(STORAGE_KEY, JSON.stringify({ teams, milestones, finalGoals }));',
  'localStorage.setItem(STORAGE_KEY, JSON.stringify({ teams, matches, milestones, finalGoals }));'
);
content = content.replace(
  '}, [teams, milestones, finalGoals, loaded]);',
  '}, [teams, matches, milestones, finalGoals, loaded]);'
);

// 5. Tabs
content = content.replace(
  '["teams", "Enter results"],',
  '["matches", "Match results"],'
);

// 6. Component rendering
const teamsEditorUsage = `{tab === "teams" && (
          <TeamsEditor
            teams={teams}
            updateTeam={updateTeam}
            teamTotal={teamTotal}
            milestones={milestones}
            setMilestones={setMilestones}
            search={teamSearch}
            setSearch={setTeamSearch}
            resetAll={resetAll}
            syncResults={syncResults}
            isSyncing={isSyncing}
          />
        )}`;
const matchResultsUsage = `{tab === "matches" && (
          <MatchResults
            matches={matches}
            search={teamSearch}
            setSearch={setTeamSearch}
            syncResults={syncResults}
            isSyncing={isSyncing}
          />
        )}`;
content = content.replace(teamsEditorUsage, matchResultsUsage);

// 7. Extract TeamsEditor and replace it with MatchResults
const teamsEditorRegex = /\/\* -{75}\n   Teams editor — the source of truth for live standings\n -{75} \*\/\nfunction TeamsEditor[\s\S]*?(?=\/\* -{75}\n   Rules & payouts\n -{75} \*\/)/g;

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
content = content.replace(teamsEditorRegex, matchResultsCode);

// 8. Move Milestones to Rules
const rulesDefRegex = /function Rules\(\) \{/;
const rulesPropsDef = `function Rules({ milestones, setMilestones }) {`;

// We also need to extract the milestones block from the old TeamsEditor, but since we deleted it, I'll just write it here.
const milestonesBlock = `
      <div style={{ background: "var(--panel)", border: "1px solid var(--line)", borderRadius: 12, padding: "16px 18px", marginBottom: 14 }}>
        <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 10 }}>Knockout point values</div>
        <div style={{ color: "var(--gold)", fontSize: 12.5, marginBottom: 16, lineHeight: 1.5 }}>
          The written rules predate the 48-team format and don’t list a value for the Round of 32. The default below mirrors the Round of 16 value — confirm the Round of 32 amount with your organizer and adjust if needed.
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(120px,1fr))", gap: 10 }}>
          {KO_ROUNDS.filter((r) => r.key).map((r) => (
            <label key={r.key} style={{ display: "block" }}>
              <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>{r.short}</div>
              <input
                className="wc-field num" type="number" min="0"
                value={milestones[r.key]}
                onChange={(e) => setMilestones((m) => ({ ...m, [r.key]: Number(e.target.value) || 0 }))}
                style={{ width: "100%", padding: "8px 10px", fontSize: 15 }}
              />
            </label>
          ))}
        </div>
      </div>
`;

content = content.replace(rulesDefRegex, rulesPropsDef);
content = content.replace(
  '<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 14 }}>',
  `<div>` + milestonesBlock + `\n<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 14 }}>`
);

// We need to pass milestones to Rules
content = content.replace(
  '{tab === "rules" && <Rules />}',
  '{tab === "rules" && <Rules milestones={milestones} setMilestones={setMilestones} />}'
);
content = content.replace(
  '<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 14 }}>',
  '<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 14 }}>'
); // Already handled above but actually we added a <div> wrapper so we need to close it.
content = content.replace(
  '  );\n}\n',
  '  </div>\n  );\n}\n' // Close the added wrapper div in Rules
);

fs.writeFileSync('src/WorldCupPool.jsx', content);
