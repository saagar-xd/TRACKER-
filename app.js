const { useState, useEffect } = React;
const { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } = Recharts;

const DEFAULT_HABITS = [
  "Wake Up Time", "Meditation", "Exercise", "Reading", "Journaling",
  "Water Intake", "Taking Vitamins/Supplements", "Work/Study Session",
  "Healthy Eating", "Spending Time with Family/Friends",
  "Hobbies (painting, instrument, etc.)", "Outdoor Time",
  "Limiting Screen Time", "Bedtime Routine", "Steps Count/Walking",
  "Stretching/Yoga", "Daily Affirmations", "Gratitude Practice",
  "No Caffeine After 3 PM", "Limiting Sugar Intake",
  "Meal Planning/Preparation", "Flossing", "Skin Care Routine",
  "Learning a New Skill", "Playing a Musical Instrument",
  "Keeping a Clean Workspace", "Reducing Waste/Reusable Items",
  "Mindful Breathing Exercises",
];

const MONTHS = ["January","February","March","April","May","June",
  "July","August","September","October","November","December"];
const DAYS_SHORT = ["Su","Mo","Tu","We","Th","Fr","Sa"];

const TEAL      = "#4a7c7e";
const TEAL_DARK = "#2d5a5c";
const TEAL_LIGHT= "#7ab3b5";
const TODAY_CLR = "#c8a96e";
const GOAL      = 110;

function getDaysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); }

// ── tiny helpers ──────────────────────────────────────────────
const thStyle = {
  padding: "6px 4px", borderBottom: "1px solid #4a7c7e",
  fontWeight: 700, whiteSpace: "nowrap",
};
const navBtn = {
  background: "#fff", border: "1px solid #ccc", borderRadius: 6,
  width: 32, height: 32, cursor: "pointer", fontSize: 18,
  display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700,
};
function tinyBtn(color, ghost = false) {
  return {
    background: ghost ? "transparent" : color,
    color: ghost ? color : "#fff",
    border: "none", borderRadius: 3,
    padding: "2px 6px", fontSize: 11,
    cursor: "pointer", fontWeight: 700, flexShrink: 0,
  };
}

function DonutRing({ pct, color }) {
  const r = 28, circ = 2 * Math.PI * r;
  return React.createElement("svg", { width: 70, height: 70, viewBox: "0 0 70 70" },
    React.createElement("circle", { cx:35, cy:35, r, fill:"none", stroke:"#e0e0e0", strokeWidth:7 }),
    React.createElement("circle", {
      cx:35, cy:35, r, fill:"none", stroke: color, strokeWidth:7,
      strokeLinecap:"round",
      strokeDasharray: circ,
      strokeDashoffset: circ * (1 - pct / 100),
      style:{ transform:"rotate(-90deg)", transformOrigin:"35px 35px", transition:"stroke-dashoffset 0.5s ease" },
    }),
    React.createElement("text", { x:35, y:39, textAnchor:"middle", fontSize:13, fontWeight:800, fill:color }, pct + "%")
  );
}

// ── Main App ──────────────────────────────────────────────────
function HabitTracker() {
  const now   = new Date();
  const [year,  setYear]  = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [habits,       setHabits]       = useState(DEFAULT_HABITS);
  const [checks,       setChecks]       = useState({});
  const [editingHabit, setEditingHabit] = useState(null);
  const [editText,     setEditText]     = useState("");
  const [newHabit,     setNewHabit]     = useState("");
  const [showAdd,      setShowAdd]      = useState(false);
  const [view,         setView]         = useState("grid");

  const storageKey = `ht-checks-${year}-${month}`;
  const habitsKey  = "ht-habits";

  // ── load from localStorage ──
  useEffect(() => {
    try { const s = localStorage.getItem(habitsKey);  if (s) setHabits(JSON.parse(s)); } catch {}
  }, []);

  useEffect(() => {
    try { const s = localStorage.getItem(storageKey); setChecks(s ? JSON.parse(s) : {}); } catch { setChecks({}); }
  }, [year, month]);

  // ── save ──
  useEffect(() => { try { localStorage.setItem(storageKey, JSON.stringify(checks)); } catch {} }, [checks]);
  useEffect(() => { try { localStorage.setItem(habitsKey,  JSON.stringify(habits)); } catch {} }, [habits]);

  const daysInMonth      = getDaysInMonth(year, month);
  const days             = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const today            = now.getDate();
  const isCurrentMonth   = now.getFullYear() === year && now.getMonth() === month;

  const isChecked  = (h, d) => !!checks[`${h}__${d}`];
  const toggleCheck= (h, d) => setChecks(p => ({ ...p, [`${h}__${d}`]: !p[`${h}__${d}`] }));

  const habitCompletions = habits.map(h => ({
    name: h,
    count: days.filter(d => isChecked(h, d)).length,
    pct:   Math.round(days.filter(d => isChecked(h, d)).length / daysInMonth * 100),
  }));

  const dayCompletions = days.map(d => ({
    day: d, count: habits.filter(h => isChecked(h, d)).length,
  }));

  const totalCompleted = Object.values(checks).filter(Boolean).length;
  const overallPct     = Math.round(totalCompleted / (habits.length * daysInMonth) * 100) || 0;

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y=>y-1); } else setMonth(m=>m-1); };
  const nextMonth = () => { if (month===11) { setMonth(0);  setYear(y=>y+1); } else setMonth(m=>m+1); };

  const addHabit = () => {
    if (!newHabit.trim()) return;
    setHabits(p => [...p, newHabit.trim()]);
    setNewHabit(""); setShowAdd(false);
  };

  const removeHabit = idx => {
    const h = habits[idx];
    setHabits(p => p.filter((_,i) => i !== idx));
    setChecks(p => { const n={...p}; days.forEach(d=>delete n[`${h}__${d}`]); return n; });
  };

  const saveEdit = idx => {
    if (!editText.trim()) return;
    const old = habits[idx], nw = editText.trim();
    setHabits(p => p.map((h,i)=>i===idx?nw:h));
    setChecks(p => {
      const n={...p};
      days.forEach(d=>{ if(n[`${old}__${d}`]){n[`${nw}__${d}`]=true; delete n[`${old}__${d}`];} });
      return n;
    });
    setEditingHabit(null);
  };

  const weeks = [days.slice(0,8), days.slice(8,15), days.slice(15,22), days.slice(22)].filter(w=>w.length);

  // ═══════════════════════════════════════════════════════════ RENDER
  return (
    <div style={{ background:"#f5f4f0", minHeight:"100vh", color:"#222" }}>

      {/* ── BIG TITLE ── */}
      <div style={{ textAlign:"center", padding:"28px 16px 8px", background:"#e8e6e1", borderBottom:"2px solid #ccc" }}>
        <h1 style={{ fontSize:"clamp(26px,8vw,52px)", fontWeight:900, letterSpacing:6, color:"#2a2a2a", textTransform:"uppercase" }}>
          HABIT TRACKER
        </h1>
        <p style={{ marginTop:6, fontSize:13, color:"#666", letterSpacing:1 }}>Keep track of your daily and weekly habits</p>
      </div>

      {/* ── MONTH NAV + STATS ── */}
      <div style={{ background:"#fff", borderBottom:"1px solid #ddd", padding:"12px 16px", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:10 }}>
        {/* Nav */}
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <button onClick={prevMonth} style={navBtn}>‹</button>
          <div style={{ textAlign:"center", minWidth:130 }}>
            <div style={{ fontSize:10, color:"#888", letterSpacing:1, textTransform:"uppercase" }}>Month</div>
            <div style={{ background:TEAL_DARK, color:"#fff", padding:"3px 14px", borderRadius:4, fontSize:13, fontWeight:700, marginTop:2 }}>
              {MONTHS[month]} {year}
            </div>
          </div>
          <button onClick={nextMonth} style={navBtn}>›</button>
        </div>

        {/* Donut */}
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ textAlign:"center" }}>
            <div style={{ fontSize:10, color:"#888" }}>COMPLETED</div>
            <div style={{ fontSize:15, fontWeight:700, color:TEAL_DARK }}>{totalCompleted} / {GOAL}</div>
          </div>
          <DonutRing pct={overallPct} color={TEAL} />
        </div>

        {/* View toggle */}
        <div style={{ display:"flex", gap:6 }}>
          {[["grid","📋 Grid"],["summary","📊 Charts"]].map(([v,l])=>(
            <button key={v} onClick={()=>setView(v)}
              style={{ padding:"6px 12px", borderRadius:6, border:"1px solid #ccc", background:view===v?TEAL_DARK:"#fff", color:view===v?"#fff":"#444", cursor:"pointer", fontSize:12, fontWeight:600 }}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* ── LINE CHART ── */}
      <div style={{ background:"#fff", borderBottom:"1px solid #e0e0e0", padding:"10px 16px" }}>
        <div style={{ fontSize:10, color:"#888", marginBottom:4, letterSpacing:1 }}>DAILY COMPLETIONS — {MONTHS[month].toUpperCase()}</div>
        <ResponsiveContainer width="100%" height={65}>
          <LineChart data={dayCompletions.map(d=>({ day:d.day, value:d.count }))} margin={{ top:5,right:10,left:0,bottom:0 }}>
            <XAxis dataKey="day" tick={{ fontSize:9, fill:"#aaa" }} axisLine={false} tickLine={false} interval={3} />
            <YAxis hide domain={[0, habits.length]} />
            <Tooltip contentStyle={{ background:"#fff", border:"1px solid #ddd", borderRadius:6, fontSize:11 }}
              formatter={v=>[`${v} habits`,""]} labelFormatter={l=>`Day ${l}`} />
            <Line type="monotone" dataKey="value" stroke={TEAL} strokeWidth={2} dot={false} activeDot={{ r:4, fill:TEAL }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* ══════════════ GRID VIEW ══════════════ */}
      {view === "grid" && (
        <div style={{ overflowX:"auto", WebkitOverflowScrolling:"touch" }}>
          <table style={{ borderCollapse:"collapse", width:"100%", minWidth:680 }}>
            <thead>
              <tr>
                <th style={{ ...thStyle, background:"#3d6466", color:"#fff", minWidth:160, textAlign:"left", padding:"8px 12px", fontSize:11, letterSpacing:1 }}>
                  DAILY HABITS
                </th>
                {weeks.map((wk,wi)=>(
                  <th key={wi} colSpan={wk.length}
                    style={{ ...thStyle, background:TEAL, color:"#fff", fontSize:10, letterSpacing:1, textAlign:"center", borderLeft:"2px solid #2d5a5c" }}>
                    WEEK {wi+1}
                  </th>
                ))}
                <th style={{ ...thStyle, background:"#3d6466", color:"#fff", fontSize:10, letterSpacing:1, minWidth:90, textAlign:"center" }}>
                  PROGRESS
                </th>
              </tr>
              <tr>
                <th style={{ ...thStyle, background:"#2d5a5c", color:"#aed8da", fontSize:9, textAlign:"left", padding:"4px 12px" }}>GOAL</th>
                {weeks.map((wk,wi)=>wk.map(d=>{
                  const dow = new Date(year,month,d).getDay();
                  const isToday = isCurrentMonth && d===today;
                  return (
                    <th key={d} style={{
                      ...thStyle,
                      background: isToday ? TODAY_CLR : wi%2===0 ? "#3d6466" : "#4a7c7e",
                      color:"#fff", fontSize:9, textAlign:"center", padding:"3px 1px",
                      borderLeft: d===wk[0] ? "2px solid #2d5a5c" : "none", minWidth:22,
                    }}>
                      <div>{DAYS_SHORT[dow]}</div>
                      <div style={{ fontWeight:700 }}>{d}</div>
                    </th>
                  );
                }))}
                <th style={{ ...thStyle, background:"#2d5a5c", color:"#aed8da", fontSize:9, textAlign:"center" }}>DONE</th>
              </tr>
            </thead>
            <tbody>
              {habits.map((habit, hi)=>{
                const comp   = habitCompletions[hi];
                const rowBg  = hi%2===0 ? "#eeecea" : "#f5f4f0";
                return (
                  <tr key={hi} style={{ background:rowBg }}>
                    {/* Habit name cell */}
                    <td style={{ padding:"3px 8px 3px 12px", fontSize:11, borderBottom:"1px solid #ddd", maxWidth:200, overflow:"hidden" }}>
                      {editingHabit===hi ? (
                        <div style={{ display:"flex", gap:4 }}>
                          <input autoFocus value={editText} onChange={e=>setEditText(e.target.value)}
                            onKeyDown={e=>{ if(e.key==="Enter") saveEdit(hi); if(e.key==="Escape") setEditingHabit(null); }}
                            style={{ flex:1, fontSize:11, border:"1px solid #aaa", borderRadius:3, padding:"1px 4px", minWidth:0 }} />
                          <button onClick={()=>saveEdit(hi)} style={tinyBtn(TEAL_DARK)}>✓</button>
                          <button onClick={()=>setEditingHabit(null)} style={tinyBtn("#999")}>✗</button>
                        </div>
                      ) : (
                        <div style={{ display:"flex", alignItems:"center", gap:4 }}>
                          <span style={{ flex:1, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{habit}</span>
                          <button onClick={()=>{ setEditingHabit(hi); setEditText(habit); }} style={tinyBtn("#bbb",true)}>✎</button>
                          <button onClick={()=>removeHabit(hi)} style={tinyBtn("#e88",true)}>×</button>
                        </div>
                      )}
                    </td>

                    {/* Checkboxes */}
                    {weeks.map((wk,wi)=>wk.map(d=>{
                      const checked = isChecked(habit,d);
                      const isToday = isCurrentMonth && d===today;
                      return (
                        <td key={d} onClick={()=>toggleCheck(habit,d)}
                          style={{
                            textAlign:"center", padding:"2px 1px", borderBottom:"1px solid #ddd",
                            borderLeft: d===wk[0] ? "2px solid #ccc" : "none",
                            cursor:"pointer",
                            background: checked ? `${TEAL}22` : isToday ? `${TODAY_CLR}22` : "transparent",
                          }}>
                          <div style={{
                            width:14, height:14, margin:"0 auto",
                            border:`1.5px solid ${checked ? TEAL_DARK : "#bbb"}`,
                            borderRadius:2,
                            background: checked ? TEAL_DARK : "#fff",
                            display:"flex", alignItems:"center", justifyContent:"center",
                          }}>
                            {checked && <span style={{ color:"#fff", fontSize:9, lineHeight:1 }}>✓</span>}
                          </div>
                        </td>
                      );
                    }))}

                    {/* Progress bar */}
                    <td style={{ padding:"3px 8px", borderBottom:"1px solid #ddd", minWidth:90 }}>
                      <div style={{ display:"flex", alignItems:"center", gap:4 }}>
                        <div style={{ flex:1, height:7, background:"#e0e0e0", borderRadius:99, overflow:"hidden" }}>
                          <div style={{ width:`${comp.pct}%`, height:"100%", background:TEAL_DARK, borderRadius:99, transition:"width 0.3s" }} />
                        </div>
                        <span style={{ fontSize:9, color:"#666", minWidth:24, textAlign:"right" }}>{comp.pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {/* Add row */}
              <tr>
                <td colSpan={days.length + 2} style={{ padding:"8px 12px", borderTop:"2px solid #ccc" }}>
                  {showAdd ? (
                    <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                      <input autoFocus value={newHabit} onChange={e=>setNewHabit(e.target.value)}
                        onKeyDown={e=>{ if(e.key==="Enter") addHabit(); if(e.key==="Escape") setShowAdd(false); }}
                        placeholder="New habit name…"
                        style={{ flex:1, fontSize:12, border:"1px solid #aaa", borderRadius:4, padding:"5px 8px" }} />
                      <button onClick={addHabit}   style={tinyBtn(TEAL_DARK)}>Add</button>
                      <button onClick={()=>setShowAdd(false)} style={tinyBtn("#999")}>Cancel</button>
                    </div>
                  ) : (
                    <button onClick={()=>setShowAdd(true)}
                      style={{ fontSize:12, color:TEAL_DARK, background:"transparent", border:`1px dashed ${TEAL}`, borderRadius:4, padding:"4px 14px", cursor:"pointer" }}>
                      + Add Habit
                    </button>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* ══════════════ SUMMARY / CHARTS VIEW ══════════════ */}
      {view === "summary" && (
        <div style={{ padding:16 }}>

          {/* Bar chart */}
          <div style={{ background:"#fff", borderRadius:10, padding:16, border:"1px solid #ddd", marginBottom:16 }}>
            <div style={{ fontSize:12, fontWeight:700, color:TEAL_DARK, marginBottom:12, letterSpacing:1 }}>COMPLETION % PER HABIT</div>
            <div style={{ overflowX:"auto" }}>
              <ResponsiveContainer width="100%" height={habits.length*26+30} minWidth={300}>
                <BarChart data={habitCompletions} layout="vertical" margin={{ left:0, right:40, top:0, bottom:0 }}>
                  <XAxis type="number" domain={[0,100]} tick={{ fontSize:9, fill:"#aaa" }} tickFormatter={v=>`${v}%`} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={155} tick={{ fontSize:10, fill:"#444" }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={v=>[`${v}%`,"Completion"]} contentStyle={{ fontSize:11 }} />
                  <Bar dataKey="pct" radius={[0,4,4,0]}>
                    {habitCompletions.map((e,i)=>(
                      <Cell key={i} fill={e.pct>=70?TEAL_DARK:e.pct>=40?TEAL:TEAL_LIGHT} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Day heatmap */}
          <div style={{ background:"#fff", borderRadius:10, padding:16, border:"1px solid #ddd", marginBottom:16 }}>
            <div style={{ fontSize:12, fontWeight:700, color:TEAL_DARK, marginBottom:12, letterSpacing:1 }}>DAILY TOTALS</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
              {dayCompletions.map(({ day, count })=>{
                const pct = habits.length ? count/habits.length : 0;
                const isToday = isCurrentMonth && day===today;
                const bg = pct>=0.7?TEAL_DARK:pct>=0.4?TEAL:pct>0?TEAL_LIGHT:"#e8e8e8";
                return (
                  <div key={day} style={{ textAlign:"center" }}>
                    <div style={{
                      width:32, height:32, borderRadius:6, background:bg,
                      display:"flex", alignItems:"center", justifyContent:"center",
                      border: isToday?`2px solid ${TODAY_CLR}`:"none",
                      color: pct>0?"#fff":"#aaa", fontSize:10, fontWeight:700,
                    }}>{day}</div>
                    <div style={{ fontSize:8, color:"#888", marginTop:1 }}>{count}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ display:"flex", gap:10, marginTop:12, alignItems:"center" }}>
              <span style={{ fontSize:10, color:"#888" }}>Less</span>
              {["#e8e8e8",TEAL_LIGHT,TEAL,TEAL_DARK].map((c,i)=>(
                <div key={i} style={{ width:14, height:14, background:c, borderRadius:3 }} />
              ))}
              <span style={{ fontSize:10, color:"#888" }}>More</span>
            </div>
          </div>

          {/* Stat cards */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
            {[
              { label:"Best Habit", value:([...habitCompletions].sort((a,b)=>b.pct-a.pct)[0]?.name||"").split(" ").slice(0,2).join(" ")+"…", sub:[...habitCompletions].sort((a,b)=>b.pct-a.pct)[0]?.pct+"%" },
              { label:"Total Done", value:totalCompleted, sub:`of ${habits.length*daysInMonth}` },
              { label:"Active Days", value:dayCompletions.filter(d=>d.count>0).length, sub:`of ${daysInMonth} days` },
              { label:"Overall",    value:`${overallPct}%`, sub:"completion" },
            ].map((s,i)=>(
              <div key={i} style={{ background:"#fff", borderRadius:10, padding:"14px 16px", border:"1px solid #ddd", textAlign:"center" }}>
                <div style={{ fontSize:10, color:"#888", letterSpacing:1, textTransform:"uppercase", marginBottom:4 }}>{s.label}</div>
                <div style={{ fontSize:24, fontWeight:800, color:TEAL_DARK }}>{s.value}</div>
                <div style={{ fontSize:11, color:"#aaa" }}>{s.sub}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ textAlign:"center", padding:"20px 16px", fontSize:11, color:"#aaa", borderTop:"1px solid #ddd", marginTop:20 }}>
        💾 Data saves to this device automatically
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(React.createElement(HabitTracker));
