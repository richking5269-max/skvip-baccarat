import { useState, useCallback } from "react";

const COLORS = {
  bg: "#0d0d12",
  surface: "#16161f",
  card: "#1c1c28",
  border: "#2a2a3a",
  banker: "#d4af37",
  bankerBg: "rgba(212,175,55,0.12)",
  player: "#c0392b",
  playerBg: "rgba(192,57,43,0.12)",
  tie: "#27ae60",
  tieBg: "rgba(39,174,96,0.10)",
  text: "#f0ece0",
  muted: "#7a7890",
};

function predict(history) {
  if (history.length < 3) return null;
  const nonTie = history.filter((x) => x !== "T");
  const cB = nonTie.filter((x) => x === "B").length;
  const cP = nonTie.filter((x) => x === "P").length;
  const total = cB + cP;
  if (total === 0) return null;

  let adjB = cB / total;
  let adjP = cP / total;

  const recent5 = nonTie.slice(-5);
  let streakChar = recent5[recent5.length - 1];
  let streakLen = 0;
  for (let i = recent5.length - 1; i >= 0; i--) {
    if (recent5[i] === streakChar) streakLen++;
    else break;
  }

  let altCount = 0;
  for (let i = 1; i < recent5.length; i++) {
    if (recent5[i] !== recent5[i - 1]) altCount++;
  }
  const isAlt = altCount >= recent5.length - 2 && recent5.length >= 3;

  let trend = "無明顯趨勢";
  if (streakLen >= 3) {
    trend = streakChar === "B" ? `莊龍（連${streakLen}）` : `閒龍（連${streakLen}）`;
    if (streakChar === "B") adjB += 0.09;
    else adjP += 0.09;
  } else if (isAlt) {
    trend = "跳躍路";
    const last = nonTie[nonTie.length - 1];
    if (last === "B") adjP += 0.07;
    else adjB += 0.07;
  }

  const sum = adjB + adjP;
  adjB /= sum;
  adjP /= sum;

  const pick = adjB >= adjP ? "B" : "P";
  return {
    pick,
    probB: Math.round(adjB * 100),
    probP: Math.round(adjP * 100),
    trend,
    conf: Math.round(Math.max(adjB, adjP) * 100),
  };
}

function Bead({ r }) {
  const cfg = {
    B: { bg: COLORS.bankerBg, border: COLORS.banker, color: COLORS.banker },
    P: { bg: COLORS.playerBg, border: COLORS.player, color: COLORS.player },
    T: { bg: COLORS.tieBg, border: COLORS.tie, color: COLORS.tie },
  }[r];
  return (
    <div style={{
      width: 22, height: 22, borderRadius: "50%",
      background: cfg.bg, border: `1.5px solid ${cfg.border}`,
      color: cfg.color, fontSize: 10, fontWeight: 600,
      display: "flex", alignItems: "center", justifyContent: "center",
      flexShrink: 0,
    }}>{r}</div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div style={{
      background: COLORS.card, border: `0.5px solid ${COLORS.border}`,
      borderRadius: 10, padding: "12px 16px", textAlign: "center", flex: 1,
    }}>
      <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color, letterSpacing: 1 }}>{value}</div>
    </div>
  );
}

function ProbBar({ label, pct, color }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>
        <span>{label}</span><span style={{ color }}>{pct}%</span>
      </div>
      <div style={{ height: 6, background: COLORS.surface, borderRadius: 4, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: 4, transition: "width 0.4s ease" }} />
      </div>
    </div>
  );
}

export default function App() {
  const [history, setHistory] = useState([]);

  const add = useCallback((r) => setHistory((h) => [...h, r]), []);
  const undo = useCallback(() => setHistory((h) => h.slice(0, -1)), []);
  const reset = useCallback(() => setHistory([]), []);

  const cB = history.filter((x) => x === "B").length;
  const cP = history.filter((x) => x === "P").length;
  const cT = history.filter((x) => x === "T").length;
  const nonT = cB + cP;
  const pct = (n) => (nonT ? Math.round((n / nonT) * 100) : 0);
  const pred = predict(history);

  const predLabel = pred
    ? pred.pick === "B" ? "莊 (Banker)" : "閒 (Player)"
    : "—";
  const predColor = pred
    ? pred.pick === "B" ? COLORS.banker : COLORS.player
    : COLORS.muted;

  return (
    <div style={{
      minHeight: "100vh", background: COLORS.bg,
      fontFamily: "'Georgia', serif", color: COLORS.text,
      padding: "24px 16px", maxWidth: 480, margin: "0 auto",
    }}>
      {/* 標題 */}
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{
          display: "inline-block",
          background: "rgba(212,175,55,0.1)",
          border: "0.5px solid rgba(212,175,55,0.4)",
          borderRadius: 99, padding: "3px 14px",
          fontSize: 11, letterSpacing: 3, color: COLORS.banker,
          textTransform: "uppercase", marginBottom: 10,
        }}>SK VIP</div>
        <h1 style={{ fontSize: 30, fontWeight: 700, color: COLORS.banker, margin: 0, letterSpacing: 2 }}>
          百家預測
        </h1>
        <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 4 }}>AI 統計分析系統</div>
      </div>

      {/* 輸入按鈕 */}
      <div style={{ background: COLORS.surface, border: `0.5px solid ${COLORS.border}`, borderRadius: 14, padding: 16, marginBottom: 12 }}>
        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 10 }}>輸入本局結果</div>
        <div style={{ display: "flex", gap: 8 }}>
          {[
            { r: "B", label: "莊", sub: "Banker", color: COLORS.banker, bg: COLORS.bankerBg },
            { r: "P", label: "閒", sub: "Player", color: COLORS.player, bg: COLORS.playerBg },
            { r: "T", label: "和", sub: "Tie", color: COLORS.tie, bg: COLORS.tieBg },
          ].map(({ r, label, sub, color, bg }) => (
            <button key={r} onClick={() => add(r)} style={{
              flex: 1, padding: "14px 8px",
              background: bg, border: `1px solid ${color}`,
              borderRadius: 10, color, fontWeight: 700, fontSize: 18,
              cursor: "pointer", fontFamily: "inherit",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
            }}>
              <span>{label}</span>
              <span style={{ fontSize: 10, fontWeight: 400, opacity: 0.7 }}>{sub}</span>
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <button onClick={undo} disabled={!history.length} style={{
            flex: 1, padding: "8px", background: "transparent",
            border: `0.5px solid ${COLORS.border}`, borderRadius: 8,
            color: COLORS.muted, cursor: "pointer", fontSize: 13, fontFamily: "inherit",
            opacity: history.length ? 1 : 0.4,
          }}>← 撤銷</button>
          <button onClick={reset} disabled={!history.length} style={{
            flex: 1, padding: "8px", background: "transparent",
            border: `0.5px solid ${COLORS.border}`, borderRadius: 8,
            color: COLORS.muted, cursor: "pointer", fontSize: 13, fontFamily: "inherit",
            opacity: history.length ? 1 : 0.4,
          }}>清除全部</button>
        </div>
      </div>

      {/* 珠盤路 */}
      <div style={{ background: COLORS.surface, border: `0.5px solid ${COLORS.border}`, borderRadius: 14, padding: 16, marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={{ fontSize: 12, color: COLORS.muted }}>珠盤路</span>
          <span style={{ fontSize: 12, color: COLORS.muted }}>共 {history.length} 局</span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4, minHeight: 28 }}>
          {history.length === 0
            ? <span style={{ fontSize: 12, color: COLORS.muted }}>尚無記錄</span>
            : history.slice(-60).map((r, i) => <Bead key={i} r={r} />)
          }
        </div>
      </div>

      {/* 統計 */}
      <div style={{ background: COLORS.surface, border: `0.5px solid ${COLORS.border}`, borderRadius: 14, padding: 16, marginBottom: 12 }}>
        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 10 }}>統計數據</div>
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <StatCard label="莊" value={cB} color={COLORS.banker} />
          <StatCard label="閒" value={cP} color={COLORS.player} />
          <StatCard label="和" value={cT} color={COLORS.tie} />
        </div>
        <ProbBar label="莊勝率" pct={pct(cB)} color={COLORS.banker} />
        <ProbBar label="閒勝率" pct={pct(cP)} color={COLORS.player} />
      </div>

      {/* AI 預測 */}
      <div style={{ background: COLORS.surface, border: `0.5px solid ${COLORS.border}`, borderRadius: 14, padding: 16, marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 12 }}>SKVIP AI 預測</div>
        {!pred ? (
          <div style={{ textAlign: "center", color: COLORS.muted, padding: "16px 0", fontSize: 14 }}>
            請再輸入 {3 - history.length} 局以上啟動預測
          </div>
        ) : (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
              <div style={{
                width: 64, height: 64, borderRadius: "50%",
                background: pred.pick === "B" ? COLORS.bankerBg : COLORS.playerBg,
                border: `2px solid ${predColor}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 24, fontWeight: 800, color: predColor, flexShrink: 0,
              }}>{pred.pick}</div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 700, color: predColor }}>{predLabel}</div>
                <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>信心指數 {pred.conf}%</div>
                <div style={{
                  display: "inline-block", marginTop: 4, padding: "2px 10px",
                  background: COLORS.card, border: `0.5px solid ${COLORS.border}`,
                  borderRadius: 99, fontSize: 11, color: COLORS.muted,
                }}>{pred.trend}</div>
              </div>
            </div>
            <ProbBar label="莊機率" pct={pred.probB} color={COLORS.banker} />
            <ProbBar label="閒機率" pct={pred.probP} color={COLORS.player} />
          </>
        )}
      </div>

      {/* 頁尾 */}
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 13, color: COLORS.banker, letterSpacing: 2, marginBottom: 6 }}>SKVIP</div>
        <div style={{ fontSize: 11, color: COLORS.muted, lineHeight: 1.6 }}>
          本程式僅供娛樂參考。百家樂每局結果互相獨立，<br />無法真正預測。請理性娛樂，量力而為。
        </div>
      </div>
    </div>
  );
}
