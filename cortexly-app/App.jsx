import { useState, useEffect, useRef } from "react";

// ─── TOOLS CONFIG ────────────────────────────────────────────────────────────
const TOOLS = [
  {
    id: "business", icon: "🚀", label: "Business Ideas", color: "#FF6B35",
    accent: "#FF6B35", description: "Generate funded-worthy startup ideas",
    placeholder: "e.g. I love fitness and tech, have $500 to start...",
    inputLabel: "Your interests, skills or niche",
    systemPrompt: `You are a world-class startup advisor. Generate 3 unique, actionable, profitable business ideas based on the user's input. For each idea provide:
💡 Idea Name (catchy, memorable)
📋 One-sentence description
🎯 Target Market
💰 Revenue Model
🔥 Why it works right now
⚡ First step to start today
Be specific and beginner-friendly.`,
  },
  {
    id: "sidehustle", icon: "💸", label: "Side Hustles", color: "#00D4AA",
    accent: "#00D4AA", description: "Find side hustles that fit your life",
    placeholder: "e.g. I have 5 hrs/week, good at writing, want $500/mo...",
    inputLabel: "Your skills, time available & income goal",
    systemPrompt: `You are a side hustle expert. Generate 3 realistic, beginner-friendly side hustles. For each:
💸 Side Hustle Name
📝 What you do (plain English)
⏱️ Time needed per week
💵 Realistic monthly income range
🛠️ Tools/skills needed
🏁 How to land your first client this week
Be honest about effort. Focus on low/no investment required.`,
  },
  {
    id: "prompt", icon: "🧠", label: "AI Prompts", color: "#A855F7",
    accent: "#A855F7", description: "Craft powerful prompts for any AI tool",
    placeholder: "e.g. I want to write better cold emails for my agency...",
    inputLabel: "What do you want AI to help you with?",
    systemPrompt: `You are a prompt engineering expert. Create 3 powerful, ready-to-use prompts. For each:
🧠 Prompt Title
📋 The full prompt (copy-paste ready)
🎯 Best used with: (ChatGPT / Claude / Midjourney etc.)
💡 Pro tip to make it even better
Include role-setting, context, format instructions in each prompt.`,
  },
  {
    id: "tiktok", icon: "🎬", label: "TikTok Creator", color: "#FF2D55",
    accent: "#FF2D55", description: "Generate viral TikTok content ideas",
    placeholder: "e.g. I'm a fitness coach targeting women 25-35...",
    inputLabel: "Your niche, audience & content style",
    systemPrompt: `You are a viral TikTok strategist. Generate 3 high-potential video ideas. For each:
🎬 Video Hook (first 3 seconds — make it irresistible)
📱 Video Concept (step by step)
🎵 Audio/Sound Suggestion
🏷️ 5 Hashtags
📊 Why this will perform well
✏️ Caption template
Use current TikTok formats. Be niche-specific.`,
  },
  {
    id: "digital", icon: "📦", label: "Digital Products", color: "#FBBF24",
    accent: "#FBBF24", description: "Discover digital products to sell online",
    placeholder: "e.g. I'm a graphic designer who loves branding...",
    inputLabel: "Your skills, expertise or passion area",
    systemPrompt: `You are a digital product expert. Generate 3 product ideas to create and sell. For each:
📦 Product Name
📝 What's included (specific deliverables)
💰 Suggested price range
🛒 Where to sell it
⏰ Time to create (realistic)
🎯 Who buys this and why
🚀 One marketing idea for first sale
Focus on no-inventory, beginner-creatable products.`,
  },
];

const FREE_LIMIT = 3;
const STORAGE_KEY = "cortexly_usage";
const HISTORY_KEY = "cortexly_history";

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function getUsage() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
  catch { return {}; }
}
function saveUsage(u) { localStorage.setItem(STORAGE_KEY, JSON.stringify(u)); }
function getTotalUsage() { return Object.values(getUsage()).reduce((a, b) => a + b, 0); }
function getHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); }
  catch { return []; }
}
function saveHistory(h) { localStorage.setItem(HISTORY_KEY, JSON.stringify(h.slice(0, 20))); }

// ─── SUB-COMPONENTS ───────────────────────────────────────────────────────────
function LoadingDots({ color }) {
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
      {[0,1,2].map(i => (
        <div key={i} style={{
          width: 7, height: 7, borderRadius: "50%", background: color,
          animation: `ld 1.2s ease-in-out ${i*0.2}s infinite`,
        }} />
      ))}
    </div>
  );
}

function UsageBar({ used, accent }) {
  const pct = Math.min((used / FREE_LIMIT) * 100, 100);
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 11, color: "#444", fontFamily: "'DM Sans',sans-serif", letterSpacing: "1px" }}>
          FREE USES
        </span>
        <span style={{ fontSize: 11, fontFamily: "'Syne',sans-serif", fontWeight: 700,
          color: used >= FREE_LIMIT ? "#ff4444" : accent }}>
          {used}/{FREE_LIMIT}
        </span>
      </div>
      <div style={{ height: 3, background: "#1a1a1a", borderRadius: 4, overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${pct}%`,
          background: used >= FREE_LIMIT ? "#ff4444" : accent,
          borderRadius: 4, transition: "width 0.4s ease",
        }} />
      </div>
    </div>
  );
}

function PaywallModal({ tool, onClose, onUnlock }) {
  const [hover, setHover] = useState(null);
  const plans = [
    { id: "lifetime", label: "Lifetime", price: "$17", sub: "One-time payment", badge: "BEST VALUE", color: "#FBBF24" },
    { id: "monthly", label: "Monthly", price: "$7/mo", sub: "Cancel anytime", badge: null, color: "#A855F7" },
  ];
  return (
    <div style={{
      position: "fixed", inset: 0, background: "#000000cc", zIndex: 1000,
      display: "flex", alignItems: "flex-end", justifyContent: "center",
      backdropFilter: "blur(8px)",
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#0e0e0e", border: "1px solid #222", borderRadius: "24px 24px 0 0",
        padding: "28px 24px 40px", width: "100%", maxWidth: 420,
        animation: "slideUp 0.35s cubic-bezier(0.34,1.56,0.64,1)",
      }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>✨</div>
          <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: 24,
            color: "#fff", letterSpacing: "-1px", marginBottom: 6 }}>
            Unlock Unlimited Access
          </div>
          <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "#555", lineHeight: 1.5 }}>
            You've used your {FREE_LIMIT} free generations.<br />Upgrade to keep building.
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
          {plans.map(p => (
            <button key={p.id}
              onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)}
              onClick={() => onUnlock(p.id)}
              style={{
                background: hover === p.id ? "#161616" : "#111",
                border: `1px solid ${hover === p.id ? p.color : "#222"}`,
                borderRadius: 14, padding: "16px 18px", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "space-between",
                transition: "all 0.2s",
              }}>
              <div style={{ textAlign: "left" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800,
                    fontSize: 15, color: "#fff" }}>{p.label}</span>
                  {p.badge && (
                    <span style={{ background: p.color + "22", color: p.color,
                      fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 9,
                      padding: "2px 7px", borderRadius: 6, letterSpacing: "0.5px" }}>
                      {p.badge}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 11, color: "#444", fontFamily: "'DM Sans',sans-serif", marginTop: 2 }}>
                  {p.sub}
                </div>
              </div>
              <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900,
                fontSize: 18, color: p.color }}>{p.price}</span>
            </button>
          ))}
        </div>

        <div style={{ display: "flex", justifyContent: "center", gap: 20, marginBottom: 16 }}>
          {["🔒 Secure", "⚡ Instant", "💬 Support"].map(f => (
            <span key={f} style={{ fontSize: 11, color: "#333", fontFamily: "'DM Sans',sans-serif" }}>{f}</span>
          ))}
        </div>

        <button onClick={onClose} style={{
          width: "100%", background: "transparent", border: "none",
          color: "#333", fontSize: 13, fontFamily: "'DM Sans',sans-serif",
          cursor: "pointer", padding: "8px",
        }}>
          Maybe later
        </button>
      </div>
    </div>
  );
}

function ResultBlock({ text, accentColor }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const lines = text.split("\n");
  return (
    <div style={{ background: "#0e0e0e", border: "1px solid #1a1a1a",
      borderRadius: 16, padding: "18px 16px", position: "relative" }}>
      <div style={{ paddingRight: 40 }}>
        {lines.map((line, i) => {
          if (!line.trim()) return <div key={i} style={{ height: 8 }} />;
          const isHead = /^[💡📋🎯💰🔥⚡💸⏱️💵🛠️🏁🧠📦🎬🎵🏷️📊✏️⏰🚀🛒📝]/u.test(line);
          return (
            <div key={i} style={{
              fontFamily: "'DM Sans',sans-serif",
              fontSize: isHead ? 13.5 : 13, fontWeight: isHead ? 700 : 400,
              color: isHead ? "#fff" : "#888", lineHeight: 1.7,
              marginBottom: isHead ? 2 : 1,
            }}>{line}</div>
          );
        })}
      </div>
      <button onClick={copy} style={{
        position: "absolute", top: 14, right: 14,
        background: copied ? accentColor + "22" : "#161616",
        border: `1px solid ${copied ? accentColor : "#2a2a2a"}`,
        borderRadius: 8, color: copied ? accentColor : "#555",
        fontSize: 11, fontFamily: "'DM Sans',sans-serif", fontWeight: 600,
        padding: "4px 10px", cursor: "pointer", transition: "all 0.2s",
      }}>{copied ? "✓" : "Copy"}</button>
    </div>
  );
}

// ─── SCREENS ──────────────────────────────────────────────────────────────────
function HomeScreen({ onSelect, totalUsed, isPro }) {
  return (
    <div style={{ padding: "0 20px 100px", animation: "fadeUp 0.4s ease" }}>
      {/* Header */}
      <div style={{ paddingTop: 52, paddingBottom: 28, textAlign: "center" }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          background: "#111", border: "1px solid #1e1e1e",
          borderRadius: 100, padding: "5px 14px", marginBottom: 20,
        }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#00D4AA",
            animation: "pulse 2s infinite" }} />
          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: "#555",
            letterSpacing: "0.5px" }}>
            {isPro ? "PRO · UNLIMITED" : `${FREE_LIMIT - totalUsed} FREE USES LEFT`}
          </span>
        </div>
        <div style={{
          fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: 44,
          letterSpacing: "-2.5px", lineHeight: 1, marginBottom: 10,
          background: "linear-gradient(135deg, #fff 20%, #555 100%)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        }}>CORTEXLY</div>
        <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "#444",
          lineHeight: 1.6, maxWidth: 240, margin: "0 auto" }}>
          Your AI co-founder for ideas, income & content
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 24 }}>
        {[["5", "AI Tools"], ["∞", "Ideas"], ["$0", "To Start"]].map(([n, l]) => (
          <div key={l} style={{ background: "#0e0e0e", border: "1px solid #161616",
            borderRadius: 14, padding: "14px 8px", textAlign: "center" }}>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900,
              fontSize: 22, color: "#fff", letterSpacing: "-1px" }}>{n}</div>
            <div style={{ fontSize: 10, color: "#333", fontFamily: "'DM Sans',sans-serif",
              marginTop: 2 }}>{l}</div>
          </div>
        ))}
      </div>

      {/* Tool cards */}
      <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 10,
        color: "#2a2a2a", letterSpacing: "2px", marginBottom: 10 }}>
        CHOOSE A TOOL
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {TOOLS.map((t, i) => <ToolCard key={t.id} tool={t} onClick={onSelect} delay={i * 80} />)}
      </div>

      <div style={{ textAlign: "center", marginTop: 32, fontSize: 10,
        color: "#1e1e1e", fontFamily: "'DM Sans',sans-serif" }}>
        CORTEXLY v1.0 · Powered by Claude AI
      </div>
    </div>
  );
}

function ToolCard({ tool, onClick, delay }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={() => onClick(tool)}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        background: hov ? "#111" : "#0a0a0a",
        border: `1px solid ${hov ? tool.accent + "66" : "#161616"}`,
        borderRadius: 18, padding: "18px 16px", cursor: "pointer",
        textAlign: "left", width: "100%",
        transition: "all 0.22s ease",
        transform: hov ? "translateY(-2px)" : "none",
        boxShadow: hov ? `0 8px 32px ${tool.accent}18` : "none",
        animation: `fadeUp 0.4s ease ${delay}ms both`,
        display: "flex", alignItems: "center", gap: 14,
      }}>
      <div style={{ fontSize: 28, flexShrink: 0 }}>{tool.icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 15,
          color: hov ? tool.accent : "#ddd", letterSpacing: "-0.3px", marginBottom: 2 }}>
          {tool.label}
        </div>
        <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: "#444",
          lineHeight: 1.4 }}>{tool.description}</div>
      </div>
      <div style={{ color: "#2a2a2a", fontSize: 16, flexShrink: 0 }}>›</div>
    </button>
  );
}

function ToolScreen({ tool, onBack, isPro, onNeedUpgrade }) {
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const resultRef = useRef(null);

  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [result]);

  const generate = async () => {
    if (!input.trim()) { setError("Add some details to get better results ✨"); return; }
    const usage = getUsage();
    const total = Object.values(usage).reduce((a, b) => a + b, 0);
    if (!isPro && total >= FREE_LIMIT) { onNeedUpgrade(); return; }

    setError(""); setLoading(true); setResult("");

    try {
      // Call via proxy endpoint (or directly for dev)
      const endpoint = window.CORTEXLY_API || "https://api.anthropic.com/v1/messages";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: tool.systemPrompt,
          messages: [{ role: "user", content: input }],
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      const text = data.content?.map(c => c.text || "").join("\n") || "";
      setResult(text);

      // Save usage
      const u = getUsage();
      u[tool.id] = (u[tool.id] || 0) + 1;
      saveUsage(u);

      // Save history
      const h = getHistory();
      h.unshift({ tool: tool.label, icon: tool.icon, input, result: text,
        time: new Date().toISOString() });
      saveHistory(h);
    } catch (e) {
      setError("Something went wrong — please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toolUsed = getUsage()[tool.id] || 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh",
      animation: "fadeUp 0.3s ease" }}>
      {/* Top bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 12,
        padding: "52px 20px 18px", borderBottom: "1px solid #0e0e0e" }}>
        <button onClick={onBack} style={{
          background: "#111", border: "1px solid #1e1e1e", borderRadius: 10,
          color: "#666", fontSize: 16, width: 36, height: 36, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>←</button>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 17,
            color: "#fff", display: "flex", alignItems: "center", gap: 7 }}>
            <span>{tool.icon}</span><span>{tool.label}</span>
          </div>
          <div style={{ fontSize: 11, color: "#333", fontFamily: "'DM Sans',sans-serif" }}>
            {tool.description}
          </div>
        </div>
        {!isPro && (
          <div style={{ background: "#111", border: "1px solid #1e1e1e",
            borderRadius: 8, padding: "4px 10px" }}>
            <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800,
              fontSize: 11, color: getTotalUsage() >= FREE_LIMIT ? "#ff4444" : tool.accent }}>
              {Math.max(FREE_LIMIT - getTotalUsage(), 0)} left
            </span>
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{ padding: "20px 20px 0" }}>
        <label style={{ display: "block", fontFamily: "'Syne',sans-serif", fontWeight: 800,
          fontSize: 10, color: "#333", letterSpacing: "1.5px", marginBottom: 8 }}>
          {tool.inputLabel.toUpperCase()}
        </label>
        <div style={{ background: "#0e0e0e",
          border: `1px solid ${input.length > 0 ? tool.accent + "44" : "#1a1a1a"}`,
          borderRadius: 14, padding: "14px 16px", transition: "border-color 0.2s" }}>
          <textarea value={input} onChange={e => setInput(e.target.value)}
            placeholder={tool.placeholder} rows={4}
            style={{ width: "100%", background: "transparent", border: "none",
              color: "#ccc", fontFamily: "'DM Sans',sans-serif", fontSize: 14,
              lineHeight: 1.6, resize: "none", caretColor: tool.accent, outline: "none" }}
          />
        </div>
        {error && <div style={{ marginTop: 8, fontSize: 12, color: "#ff4444",
          fontFamily: "'DM Sans',sans-serif" }}>{error}</div>}

        <button onClick={generate} disabled={loading} style={{
          width: "100%", marginTop: 12, padding: "15px",
          background: loading ? "#0e0e0e" : `linear-gradient(135deg, ${tool.accent}, ${tool.accent}aa)`,
          border: `1px solid ${tool.accent}33`, borderRadius: 13,
          color: loading ? tool.accent : "#000",
          fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: 14,
          cursor: loading ? "default" : "pointer", transition: "all 0.2s",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
          letterSpacing: "0.3px",
        }}>
          {loading
            ? <><LoadingDots color={tool.accent} /><span style={{ color: tool.accent }}>Generating...</span></>
            : `✨ Generate ${tool.label}`}
        </button>
      </div>

      {/* Result */}
      {result && (
        <div ref={resultRef} style={{ padding: "20px 20px 48px", animation: "fadeUp 0.4s ease" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <div style={{ width: 3, height: 3, borderRadius: "50%", background: tool.accent }} />
            <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800,
              fontSize: 10, color: "#333", letterSpacing: "1.5px" }}>YOUR RESULTS</span>
          </div>
          <ResultBlock text={result} accentColor={tool.accent} />
          <button onClick={() => { setResult(""); setInput(""); }} style={{
            width: "100%", marginTop: 10, padding: "12px",
            background: "transparent", border: "1px solid #161616",
            borderRadius: 11, color: "#333", fontFamily: "'DM Sans',sans-serif",
            fontWeight: 600, fontSize: 12, cursor: "pointer",
          }}>↺ Start Over</button>
        </div>
      )}
    </div>
  );
}

function HistoryScreen({ onBack }) {
  const history = getHistory();
  return (
    <div style={{ padding: "52px 20px 48px", animation: "fadeUp 0.3s ease" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <button onClick={onBack} style={{ background: "#111", border: "1px solid #1e1e1e",
          borderRadius: 10, color: "#666", fontSize: 16, width: 36, height: 36,
          cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>←</button>
        <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: 20,
          color: "#fff", letterSpacing: "-1px" }}>History</div>
      </div>
      {history.length === 0
        ? <div style={{ textAlign: "center", color: "#333", fontFamily: "'DM Sans',sans-serif",
            fontSize: 14, paddingTop: 60 }}>No history yet. Generate something!</div>
        : history.map((h, i) => (
          <div key={i} style={{ background: "#0e0e0e", border: "1px solid #161616",
            borderRadius: 14, padding: "14px 16px", marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 18 }}>{h.icon}</span>
              <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800,
                fontSize: 13, color: "#fff" }}>{h.tool}</span>
              <span style={{ marginLeft: "auto", fontFamily: "'DM Sans',sans-serif",
                fontSize: 10, color: "#333" }}>{new Date(h.time).toLocaleDateString()}</span>
            </div>
            <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12,
              color: "#555", marginBottom: 8, fontStyle: "italic" }}>
              "{h.input.slice(0, 80)}{h.input.length > 80 ? "..." : ""}"
            </div>
            <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12,
              color: "#444", lineHeight: 1.5 }}>{h.result.slice(0, 200)}...</div>
          </div>
        ))}
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("home");
  const [activeTool, setActiveTool] = useState(null);
  const [showPaywall, setShowPaywall] = useState(false);
  const [isPro, setIsPro] = useState(() => localStorage.getItem("cortexly_pro") === "true");

  const totalUsed = getTotalUsage();

  const handleUnlock = (plan) => {
    // In production: integrate Stripe here
    // For demo: just unlock
    alert(`Redirecting to checkout for ${plan} plan...\n\n(Integrate Stripe here)`);
  };

  const demoUnlock = () => {
    setIsPro(true);
    localStorage.setItem("cortexly_pro", "true");
    setShowPaywall(false);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #080808; }
        textarea { resize: none; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes slideUp { from { opacity:0; transform:translateY(40px); } to { opacity:1; transform:translateY(0); } }
        @keyframes ld { 0%,60%,100% { transform:translateY(0); opacity:.3; } 30% { transform:translateY(-7px); opacity:1; } }
        @keyframes pulse { 0%,100% { opacity:.4; } 50% { opacity:1; } }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: #222; border-radius: 4px; }
      `}</style>

      {/* Ambient */}
      <div style={{ position: "fixed", top: -100, left: "50%", transform: "translateX(-50%)",
        width: 500, height: 250, pointerEvents: "none", zIndex: 0,
        background: `radial-gradient(ellipse, ${activeTool ? activeTool.accent + "15" : "#FF6B3515"} 0%, transparent 70%)`,
        transition: "background 0.5s",
      }} />

      <div style={{ width: "100%", maxWidth: 420, minHeight: "100vh",
        background: "#080808", margin: "0 auto", position: "relative", zIndex: 1,
        overflowX: "hidden" }}>

        {screen === "home" && (
          <>
            <HomeScreen
              onSelect={t => { setActiveTool(t); setScreen("tool"); }}
              totalUsed={totalUsed}
              isPro={isPro}
            />
            {/* Bottom nav */}
            <div style={{ position: "fixed", bottom: 0, left: "50%",
              transform: "translateX(-50%)", width: "100%", maxWidth: 420,
              background: "#080808ee", backdropFilter: "blur(20px)",
              borderTop: "1px solid #0e0e0e", padding: "12px 20px 28px",
              display: "flex", justifyContent: "space-around", zIndex: 100 }}>
              {[["🏠", "Home", "home"], ["📋", "History", "history"]].map(([ic, lb, sc]) => (
                <button key={sc} onClick={() => setScreen(sc)} style={{
                  background: "transparent", border: "none", cursor: "pointer",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                }}>
                  <span style={{ fontSize: 18 }}>{ic}</span>
                  <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10,
                    color: screen === sc ? "#fff" : "#333", fontWeight: 600,
                    letterSpacing: "0.5px" }}>{lb}</span>
                </button>
              ))}
              <button onClick={() => !isPro && setShowPaywall(true)} style={{
                background: "transparent", border: "none", cursor: "pointer",
                display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
              }}>
                <span style={{ fontSize: 18 }}>{isPro ? "⭐" : "🔓"}</span>
                <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10,
                  color: isPro ? "#FBBF24" : "#333", fontWeight: 600,
                  letterSpacing: "0.5px" }}>{isPro ? "Pro" : "Upgrade"}</span>
              </button>
            </div>
          </>
        )}

        {screen === "tool" && activeTool && (
          <ToolScreen
            tool={activeTool}
            onBack={() => { setScreen("home"); setActiveTool(null); }}
            isPro={isPro}
            onNeedUpgrade={() => setShowPaywall(true)}
          />
        )}

        {screen === "history" && (
          <HistoryScreen onBack={() => setScreen("home")} />
        )}

        {showPaywall && (
          <PaywallModal
            tool={activeTool}
            onClose={() => setShowPaywall(false)}
            onUnlock={handleUnlock}
          />
        )}

        {/* Dev unlock banner */}
        {!isPro && (
          <div onClick={demoUnlock} style={{
            position: "fixed", bottom: 80, right: 16, background: "#111",
            border: "1px solid #222", borderRadius: 10, padding: "6px 12px",
            cursor: "pointer", zIndex: 200,
          }}>
            <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, color: "#444" }}>
              [DEV] Unlock Pro
            </span>
          </div>
        )}
      </div>
    </>
  );
}
