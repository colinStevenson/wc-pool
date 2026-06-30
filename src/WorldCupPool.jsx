import React, { useState, useEffect, useMemo, useCallback } from "react";

/* ---------------------------------------------------------------------------
   Player entries (from World_Cup.xlsx). All team points are computed live from
   the openfootball worldcup.json feed in syncResults() — nothing is seeded.
--------------------------------------------------------------------------- */
const PLAYERS = [{ "name": "Colin Stevenson", "goals": 3, "picks": ["Argentina", "Belgium", "Mexico", "United States", "Switzerland", "Congo DR"] }, { "name": "Devin Lawler", "goals": 2, "picks": ["Argentina", "Brazil", "Switzerland", "Mexico", "United States"] }, { "name": "Martin Kraft", "goals": 5, "picks": ["Argentina", "Germany", "Japan", "United States", "Mexico"] }, { "name": "Dave Lewis", "goals": 3, "picks": ["France", "United States", "Mexico", "Croatia", "Canada"] }, { "name": "Joe Appel", "goals": 4, "picks": ["France", "Argentina", "Mexico", "Switzerland"] }, { "name": "Chris D'alesio", "goals": 3, "picks": ["England", "Argentina", "Mexico", "Switzerland", "Senegal"] }, { "name": "Rachel Raymond", "goals": 5, "picks": ["England", "Ecuador", "Argentina", "Germany"], "adjust": 8, "note": "5th pick missing in the source sheet (worth 8 pts — likely France or Mexico). Add it in the Teams tab note, or edit her picks to keep knockout scoring accurate." }, { "name": "Emily Appel", "goals": 3, "picks": ["France", "Germany", "United States", "Mexico"] }, { "name": "Steve Appel", "goals": 3, "picks": ["France", "Germany", "United States", "Mexico"] }, { "name": "Brian Harrigan", "goals": 4, "picks": ["Argentina", "Germany", "Colombia", "Uruguay", "Mexico"] }, { "name": "Andrew Lorey", "goals": 3, "picks": ["England", "Argentina", "Netherlands", "United States"] }, { "name": "Mike Sisson", "goals": 5, "picks": ["Japan", "Belgium", "Mexico", "Brazil", "Canada"] }, { "name": "Joe Pomaranski", "goals": 3, "picks": ["Argentina", "Germany", "England", "United States"] }, { "name": "Joe Gibbs", "goals": 3, "picks": ["England", "Argentina", "Mexico", "Morocco", "Uzbekistan"] }, { "name": "Timothy Landis", "goals": 1, "picks": ["Argentina", "Germany", "Netherlands", "Belgium"] }, { "name": "Kenny Burke", "goals": 5, "picks": ["England", "Brazil", "Colombia", "United States"] }, { "name": "Robert Munson", "goals": null, "picks": ["England", "Netherlands", "Belgium", "United States"] }, { "name": "Kyle Landis", "goals": 3, "picks": ["Spain", "Argentina", "Mexico", "Canada"] }, { "name": "Chance Palmiter", "goals": 3, "picks": ["France", "Netherlands", "United States", "Croatia", "Curaçao"] }, { "name": "Willy Giesler", "goals": 3, "picks": ["Portugal", "Colombia", "Argentina", "Netherlands"] }, { "name": "Colin Fiddler", "goals": 3, "picks": ["Argentina", "Germany", "Netherlands", "Japan", "Qatar"] }, { "name": "Steve Smith", "goals": 5, "picks": ["Argentina", "Portugal", "Brazil", "United States"] }, { "name": "Jenna Price", "goals": 4, "picks": ["France", "Mexico", "Morocco", "Senegal", "Canada"] }, { "name": "Ethan Short", "goals": 3, "picks": ["France", "Norway", "Japan", "Canada", "South Africa"] }, { "name": "Matt Schuh", "goals": 3, "picks": ["Germany", "Belgium", "Switzerland", "Egypt", "Senegal"] }, { "name": "Kory Yoder", "goals": 4, "picks": ["Portugal", "Belgium", "United States", "Mexico", "Uruguay"] }, { "name": "Mike Macksood", "goals": 5, "picks": ["United States", "England", "Portugal", "Colombia"] }, { "name": "Kris Durstock", "goals": 3, "picks": ["Spain", "Argentina", "Mexico", "Senegal"] }, { "name": "William Appel", "goals": 4, "picks": ["France", "Germany", "Morocco", "Canada"] }, { "name": "Travis Harrison", "goals": 3, "picks": ["Portugal", "Morocco", "Argentina", "Germany"] }, { "name": "Brian Grady", "goals": 5, "picks": ["France", "Argentina", "Colombia", "Senegal"] }, { "name": "Christy Crow", "goals": 5, "picks": ["Spain", "Argentina", "Mexico", "Scotland"] }, { "name": "Andy Lawler", "goals": 1, "picks": ["France", "Portugal", "United States", "Canada"] }, { "name": "Richard Hinton", "goals": 2, "picks": ["Spain", "Switzerland", "Mexico", "Ecuador", "Jordan"] }, { "name": "Michael Farley", "goals": 5, "picks": ["Spain", "Argentina", "United States", "South Korea"] }, { "name": "Jared Gettinger", "goals": 3, "picks": ["England", "Portugal", "United States", "Norway"] }, { "name": "Eric Kapp", "goals": 4, "picks": ["France", "Argentina", "Netherlands", "Haiti"] }, { "name": "Pat Lawler", "goals": 4, "picks": ["Spain", "Argentina", "Algeria", "United States"] }, { "name": "Dan Heekin", "goals": 4, "picks": ["Spain", "Argentina", "Netherlands"] }, { "name": "Jeff Tomczek", "goals": 3, "picks": ["Argentina", "Belgium", "Portugal", "Japan"] }, { "name": "Mack Mikesood", "goals": 5, "picks": ["France", "Brazil", "Netherlands"] }, { "name": "Ross Taylor", "goals": 4, "picks": ["France", "Brazil", "Germany"] }, { "name": "Ben Raymond", "goals": 3, "picks": ["France", "England", "Colombia"] }, { "name": "Tom Reckley", "goals": 4, "picks": ["England", "Portugal", "Brazil", "South Africa"] }, { "name": "Jack Kane", "goals": 4, "picks": ["France", "Brazil", "Belgium"] }, { "name": "Philip Oehler", "goals": 6, "picks": ["France", "Argentina", "Japan", "Scotland"] }, { "name": "John Brennan", "goals": 3, "picks": ["England", "Spain", "United States"] }, { "name": "Chris Coady", "goals": 4, "picks": ["France", "England", "Morocco"] }, { "name": "Chuck Ackerman", "goals": 3, "picks": ["Senegal", "Scotland", "England", "Belgium", "Norway"] }, { "name": "Julia Brown", "goals": 3, "picks": ["France", "England", "Norway"] }, { "name": "Elanor Lawler", "goals": 5, "picks": ["Brazil", "Turkey", "Czechia", "Morocco", "Germany"] }, { "name": "Jeff Fisher", "goals": 4, "picks": ["England", "Portugal", "Netherlands", "Senegal"] }, { "name": "Fiorella Vaccari", "goals": 2, "picks": ["Spain", "France", "South Africa"] }, { "name": "Sarah Lawler", "goals": 5, "picks": ["Sweden", "United States", "Portugal", "England", "Curaçao"] }, { "name": "Jim Caruso", "goals": 5, "picks": ["Spain", "Portugal", "Norway"] }, { "name": "Laura Luna", "goals": 4, "picks": ["Spain", "France", "Congo DR"] }, { "name": "Greg Arocho", "goals": 3, "picks": ["Spain", "France", "Congo DR"] }, { "name": "Dora Febles", "goals": 3, "picks": ["Spain", "France", "Uzbekistan"] }];

/* Team prices (cost to draft) and payouts, from the Rules sheet. */
const TEAM_PRICE = { "Spain": 10, "France": 9, "England": 7, "Portugal": 6, "Brazil": 6, "Argentina": 5, "Germany": 5, "Netherlands": 5, "Belgium": 5, "Norway": 4, "Colombia": 4, "Japan": 4, "Morocco": 4, "Mexico": 3, "United States": 3, "Uruguay": 3, "Croatia": 3, "Switzerland": 3, "Turkey": 3, "Ecuador": 3, "Austria": 3, "Ivory Coast": 3, "Sweden": 3, "Canada": 2, "Senegal": 2, "Scotland": 2, "Paraguay": 2, "Algeria": 2, "Egypt": 2, "Ghana": 2, "Czechia": 2, "Bosnia and Herzegovina": 2, "South Korea": 2, "Iran": 2, "Tunisia": 2, "Australia": 2, "Congo DR": 1, "Cabo Verde": 1, "Uzbekistan": 1, "Panama": 1, "Curaçao": 1, "Haiti": 1, "Qatar": 1, "Saudi Arabia": 1, "Iraq": 1, "New Zealand": 1, "Jordan": 1, "South Africa": 1 };

const KO_ROUNDS = [
  { key: "", label: "Out / not yet", short: "—" },
  { key: "r32", label: "Reached Round of 32", short: "R32" },
  { key: "r16", label: "Reached Round of 16", short: "R16" },
  { key: "r8", label: "Reached Round of 8 (QF)", short: "QF" },
  { key: "sf", label: "Reached Final 4 (SF)", short: "SF" },
  { key: "final", label: "Reached the Final", short: "Final" },
  { key: "champ", label: "Won it all", short: "Champion" },
];
const KO_LABEL = Object.fromEntries(KO_ROUNDS.map((r) => [r.key, r.short]));
const DEFAULT_MILESTONES = { r32: 0, r16: 2, r8: 3, sf: 5, final: 8, champ: 12 };
const PAYOUT = { 1: 700, 2: 300, 3: 140 };
const LAST_PAYOUT = 20;
const STORAGE_KEY = "wc_pool_state_v1";

/* Public-domain 1879 engraving of Benedict Arnold (H.B. Hall after John Trumbull),
   shown when hovering a player who did not draft the USA. */
const ARNOLD_URL = "https://npr.brightspotcdn.com/legacy/sites/wnpr/files/202011/benedict_arnold.jpg";
const USA = "United States";

/* The 48-team pool roster comes from the draft-price table; team points are
   never seeded here — they are derived entirely from the fetched results. */
const ALL_TEAMS = Object.keys(TEAM_PRICE).sort((a, b) => a.localeCompare(b));

const ALIAS = {
  "USA": "United States",
  "Bosnia & Herzegovina": "Bosnia and Herzegovina",
  "Cape Verde": "Cabo Verde",
  "Czech Republic": "Czechia",
  "DR Congo": "Congo DR"
};

/* ---------------------------------------------------------------------------
   Component
--------------------------------------------------------------------------- */
export default function WorldCupPool() {
  const [tab, setTab] = useState("standings");
  const [loaded, setLoaded] = useState(false);
  const [saveState, setSaveState] = useState("idle"); // idle | saving | saved | error

  // editable state
  const [teams, setTeams] = useState(() =>
    Object.fromEntries(ALL_TEAMS.map((t) => [t, { gs: 0, ko: "" }]))
  );
  const [milestones, setMilestones] = useState(DEFAULT_MILESTONES);
  const [finalGoals, setFinalGoals] = useState(""); // string; "" = not set
  const [expanded, setExpanded] = useState(null);
  const [teamSearch, setTeamSearch] = useState("");
  const [matches, setMatches] = useState([]);

  const [isSyncing, setIsSyncing] = useState(false);

  const syncResults = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch("https://raw.githubusercontent.com/openfootball/worldcup.json/master/2026/worldcup.json");
      if (!res.ok) throw new Error("API failed");
      const data = await res.json();
      setMatches(data.matches || []);

      const newTeams = Object.fromEntries(ALL_TEAMS.map((t) => [t, { gs: 0, ko: "" }]));
      const groupStandings = {};

      for (const m of data.matches) {
        const t1 = ALIAS[m.team1] || m.team1;
        const t2 = ALIAS[m.team2] || m.team2;
        if (!ALL_TEAMS.includes(t1) && !ALL_TEAMS.includes(t2)) continue;

        const s1 = m.score?.ft?.[0];
        const s2 = m.score?.ft?.[1];

        if (m.group) {
          // Group standings need a final score; skip fixtures not yet played.
          if (s1 === undefined || s2 === undefined) continue;
          if (!groupStandings[m.group]) groupStandings[m.group] = {};
          if (!groupStandings[m.group][t1] && ALL_TEAMS.includes(t1)) groupStandings[m.group][t1] = { pts: 0, gd: 0, gf: 0, w: 0 };
          if (!groupStandings[m.group][t2] && ALL_TEAMS.includes(t2)) groupStandings[m.group][t2] = { pts: 0, gd: 0, gf: 0, w: 0 };

          if (ALL_TEAMS.includes(t1)) {
            groupStandings[m.group][t1].gf += s1;
            groupStandings[m.group][t1].gd += (s1 - s2);
          }
          if (ALL_TEAMS.includes(t2)) {
            groupStandings[m.group][t2].gf += s2;
            groupStandings[m.group][t2].gd += (s2 - s1);
          }

          if (s1 > s2) {
            if (ALL_TEAMS.includes(t1)) { groupStandings[m.group][t1].pts += 3; groupStandings[m.group][t1].w += 1; }
          } else if (s2 > s1) {
            if (ALL_TEAMS.includes(t2)) { groupStandings[m.group][t2].pts += 3; groupStandings[m.group][t2].w += 1; }
          } else {
            if (ALL_TEAMS.includes(t1)) groupStandings[m.group][t1].pts += 1;
            if (ALL_TEAMS.includes(t2)) groupStandings[m.group][t2].pts += 1;
          }
        } else {
          // openfootball uses singular "Quarter-final"/"Semi-final" labels.
          const roundMap = {
            "Round of 32": "r32",
            "Round of 16": "r16",
            "Quarter-final": "r8",
            "Quarter-finals": "r8",
            "Semi-final": "sf",
            "Semi-finals": "sf",
            "Final": "final"
          };
          // Where the winner of each round lands next (Final winner = champion).
          const nextRound = { r32: "r16", r16: "r8", r8: "sf", sf: "final", final: "champ" };
          // Rank of each milestone, so a team only ever advances to its furthest.
          const koRank = { r32: 1, r16: 2, r8: 3, sf: 4, final: 5, champ: 6 };
          const setKo = (team, key) => {
            if (!ALL_TEAMS.includes(team)) return;
            if ((koRank[key] || 0) > (koRank[newTeams[team].ko] || 0)) newTeams[team].ko = key;
          };

          const rKey = roundMap[m.round];
          if (rKey) {
            // Appearing in a knockout fixture means the team reached that round.
            setKo(t1, rKey);
            setKo(t2, rKey);

            // Once the match is played, the winner has advanced to the next round.
            if (s1 !== undefined && s2 !== undefined) {
              // Result = extra-time score if it went there, else full-time, then penalties.
              const a1 = m.score?.et?.[0] ?? s1;
              const a2 = m.score?.et?.[1] ?? s2;
              const pen1 = m.score?.p?.[0] || 0;
              const pen2 = m.score?.p?.[1] || 0;
              if (a1 > a2 || (a1 === a2 && pen1 > pen2)) setKo(t1, nextRound[rKey]);
              else if (a2 > a1 || (a2 === a1 && pen2 > pen1)) setKo(t2, nextRound[rKey]);
            }
          }
        }
      }

      for (const group in groupStandings) {
        const teamsInGroup = Object.keys(groupStandings[group]);
        teamsInGroup.sort((a, b) => {
          const tA = groupStandings[group][a];
          const tB = groupStandings[group][b];
          if (tA.pts !== tB.pts) return tB.pts - tA.pts;
          if (tA.gd !== tB.gd) return tB.gd - tA.gd;
          return tB.gf - tA.gf;
        });

        teamsInGroup.forEach((t, i) => {
          let rankPts = 0;
          if (i === 0) { rankPts = 5; newTeams[t]._groupRank = 1; }
          else if (i === 1) { rankPts = 3; newTeams[t]._groupRank = 2; }

          if (i > 0) {
            const prev = groupStandings[group][teamsInGroup[i - 1]];
            const curr = groupStandings[group][t];
            if (prev.pts === curr.pts && prev.gd === curr.gd && prev.gf === curr.gf) {
              if (newTeams[teamsInGroup[i - 1]]._groupRank === 1) { rankPts = 5; newTeams[t]._groupRank = 1; }
              else if (newTeams[teamsInGroup[i - 1]]._groupRank === 2) { rankPts = 3; newTeams[t]._groupRank = 2; }
            }
          }
          const totalPts = groupStandings[group][t].w * 1 + rankPts;
          newTeams[t].gs = Math.min(8, totalPts);
        });
      }

      setTeams(newTeams);
    } catch (e) {
      console.error(e);
      alert("Failed to sync results.");
    }
    setIsSyncing(false);
  };


  /* ---- load persisted state ---- */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = localStorage.getItem(STORAGE_KEY);
        if (!cancelled && res) {
          const s = JSON.parse(res);
          if (s.teams) {
            setTeams((prev) => {
              const next = { ...prev };
              for (const t of ALL_TEAMS) {
                if (s.teams[t]) next[t] = { gs: s.teams[t].gs ?? 0, ko: s.teams[t].ko ?? "" };
              }
              return next;
            });
          }
          if (s.matches) setMatches(s.matches);
          if (s.milestones) setMilestones({ ...DEFAULT_MILESTONES, ...s.milestones });
          if (typeof s.finalGoals === "string") setFinalGoals(s.finalGoals);
        }
      } catch (e) {
        // no saved state yet — fine, use seeded defaults
      } finally {
        if (!cancelled) {
          setLoaded(true);
          syncResults();
        }
      }
    })();
    return () => { cancelled = true; };
  }, []);

  /* ---- persist on change (after initial load) ---- */
  useEffect(() => {
    if (!loaded) return;
    let cancelled = false;
    setSaveState("saving");
    const handle = setTimeout(async () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ teams, matches, milestones, finalGoals }));
        if (!cancelled) { setSaveState("saved"); setTimeout(() => !cancelled && setSaveState("idle"), 1500); }
      } catch (e) {
        if (!cancelled) setSaveState("error");
      }
    }, 400);
    return () => { cancelled = true; clearTimeout(handle); };
  }, [teams, matches, milestones, finalGoals, loaded]);

  /* ---- derived: team total points ---- */
  const teamTotal = useCallback(
    (name) => {
      const t = teams[name];
      if (!t) return 0;
      const ko = t.ko ? (milestones[t.ko] || 0) : 0;
      return (Number(t.gs) || 0) + ko;
    },
    [teams, milestones]
  );

  /* ---- derived: standings ---- */
  const fg = finalGoals === "" ? null : Number(finalGoals);
  const standings = useMemo(() => {
    const rows = PLAYERS.map((p) => {
      const base = p.picks.reduce((s, t) => s + teamTotal(t), 0);
      const total = base + (p.adjust || 0);
      // tiebreak distance: guess <= actual -> actual-guess (closest wins); over or null -> worst
      let tb = Number.POSITIVE_INFINITY;
      if (fg != null && p.goals != null && p.goals <= fg) tb = fg - p.goals;
      return { ...p, total, tb };
    });
    rows.sort((a, b) => {
      if (b.total !== a.total) return b.total - a.total;
      if (fg != null && a.tb !== b.tb) return a.tb - b.tb;
      return a.name.localeCompare(b.name);
    });
    // competition ranking (ties share rank only when no tiebreak resolves them)
    let lastRank = 0;
    rows.forEach((r, i) => {
      if (i === 0) { r.rank = 1; r.tied = false; lastRank = 1; return; }
      const prev = rows[i - 1];
      const same = prev.total === r.total && (fg == null || prev.tb === r.tb);
      r.rank = same ? lastRank : i + 1;
      lastRank = r.rank;
    });
    // mark ties (same displayed rank as a neighbor)
    rows.forEach((r, i) => {
      r.tied = rows.some((o, j) => j !== i && o.rank === r.rank);
    });
    return rows;
  }, [teamTotal, fg]);

  const lastRank = standings.length ? standings[standings.length - 1].rank : null;

  const updateTeam = (name, patch) =>
    setTeams((prev) => ({ ...prev, [name]: { ...prev[name], ...patch } }));

  const resetAll = () => {
    setTeams(Object.fromEntries(ALL_TEAMS.map((t) => [t, { gs: 0, ko: "" }])));
    setMilestones(DEFAULT_MILESTONES);
    setFinalGoals("");
  };

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@500;700;800&display=swap');
    .wc {
      --ink:#0A1019; --panel:#111A2A; --panel2:#16223A; --line:#243352;
      --text:#EAF0FB; --muted:#8595B5; --dim:#5C6B8C;
      --gold:#F2C14E; --silver:#C9D3E3; --bronze:#CF8A4A; --last:#E0607A;
      --accent:#3FC9FF; --pos:#36D399;
      --disp:'Archivo',system-ui,-apple-system,sans-serif;
      --mono:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace;
      font-family:var(--disp); color:var(--text); background:var(--ink);
      min-height:100%; box-sizing:border-box;
    }
    .wc *{box-sizing:border-box;}
    .wc .num{font-family:var(--mono);font-variant-numeric:tabular-nums;}
    .wc button{font-family:inherit;cursor:pointer;}
    .wc-row{transition:background .12s ease;}
    .wc-row:hover{background:var(--panel2);}
    .wc-tab{transition:color .15s ease,border-color .15s ease;}
    .wc-chip{transition:transform .1s ease;}
    .wc-chip:active{transform:scale(.96);}
    .wc-caret{transition:transform .18s ease;}
    .wc input[type=number]{appearance:textfield;-moz-appearance:textfield;}
    .wc input::-webkit-outer-spin-button,.wc input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0;}
    .wc-field{background:var(--ink);border:1px solid var(--line);color:var(--text);border-radius:8px;font-family:var(--mono);}
    .wc-field:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px rgba(63,201,255,.15);}
    @keyframes wcGlow{from{opacity:.4}to{opacity:1}}
    @media (prefers-reduced-motion:reduce){.wc *{transition:none!important;animation:none!important;}}
    .wc-scroll::-webkit-scrollbar{height:8px;width:8px;}
    .wc-scroll::-webkit-scrollbar-thumb{background:var(--line);border-radius:8px;}
  `;

  const medal = (rank) =>
    rank === 1 ? "var(--gold)" : rank === 2 ? "var(--silver)" : rank === 3 ? "var(--bronze)" : null;

  return (
    <div className="wc" style={{ width: "100%", minHeight: "100vh" }}>
      <style>{css}</style>

      {/* Header / scoreboard banner */}
      <div style={{ borderBottom: "1px solid var(--line)", background: "linear-gradient(180deg,#0C1626,#0A1019)" }}>
        <div style={{ maxWidth: 1040, margin: "0 auto", padding: "22px 20px 18px" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontFamily: "var(--mono)", letterSpacing: 3, fontSize: 11, color: "var(--accent)", fontWeight: 700 }}>
                ● LIVE STANDINGS
              </div>
              <h1 style={{ margin: "4px 0 0", fontSize: 30, fontWeight: 900, letterSpacing: -0.5, lineHeight: 1 }}>
                World Cup Pool
              </h1>
              <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 6 }}>
                {PLAYERS.length} entries
              </div>
            </div>
            <SavePill state={saveState} loaded={loaded} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ borderBottom: "1px solid var(--line)", position: "sticky", top: 0, zIndex: 5, background: "var(--ink)" }}>
        <div style={{ maxWidth: 1040, margin: "0 auto", padding: "0 20px", display: "flex", gap: 4 }}>
          {[
            ["standings", "Standings"],
            ["matches", "Match results"],
            ["rules", "Rules & payouts"],
          ].map(([k, label]) => (
            <button
              key={k}
              className="wc-tab"
              onClick={() => setTab(k)}
              style={{
                background: "none", border: "none", padding: "14px 14px",
                color: tab === k ? "var(--text)" : "var(--muted)",
                fontWeight: tab === k ? 700 : 500, fontSize: 14,
                borderBottom: tab === k ? "2px solid var(--accent)" : "2px solid transparent",
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1040, margin: "0 auto", padding: "20px" }}>
        {tab === "standings" && (
          <Standings
            standings={standings}
            lastRank={lastRank}
            expanded={expanded}
            setExpanded={setExpanded}
            teams={teams}
            teamTotal={teamTotal}
            milestones={milestones}
            medal={medal}
            finalGoals={finalGoals}
            setFinalGoals={setFinalGoals}
            fg={fg}
          />
        )}
        {tab === "matches" && (
          <MatchResults
            matches={matches}
            search={teamSearch}
            setSearch={setTeamSearch}
            syncResults={syncResults}
            isSyncing={isSyncing}
          />
        )}
        {tab === "rules" && <Rules />}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   Save indicator
--------------------------------------------------------------------------- */
function SavePill({ state, loaded }) {
  const map = {
    idle: { t: loaded ? "Saved" : "Loading…", c: "var(--dim)" },
    saving: { t: "Saving…", c: "var(--accent)" },
    saved: { t: "Saved ✓", c: "var(--pos)" },
    error: { t: "Save failed", c: "var(--last)" },
  };
  const s = map[state] || map.idle;
  return (
    <div className="num" style={{ fontSize: 12, color: s.c, border: "1px solid var(--line)", borderRadius: 999, padding: "5px 12px" }}>
      {s.t}
    </div>
  );
}

/* ---------------------------------------------------------------------------
   Standings
--------------------------------------------------------------------------- */
function Standings({ standings, lastRank, expanded, setExpanded, teams, teamTotal, milestones, medal, finalGoals, setFinalGoals, fg }) {
  const podium = standings.slice(0, 3);
  const anyTopTie = standings.some((r) => r.tied && (r.rank <= 3 || r.rank === lastRank));
  const pickedUSA = (p) => p.picks.includes(USA);

  return (
    <div>
      {/* Podium */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12, marginBottom: 16 }}>
        {podium.map((p) => (
          <div key={p.name} style={{
            background: "var(--panel)", border: `1px solid ${medal(p.rank)}`, borderRadius: 14,
            padding: "14px 16px", position: "relative", overflow: "hidden",
          }}>
            <div style={{ position: "absolute", right: -8, top: -14, fontSize: 64, fontWeight: 900, color: medal(p.rank), opacity: 0.12, fontFamily: "var(--mono)" }}>
              {p.rank}
            </div>
            <div className="num" style={{ fontSize: 12, color: medal(p.rank), fontWeight: 700 }}>
              {p.rank === 1 ? "1ST" : p.rank === 2 ? "2ND" : "3RD"} · ${PAYOUT[p.rank]}
            </div>
            <div style={{ fontWeight: 800, fontSize: 17, marginTop: 4, display: "flex", alignItems: "center", gap: 6 }}>
              {p.name}{!pickedUSA(p) && <TraitorMark name={p.name} />}
            </div>
            <div className="num" style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.1, marginTop: 2 }}>{p.total}</div>
            <div style={{ color: "var(--muted)", fontSize: 12 }}>points{p.tied ? " · tied" : ""}</div>
          </div>
        ))}
      </div>

      {/* Tiebreaker panel */}
      <div style={{ background: "var(--panel)", border: "1px solid var(--line)", borderRadius: 12, padding: "12px 14px", marginBottom: 14, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 240px" }}>
          <div style={{ fontWeight: 700, fontSize: 13 }}>Tiebreaker — total goals in the Final</div>
          <div style={{ color: "var(--muted)", fontSize: 12, marginTop: 2 }}>
            Closest guess without going over wins ties. Penalty shootout goals count. Leave blank until the Final is played.
          </div>
        </div>
        <input
          className="wc-field num"
          type="number" min="0" placeholder="—"
          value={finalGoals}
          onChange={(e) => setFinalGoals(e.target.value)}
          style={{ width: 90, padding: "9px 10px", fontSize: 16, textAlign: "center" }}
          aria-label="Total goals in the final"
        />
        {finalGoals !== "" && (
          <button className="wc-chip" onClick={() => setFinalGoals("")}
            style={{ background: "none", border: "1px solid var(--line)", color: "var(--muted)", borderRadius: 8, padding: "8px 12px", fontSize: 13 }}>
            Clear
          </button>
        )}
      </div>

      {anyTopTie && fg == null && (
        <div style={{ color: "var(--gold)", fontSize: 13, marginBottom: 10 }}>
          Ties at a payout spot — enter the Final’s total goals above to break them.
        </div>
      )}

      {/* Table header */}
      <div style={{ display: "grid", gridTemplateColumns: "46px 1fr 64px 86px", gap: 8, padding: "0 14px 8px", color: "var(--dim)", fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>
        <div>Rank</div><div>Player</div><div style={{ textAlign: "center" }}>Goals</div><div style={{ textAlign: "right" }}>Points</div>
      </div>

      {/* Rows */}
      <div style={{ background: "var(--panel)", border: "1px solid var(--line)", borderRadius: 12, overflow: "hidden" }}>
        {standings.map((p, i) => {
          const open = expanded === p.name;
          const m = medal(p.rank);
          const isLast = p.rank === lastRank;
          const payout = PAYOUT[p.rank] || (isLast ? LAST_PAYOUT : null);
          return (
            <div key={p.name} style={{ borderTop: i === 0 ? "none" : "1px solid var(--line)" }}>
              <button
                className="wc-row"
                onClick={() => setExpanded(open ? null : p.name)}
                style={{ width: "100%", background: "none", border: "none", textAlign: "left", padding: "11px 14px", display: "grid", gridTemplateColumns: "46px 1fr 64px 86px", gap: 8, alignItems: "center", color: "inherit" }}
              >
                <div className="num" style={{ fontWeight: 800, fontSize: 16, color: m || "var(--muted)" }}>
                  {p.tied ? "T" : ""}{p.rank}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className="wc-caret" style={{ color: "var(--dim)", transform: open ? "rotate(90deg)" : "none", fontSize: 11 }}>▶</span>
                    <span style={{ fontWeight: 700, fontSize: 15, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</span>
                    {!pickedUSA(p) && <TraitorMark name={p.name} />}
                    {p.note && <span title={p.note} style={{ color: "var(--gold)", fontSize: 12 }}>⚑</span>}
                  </div>
                  <div style={{ color: "var(--dim)", fontSize: 12, marginLeft: 19, marginTop: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {p.picks.join(" · ")}{p.adjust ? ` · +${p.adjust}` : ""}
                  </div>
                </div>
                <div className="num" style={{ textAlign: "center", color: "var(--muted)", fontSize: 14 }}>
                  {p.goals == null ? "—" : p.goals}
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className="num" style={{ fontWeight: 800, fontSize: 20 }}>{p.total}</div>
                  {payout != null && (
                    <div className="num" style={{ fontSize: 11, color: m || "var(--last)", fontWeight: 700 }}>${payout}</div>
                  )}
                </div>
              </button>

              {open && (
                <div style={{ padding: "4px 14px 16px 46px", background: "var(--panel2)" }}>
                  {p.note && (
                    <div style={{ color: "var(--gold)", fontSize: 12.5, marginBottom: 10, lineHeight: 1.5 }}>⚑ {p.note}</div>
                  )}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 8 }}>
                    {p.picks.map((t) => {
                      const ko = teams[t]?.ko;
                      return (
                        <div key={t} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--ink)", border: "1px solid var(--line)", borderRadius: 8, padding: "8px 10px" }}>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t}</div>
                            <div style={{ color: "var(--dim)", fontSize: 11 }}>
                              GS {teams[t]?.gs ?? 0}{ko ? ` · ${KO_LABEL[ko]} +${milestones[ko]}` : ""}
                            </div>
                          </div>
                          <div className="num" style={{ fontWeight: 800, fontSize: 18 }}>{teamTotal(t)}</div>
                        </div>
                      );
                    })}
                    {p.adjust ? (
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--ink)", border: "1px dashed var(--gold)", borderRadius: 8, padding: "8px 10px" }}>
                        <div style={{ fontSize: 13, color: "var(--gold)" }}>Missing pick adj.</div>
                        <div className="num" style={{ fontWeight: 800, fontSize: 18, color: "var(--gold)" }}>+{p.adjust}</div>
                      </div>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Small, quiet marker shown after a non-USA player's name. Hovering it reveals
   a compact, anchored Benedict Arnold portrait (it stays put, no cursor chase). */
function TraitorMark({ name }) {
  const ref = React.useRef(null);
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0, flip: false });
  const [imgFailed, setImgFailed] = useState(false);
  const W = 132, H = 168;

  const open = () => {
    const r = ref.current && ref.current.getBoundingClientRect();
    const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
    const vh = typeof window !== "undefined" ? window.innerHeight : 800;
    if (r) {
      let x = Math.min(r.left - 6, vw - W - 10);
      x = Math.max(10, x);
      const below = r.bottom + 8;
      const flip = below + H > vh - 8;
      setPos({ x, y: flip ? r.top - H - 8 : below, flip });
    }
    setShow(true);
  };

  return (
    <span
      ref={ref}
      onMouseEnter={open}
      onMouseLeave={() => setShow(false)}
      title={`${name} did not draft the USA`}
      style={{ display: "inline-flex", alignItems: "center", cursor: "help", color: "var(--dim)", opacity: show ? 0.9 : 0.45, transition: "opacity .15s ease" }}
      aria-label="Did not pick the USA"
    >
      {/* tricorne hat glyph */}
      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M2 16c3-1 6-1.4 10-1.4S19 15 22 16c-1-6-5.5-9-10-9S3 10 2 16Z" />
        <path d="M2 16c4 2.4 8 3 10 3s6-.6 10-3c-1 1.8-4.5 3.6-10 3.6S3 17.8 2 16Z" opacity="0.6" />
      </svg>
      {show && (
        <div
          style={{
            position: "fixed", left: pos.x, top: pos.y, width: W, zIndex: 60, pointerEvents: "none",
            borderRadius: 10, overflow: "hidden", background: "var(--panel)",
            border: "1px solid var(--line)", boxShadow: "0 10px 30px rgba(0,0,0,.45)",
            animation: "wcGlow .14s ease",
          }}
        >
          {imgFailed ? (
            <ArnoldFallback h={120} />
          ) : (
            <img
              src={ARNOLD_URL}
              alt="Benedict Arnold"
              onError={() => setImgFailed(true)}
              style={{ display: "block", width: "100%", height: 120, objectFit: "cover", objectPosition: "center top", filter: "sepia(.3) saturate(.9)" }}
            />
          )}
          <div style={{ padding: "6px 8px", textAlign: "center" }}>
            <div style={{ fontWeight: 700, fontSize: 12 }}>Benedict Arnold</div>
          </div>
        </div>
      )}
    </span>
  );
}

/* Self-contained fallback if the portrait can't load. */
function ArnoldFallback({ h = 120 }) {
  return (
    <svg viewBox="0 0 190 190" style={{ display: "block", width: "100%", height: h, background: "#241808" }} xmlns="http://www.w3.org/2000/svg">
      <rect width="190" height="190" fill="#241808" />
      <g fill="#caa15e">
        <ellipse cx="95" cy="92" rx="32" ry="38" />
        <path d="M57 74 q38 -32 76 0 q-9 -21 -38 -23 q-29 2 -38 23 Z" />
        <rect x="72" y="124" width="46" height="48" rx="6" />
      </g>
      <circle cx="95" cy="86" r="56" fill="none" stroke="#caa15e" strokeWidth="2" opacity="0.45" />
      <text x="95" y="180" textAnchor="middle" fontFamily="monospace" fontSize="12" fill="#e0607a" fontWeight="bold">TREASON</text>
    </svg>
  );
}

/* ---------------------------------------------------------------------------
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
        <input
          className="wc-field" placeholder="Search matches by team…" value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: "1 1 200px", padding: "10px 14px", fontFamily: "var(--disp)", fontSize: 14 }}
        />
      </div>

      {matches.length === 0 && (
        <div style={{ padding: "40px 20px", textAlign: "center", color: "var(--muted)", background: "var(--panel)", borderRadius: 12, border: "1px solid var(--line)" }}>
          {isSyncing ? "Loading live tournament data…" : "No matches loaded yet."}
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
                <span>{m.round} {m.group ? ` · ${m.group}` : ""}</span>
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

/* ---------------------------------------------------------------------------
   Rules & payouts
--------------------------------------------------------------------------- */
function Rules() {
  const Card = ({ title, children }) => (
    <div style={{ background: "var(--panel)", border: "1px solid var(--line)", borderRadius: 12, padding: "16px 18px" }}>
      <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 10 }}>{title}</div>
      {children}
    </div>
  );
  const Line = ({ a, b, accent }) => (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderTop: "1px solid var(--line)" }}>
      <span style={{ color: "var(--muted)", fontSize: 13.5 }}>{a}</span>
      <span className="num" style={{ fontWeight: 700, color: accent || "var(--text)" }}>{b}</span>
    </div>
  );
  const priceTiers = {};
  for (const [t, p] of Object.entries(TEAM_PRICE)) (priceTiers[p] = priceTiers[p] || []).push(t);

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 14 }}>
        <Card title="Group stage points (max 8 per team)">
          <Line a="Each group stage win" b="1" />
          <Line a="Second place in group" b="3" />
          <Line a="Winning the group" b="5" />
        </Card>

        <Card title="Knockout points — do not stack (max 12)">
          <Line a="Reach Round of 16" b="2" />
          <Line a="Reach Round of 8" b="3" />
          <Line a="Reach Final 4" b="5" />
          <Line a="Reach the Final" b="8" />
          <Line a="Win it all" b="12" />
          <div style={{ color: "var(--gold)", fontSize: 12.5, marginTop: 10, lineHeight: 1.5 }}>
            A team takes only its single furthest milestone, not the sum. Most a team can earn is 20 (8 group + 12).
          </div>
        </Card>

        <Card title="Payouts — $1,160 pool">
          <Line a="1st place" b="$700" accent="var(--gold)" />
          <Line a="2nd place" b="$300" accent="var(--silver)" />
          <Line a="3rd place" b="$140" accent="var(--bronze)" />
          <div style={{ color: "var(--muted)", fontSize: 12.5, marginTop: 10, lineHeight: 1.5 }}>
            Each entry had a $20 budget to draft teams. Tiebreaker: closest to total goals in the Final without going over (penalty shootout goals count).
          </div>
        </Card>

        <Card title="Team draft prices">
          <div className="wc-scroll" style={{ maxHeight: 260, overflowY: "auto", paddingRight: 4, textAlign: "left" }}>
            {Object.keys(priceTiers).map(Number).sort((a, b) => b - a).map((price) => (
              <div key={price} style={{ padding: "7px 0", borderTop: "1px solid var(--line)" }}>
                <span className="num" style={{ color: "var(--accent)", fontWeight: 700, fontSize: 13 }}>${price}</span>
                <span style={{ color: "var(--muted)", fontSize: 12.5, marginLeft: 8 }}>
                  {priceTiers[price].sort((a, b) => a.localeCompare(b)).join(", ")}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
