import { Route, Switch } from "wouter";
import { Suspense, lazy, useState, useEffect, useCallback } from "react";
import { ErrorBoundary } from "./components/error-boundary";
import { Provider } from "./components/provider";
import { I18nProvider } from "./lib/i18n";
import { ProtectedRoute } from "./components/protected-route";
import { OfflineBanner } from "./components/offline-banner";
import { AIChatWidget } from "./components/ai-chat-widget";
// import { AgentFeedback } from "@runablehq/website-runtime"; // disabled for debug

// Pages — lazy loaded for code splitting
const Landing = lazy(() => import("./pages/index"));
const SignIn = lazy(() => import("./pages/sign-in"));
const SignUp = lazy(() => import("./pages/sign-up"));
const Dashboard = lazy(() => import("./pages/dashboard"));
const PlayersPage = lazy(() => import("./pages/players/index"));
const PlayerDetail = lazy(() => import("./pages/players/[id]"));
const NewPlayer = lazy(() => import("./pages/players/new"));
const EditPlayer = lazy(() => import("./pages/players/edit"));
const MatchesPage = lazy(() => import("./pages/matches/index"));
const MatchDetail = lazy(() => import("./pages/matches/[id]"));
const NewMatch = lazy(() => import("./pages/matches/new"));
const Watchlist = lazy(() => import("./pages/watchlist"));
const Settings = lazy(() => import("./pages/settings"));
const Pricing = lazy(() => import("./pages/pricing"));
const NotFound = lazy(() => import("./pages/not-found"));
const Offline = lazy(() => import("./pages/offline"));
const ReportsPage = lazy(() => import("./pages/reports/index"));
const NewReport = lazy(() => import("./pages/reports/new"));
const ReportDetail = lazy(() => import("./pages/reports/[id]"));
const SharedReport = lazy(() => import("./pages/reports/shared"));
const DemoPage = lazy(() => import("./pages/demo"));
const SharedPlayer = lazy(() => import("./pages/share/player/[token]"));
const AdminUsers = lazy(() => import("./pages/admin/users"));
const CoachesPage = lazy(() => import("./pages/coaches/index"));
const AssistantPage = lazy(() => import("./pages/assistant"));
const ComparePage = lazy(() => import("./pages/compare"));
const MapPage = lazy(() => import("./pages/map"));

// ── Scouting Quotes ──
const SCOUT_QUOTES = [
  "Il campo non mente mai.",
  "Lo vedi al primo controllo se ha qualcosa.",
  "Un buon scout non guarda il pallone. Guarda chi si muove senza.",
  "Il talento si vede in un istante. Il carattere si scopre in novanta minuti.",
  "Non cercare il giocatore perfetto. Cerca quello che manca alla squadra.",
  "I numeri raccontano una storia. L\u2019occhio dello scout la interpreta.",
  "Osservare \u00E8 un\u2019arte. Valutare \u00E8 una scienza.",
  "Chi guarda la partita vede il gol. Chi osserva vede il movimento prima.",
  "Ogni dettaglio conta. Ogni dettaglio racconta.",
  "La differenza tra un buono e un campione \u00E8 nei cinque metri senza palla.",
  "Se devi spiegare perch\u00E9 \u00E8 forte, probabilmente non lo \u00E8 abbastanza.",
  "Non giudicare un giocatore da una partita. Ma da quella partita capisci molto.",
];

function FMSplashScreen({ onDone }: { onDone: () => void }) {
  // phases:
  // 0 = enter (logo + quote + bouncing ball)
  // 1 = showing quotes
  // 2 = goal sequence (porta + tiro)
  // 3 = net bulge (traversa poi gol)
  // 4 = esultanza
  // 5 = fade out
  const [phase, setPhase] = useState(0);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [quoteFade, setQuoteFade] = useState(false);
  const [ballPos, setBallPos] = useState({ x: 50, y: 72 }); // % of container
  const [ballBounce, setBallBounce] = useState(0); // bounce tick
  const [showGoal, setShowGoal] = useState(false);
  const [goalFlash, setGoalFlash] = useState(false);
  const [netBulge, setNetBulge] = useState(false);
  const [showExult, setShowExult] = useState(false);
  const [exitFade, setExitFade] = useState(false);

  const [selectedQuotes] = useState(() => {
    const shuffled = [...SCOUT_QUOTES].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 3);
  });

  useEffect(() => {
    // Phase 0→1: logo enters
    const t1 = setTimeout(() => setPhase(1), 300);
    // Quote rotation
    const t2 = setTimeout(() => { setQuoteFade(true); }, 1300);
    const t3 = setTimeout(() => { setQuoteIndex(1); setQuoteFade(false); }, 1600);
    const t4 = setTimeout(() => { setQuoteFade(true); }, 2600);
    const t5 = setTimeout(() => { setQuoteIndex(2); setQuoteFade(false); }, 2900);
    // Phase 2: show goal scene
    const t6 = setTimeout(() => { setPhase(2); setShowGoal(true); }, 3600);
    // Ball shoots toward goal (top-center, slightly right = traversa spot)
    const t7 = setTimeout(() => { setBallPos({ x: 52, y: 22 }); }, 3900);
    // Traversa flash
    const t8 = setTimeout(() => { setGoalFlash(true); }, 4350);
    const t9 = setTimeout(() => { setGoalFlash(false); }, 4550);
    // Ball drops into net
    const t10 = setTimeout(() => { setBallPos({ x: 51, y: 30 }); setNetBulge(true); }, 4600);
    // GOL!
    const t11 = setTimeout(() => { setPhase(3); setShowExult(true); }, 5000);
    // Fade out
    const t12 = setTimeout(() => { setExitFade(true); }, 5800);
    const t13 = setTimeout(() => onDone(), 6500);
    return () => { [t1,t2,t3,t4,t5,t6,t7,t8,t9,t10,t11,t12,t13].forEach(clearTimeout); };
  }, [onDone]);

  // Ball bounce animation tick (only during phases 0-1)
  useEffect(() => {
    if (phase >= 2) return;
    const interval = setInterval(() => setBallBounce((b) => b + 1), 600);
    return () => clearInterval(interval);
  }, [phase]);

  // bouncing ball Y offset: alternates 0 and -18px
  const bounceDelta = (ballBounce % 2 === 0) ? 0 : -18;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 9999,
      background: "#07070e",
      display: "flex", alignItems: "center", justifyContent: "center",
      flexDirection: "column",
      overflow: "hidden",
      opacity: exitFade ? 0 : 1,
      transition: "opacity 0.7s ease-out",
    }}>
      {/* Diagonal lime stripes bg */}
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: 0.04 }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} style={{
            position: "absolute", top: -100, left: `${i * 9 - 10}%`,
            width: "3%", height: "200%", background: "#a3e635",
            transform: "rotate(25deg)", transformOrigin: "center",
          }} />
        ))}
      </div>

      {/* Lime glow orb */}
      <div style={{
        position: "absolute", width: 320, height: 320, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(163,230,53,0.12) 0%, transparent 70%)",
        top: "50%", left: "50%", transform: "translate(-50%, -50%)",
        filter: "blur(40px)", animation: "pulseGlow 3s ease-in-out infinite",
      }} />

      {/* Grain */}
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.12, pointerEvents: "none" }}>
        <filter id="splashGrain">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#splashGrain)" />
      </svg>

      {/* Top accent */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 3,
        background: "linear-gradient(90deg, transparent, #a3e635, transparent)",
        opacity: phase >= 1 ? 1 : 0, transition: "opacity 0.8s ease",
      }} />

      {/* ── GOAL FLASH overlay ── */}
      {goalFlash && (
        <div style={{
          position: "absolute", inset: 0, zIndex: 50,
          background: "rgba(163,230,53,0.18)",
          animation: "goalFlashAnim 0.2s ease-out",
        }} />
      )}

      {/* ── MAIN CONTENT ── */}
      <div style={{
        position: "relative", zIndex: 10,
        display: "flex", flexDirection: "column", alignItems: "center",
        width: "min(90vw, 480px)", padding: "0 20px",
        textAlign: "center", gap: 20,
      }}>

        {/* Logo */}
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          opacity: phase >= 1 ? 1 : 0,
          transform: phase >= 1 ? "translateY(0)" : "translateY(15px)",
          transition: "all 0.7s cubic-bezier(0.16, 1, 0.3, 1)",
        }}>
          <svg width="34" height="38" viewBox="0 0 40 44" fill="none">
            <path d="M20 2L4 8V22C4 31.4 11.2 40.2 20 42C28.8 40.2 36 31.4 36 22V8L20 2Z" fill="#0d0d1a" stroke="#a3e635" strokeWidth="1.5" />
            <text x="20" y="27" textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" fontSize="14" fill="#a3e635" letterSpacing="-0.5">T</text>
          </svg>
          <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 28, fontWeight: 800, letterSpacing: "0.12em", color: "#f8fafc" }}>
            T-SCOUT<span style={{ color: "#a3e635" }}>ID</span>
          </span>
        </div>

        {/* Divider */}
        <div style={{
          width: 56, height: 1, background: "#a3e635",
          opacity: phase >= 1 ? 0.55 : 0,
          transition: "opacity 0.8s ease 0.2s",
        }} />

        {/* Quote (hidden during goal phase) */}
        {phase < 2 && (
          <div style={{
            minHeight: 76, display: "flex", alignItems: "center", justifyContent: "center",
            opacity: phase >= 1 ? 1 : 0, transition: "opacity 0.6s ease 0.2s",
          }}>
            <p style={{
              fontFamily: "'Barlow Condensed', sans-serif",
              fontSize: "clamp(16px, 4.5vw, 22px)", fontWeight: 600, fontStyle: "italic",
              color: "#a3e635", lineHeight: 1.45, letterSpacing: "0.02em", margin: 0,
              textShadow: "0 0 40px rgba(163,230,53,0.25)",
              opacity: quoteFade ? 0 : 1,
              transform: quoteFade ? "translateY(-8px)" : "translateY(0)",
              transition: "all 0.3s ease",
            }}>
              &ldquo;{selectedQuotes[quoteIndex]}&rdquo;
            </p>
          </div>
        )}

        {/* ── GOAL SCENE ── */}
        {showGoal && (
          <div style={{
            position: "relative", width: "min(88vw, 380px)", margin: "0 auto",
            opacity: phase >= 2 ? 1 : 0,
            transition: "opacity 0.4s ease",
          }}>
            {/* Goal post SVG */}
            <svg viewBox="0 0 380 180" style={{ width: "100%", display: "block" }}>
              {/* Field grass hint */}
              <rect x="0" y="150" width="380" height="30" fill="#0f1f0a" rx="2" />
              {/* Net lines */}
              {Array.from({ length: 9 }).map((_, i) => (
                <line key={`v${i}`} x1={40 + i * 33} y1="20" x2={40 + i * 33} y2="150"
                  stroke="#1a2a1a" strokeWidth="1" />
              ))}
              {Array.from({ length: 7 }).map((_, i) => (
                <line key={`h${i}`} x1="40" y1={20 + i * 21} x2="340" y2={20 + i * 21}
                  stroke="#1a2a1a" strokeWidth="1" />
              ))}
              {/* Net bulge when gol */}
              {netBulge && (
                <ellipse cx="191" cy="88" rx="58" ry="36"
                  fill="rgba(163,230,53,0.08)" stroke="#a3e635" strokeWidth="0.5" opacity="0.6" />
              )}
              {/* Posts */}
              <rect x="36" y="16" width="6" height="138" fill="#e2e8f0" rx="3" />
              <rect x="338" y="16" width="6" height="138" fill="#e2e8f0" rx="3" />
              {/* Crossbar */}
              <rect x="36" y="14" width="308" height="7" fill="#e2e8f0" rx="3" />
              {/* Traversa flash */}
              {goalFlash && (
                <rect x="36" y="14" width="308" height="7" fill="#a3e635" rx="3" opacity="0.9" />
              )}
              {/* Shadow on ground */}
              <ellipse cx="191" cy="156" rx="30" ry="5" fill="rgba(0,0,0,0.4)" />
            </svg>

            {/* Ball — absolutely positioned over the SVG */}
            <div style={{
              position: "absolute",
              left: `${ballPos.x}%`,
              top: phase < 2 ? `${72 + bounceDelta}%` : `${ballPos.y}%`,
              transform: "translate(-50%, -50%)",
              transition: phase >= 2
                ? "left 0.45s cubic-bezier(0.25,0.46,0.45,0.94), top 0.45s cubic-bezier(0.25,0.46,0.45,0.94)"
                : `top ${bounceDelta !== 0 ? "0.25s" : "0.35s"} cubic-bezier(0.33,0,0.66,0) `,
              width: 28, height: 28,
            }}>
              <svg viewBox="0 0 28 28" width="28" height="28">
                <circle cx="14" cy="14" r="13" fill="#f8fafc" stroke="#1a1a2e" strokeWidth="1" />
                {/* Pentagon patches */}
                <polygon points="14,4 18,8 16,13 12,13 10,8" fill="#1a1a2e" />
                <polygon points="4,10 8,8 10,13 7,17 3,15" fill="#1a1a2e" />
                <polygon points="24,10 20,8 18,13 21,17 25,15" fill="#1a1a2e" />
                <polygon points="7,22 7,17 12,16 14,20 11,24" fill="#1a1a2e" />
                <polygon points="21,22 21,17 16,16 14,20 17,24" fill="#1a1a2e" />
              </svg>
            </div>
          </div>
        )}

        {/* ── ESULTANZA / GOL text ── */}
        {showExult && (
          <div style={{
            opacity: showExult ? 1 : 0,
            transform: showExult ? "scale(1)" : "scale(0.7)",
            transition: "all 0.35s cubic-bezier(0.16,1,0.3,1)",
            textAlign: "center",
          }}>
            <div style={{
              fontFamily: "'Barlow Condensed', sans-serif",
              fontSize: "clamp(44px, 14vw, 72px)",
              fontWeight: 900, letterSpacing: "0.06em",
              color: "#a3e635",
              textShadow: "0 0 40px rgba(163,230,53,0.6), 0 0 80px rgba(163,230,53,0.3)",
              lineHeight: 1, marginBottom: 6,
              animation: "goalBounce 0.4s cubic-bezier(0.16,1,0.3,1)",
            }}>
              GOL!
            </div>
            <div style={{
              fontFamily: "'Barlow Condensed', sans-serif",
              fontSize: 13, letterSpacing: "0.18em", color: "#64748b",
              textTransform: "uppercase",
            }}>
              Bentornato in campo
            </div>
          </div>
        )}

        {/* ── Loading bar (phase 0-1 only) ── */}
        {phase < 2 && (
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            opacity: phase >= 1 ? 1 : 0,
            transition: "opacity 0.6s ease 0.5s",
          }}>
            {/* Bouncing ball loader instead of flat bar */}
            <div style={{ display: "flex", gap: 5, alignItems: "flex-end", height: 20 }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{
                  width: 7, height: 7, borderRadius: "50%", background: "#a3e635",
                  animation: `ballBounceLoader 0.8s ease-in-out ${i * 0.15}s infinite alternate`,
                }} />
              ))}
            </div>
            <span style={{
              fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
              color: "#64748b", letterSpacing: "0.12em",
            }}>
              Osservando
            </span>
          </div>
        )}
      </div>

      {/* ── FIRMA ── */}
      <div style={{
        position: "absolute", bottom: 20, left: 0, right: 0,
        textAlign: "center",
        opacity: phase >= 1 ? 1 : 0,
        transition: "opacity 1s ease 0.8s",
      }}>
        <span style={{
          fontFamily: "'Barlow Condensed', sans-serif",
          fontSize: 11, letterSpacing: "0.18em",
          color: "#334155",
          textTransform: "uppercase",
        }}>
          Ideato e creato da <span style={{ color: "#475569", fontWeight: 700 }}>Monterossi Tommaso</span>
        </span>
      </div>

      {/* Bottom accent */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0, height: 3,
        background: "linear-gradient(90deg, transparent, #a3e635, transparent)",
        opacity: phase >= 1 ? 0.5 : 0, transition: "opacity 0.8s ease",
      }} />

      <style>{`
        @keyframes pulseGlow {
          0%, 100% { opacity: 0.7; transform: translate(-50%, -50%) scale(1); }
          50% { opacity: 1; transform: translate(-50%, -50%) scale(1.15); }
        }
        @keyframes ballBounceLoader {
          from { transform: translateY(0); opacity: 0.5; }
          to { transform: translateY(-12px); opacity: 1; }
        }
        @keyframes goalBounce {
          0% { transform: scale(0.6); opacity: 0; }
          60% { transform: scale(1.12); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes goalFlashAnim {
          0% { opacity: 0.18; }
          100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}


function SplashScreen() {
  return (
    <div style={{
      minHeight: "100vh", background: "#07070e",
      display: "flex", alignItems: "center", justifyContent: "center",
      flexDirection: "column", gap: 32, position: "relative",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <svg width="36" height="40" viewBox="0 0 40 44" fill="none">
          <path d="M20 2L4 8V22C4 31.4 11.2 40.2 20 42C28.8 40.2 36 31.4 36 22V8L20 2Z" fill="#0d0d1a" stroke="#a3e635" strokeWidth="1.5" />
          <text x="20" y="27" textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" fontSize="14" fill="#a3e635" letterSpacing="-0.5">T</text>
        </svg>
        <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 26, fontWeight: 700, letterSpacing: "0.12em", color: "#f8fafc" }}>
          T-SCOUT<span style={{ color: "#a3e635" }}>ID</span>
        </span>
      </div>
      <div style={{ display: "flex", gap: 5, alignItems: "flex-end", height: 20 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{
            width: 7, height: 7, borderRadius: "50%", background: "#a3e635",
            animation: `ballBounceLoader 0.8s ease-in-out ${i * 0.15}s infinite alternate`,
          }} />
        ))}
      </div>
      <div style={{ position: "absolute", bottom: 20, left: 0, right: 0, textAlign: "center" }}>
        <span style={{
          fontFamily: "'Barlow Condensed', sans-serif", fontSize: 11,
          letterSpacing: "0.18em", color: "#334155", textTransform: "uppercase",
        }}>
          Ideato e creato da <span style={{ color: "#475569", fontWeight: 700 }}>Monterossi Tommaso</span>
        </span>
      </div>
      <style>{`
        @keyframes ballBounceLoader {
          from { transform: translateY(0); opacity: 0.5; }
          to { transform: translateY(-12px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const handleSplashDone = useCallback(() => setShowSplash(false), []);

  return (
    <I18nProvider>
      <Provider>
        {showSplash && <FMSplashScreen onDone={handleSplashDone} />}
        <OfflineBanner />
        <ErrorBoundary>
        <Suspense fallback={<SplashScreen />}>
        <Switch>
          {/* Public */}
          <Route path="/" component={Landing} />
          <Route path="/sign-in" component={SignIn} />
          <Route path="/sign-up" component={SignUp} />

          {/* Protected */}
          <Route path="/dashboard">
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          </Route>
          <Route path="/players/new">
            <ProtectedRoute><NewPlayer /></ProtectedRoute>
          </Route>
          <Route path="/players/:id/edit">
            {(params) => (
              <ProtectedRoute><EditPlayer /></ProtectedRoute>
            )}
          </Route>
          <Route path="/players/:id">
            {(params) => (
              <ProtectedRoute><PlayerDetail params={params as { id: string }} /></ProtectedRoute>
            )}
          </Route>
          <Route path="/players">
            <ProtectedRoute><PlayersPage /></ProtectedRoute>
          </Route>
          <Route path="/coaches">
            <ProtectedRoute><CoachesPage /></ProtectedRoute>
          </Route>
          <Route path="/assistant">
            <ProtectedRoute><AssistantPage /></ProtectedRoute>
          </Route>
          <Route path="/matches/new">
            <ProtectedRoute><NewMatch /></ProtectedRoute>
          </Route>
          <Route path="/matches/:id">
            {(params) => (
              <ProtectedRoute><MatchDetail params={params as { id: string }} /></ProtectedRoute>
            )}
          </Route>
          <Route path="/matches">
            <ProtectedRoute><MatchesPage /></ProtectedRoute>
          </Route>
          <Route path="/watchlist">
            <ProtectedRoute><Watchlist /></ProtectedRoute>
          </Route>
          <Route path="/compare">
            <ProtectedRoute><ComparePage /></ProtectedRoute>
          </Route>
          <Route path="/map">
            <ProtectedRoute><MapPage /></ProtectedRoute>
          </Route>
          <Route path="/reports/new">
            <ProtectedRoute><NewReport /></ProtectedRoute>
          </Route>
          <Route path="/reports/:id">
            {(params) => (
              <ProtectedRoute><ReportDetail params={params as { id: string }} /></ProtectedRoute>
            )}
          </Route>
          <Route path="/reports">
            <ProtectedRoute><ReportsPage /></ProtectedRoute>
          </Route>
          <Route path="/settings">
            <ProtectedRoute><Settings /></ProtectedRoute>
          </Route>
          <Route path="/pricing">
            <ProtectedRoute><Pricing /></ProtectedRoute>
          </Route>

          <Route path="/offline" component={Offline} />

          {/* Public shared report */}
          <Route path="/demo" component={DemoPage} />
          <Route path="/r/:token" component={SharedReport} />

          {/* Public shared player */}
          <Route path="/share/player/:token" component={SharedPlayer} />

          {/* Admin */}
          <Route path="/admin/users">
            <ProtectedRoute><AdminUsers /></ProtectedRoute>
          </Route>

          {/* 404 */}
          <Route>
            <ProtectedRoute><NotFound /></ProtectedRoute>
          </Route>
        </Switch>
        </Suspense>
        </ErrorBoundary>
        {/* import.meta.env.DEV && <AgentFeedback /> */}
        <AIChatWidget />
      </Provider>
    </I18nProvider>
  );
}

export default App;
