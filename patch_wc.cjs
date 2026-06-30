const fs = require('fs');

let content = fs.readFileSync('src/WorldCupPool.jsx', 'utf8');

const ALL_TEAMS_LINE = 'const ALL_TEAMS = Object.keys(TEAM_GS).sort((a, b) => a.localeCompare(b));';
content = content.replace(ALL_TEAMS_LINE, `${ALL_TEAMS_LINE}\n\nconst ALIAS = {\n  "USA": "United States",\n  "Bosnia & Herzegovina": "Bosnia and Herzegovina",\n  "Cape Verde": "Cabo Verde",\n  "Czech Republic": "Czechia",\n  "DR Congo": "Congo DR"\n};`);

const STATE_LINE = 'const [teamSearch, setTeamSearch] = useState("");';
const SYNC_FUNC = `
  const [isSyncing, setIsSyncing] = useState(false);

  const syncResults = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch("https://raw.githubusercontent.com/openfootball/worldcup.json/master/2026/worldcup.json");
      if (!res.ok) throw new Error("API failed");
      const data = await res.json();
      
      const newTeams = Object.fromEntries(ALL_TEAMS.map((t) => [t, { gs: 0, ko: "" }]));
      const groupStandings = {}; 

      for (const m of data.matches) {
        const t1 = ALIAS[m.team1] || m.team1;
        const t2 = ALIAS[m.team2] || m.team2;
        if (!ALL_TEAMS.includes(t1) && !ALL_TEAMS.includes(t2)) continue;

        const s1 = m.score?.ft?.[0];
        const s2 = m.score?.ft?.[1];
        if (s1 === undefined || s2 === undefined) continue;

        if (m.group) {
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
          const roundMap = {
            "Round of 32": "r32",
            "Round of 16": "r16",
            "Quarter-finals": "r8",
            "Semi-finals": "sf",
            "Final": "final"
          };
          const rKey = roundMap[m.round];
          if (rKey) {
            if (ALL_TEAMS.includes(t1)) newTeams[t1].ko = rKey;
            if (ALL_TEAMS.includes(t2)) newTeams[t2].ko = rKey;
            
            if (m.round === "Final") {
               const p1 = m.score?.p?.[0] || 0;
               const p2 = m.score?.p?.[1] || 0;
               if (s1 + p1 > s2 + p2 && ALL_TEAMS.includes(t1)) newTeams[t1].ko = "champ";
               if (s2 + p2 > s1 + p1 && ALL_TEAMS.includes(t2)) newTeams[t2].ko = "champ";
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
             const prev = groupStandings[group][teamsInGroup[i-1]];
             const curr = groupStandings[group][t];
             if (prev.pts === curr.pts && prev.gd === curr.gd && prev.gf === curr.gf) {
                if (newTeams[teamsInGroup[i-1]]._groupRank === 1) { rankPts = 5; newTeams[t]._groupRank = 1; }
                else if (newTeams[teamsInGroup[i-1]]._groupRank === 2) { rankPts = 3; newTeams[t]._groupRank = 2; }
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
`;
content = content.replace(STATE_LINE, STATE_LINE + '\n' + SYNC_FUNC);

const PROP_CALL = `resetAll={resetAll}`;
content = content.replace(PROP_CALL, `resetAll={resetAll}\n            syncResults={syncResults}\n            isSyncing={isSyncing}`);

const PROPS_DEF = `search, setSearch, resetAll }`;
content = content.replace(PROPS_DEF, `search, setSearch, resetAll, syncResults, isSyncing }`);

const BUTTONS_SECTION = `<button className="wc-chip" onClick={resetAll}
          style={{ background: "none", border: "1px solid var(--line)", color: "var(--muted)", borderRadius: 8, padding: "10px 14px", fontSize: 13, fontWeight: 600 }}>
          Reset to sheet data
        </button>`;
const SYNC_BUTTON = `<button className="wc-chip" onClick={syncResults} disabled={isSyncing}
          style={{ background: "var(--accent)", border: "none", color: "var(--ink)", borderRadius: 8, padding: "10px 14px", fontSize: 13, fontWeight: 700, opacity: isSyncing ? 0.7 : 1 }}>
          {isSyncing ? "Syncing…" : "Sync Live Results"}
        </button>`;

content = content.replace(BUTTONS_SECTION, BUTTONS_SECTION + '\n        ' + SYNC_BUTTON);

fs.writeFileSync('src/WorldCupPool.jsx', content);
