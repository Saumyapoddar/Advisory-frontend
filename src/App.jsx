import { useState, useEffect } from "react";
import { Building2, FileText, Landmark, ArrowRight, ArrowLeft, Check, Star, Clock, ChevronDown, ChevronUp, CheckCircle, Smartphone, CreditCard, Wallet, LayoutGrid, Users, LogOut, Lock, Sparkles, ShieldCheck, Rocket } from "lucide-react";

// ── API LAYER ──────────────────────────────────────────────────────────────────
// Set this to your deployed backend URL (Railway), e.g. "https://compliai.up.railway.app".
// Leave it blank to run in DEMO MODE: OTP accepts any 6 digits, payment is faked,
// dashboard shows mock data — exactly the old behaviour, so the site still demos offline.
const API_BASE = import.meta.env.VITE_API_BASE || ""; // set VITE_API_BASE in Vercel → Settings → Environment Variables

const apiOn = () => API_BASE.trim().length > 0;

async function apiPost(path, body, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  const res = await fetch(API_BASE + path, {
    method: "POST",
    headers,
    body: JSON.stringify(body || {}),
  });
  if (!res.ok) {
    let detail = "Request failed";
    try { detail = (await res.json()).detail || detail; } catch {}
    throw new Error(detail);
  }
  return res.json();
}

async function apiGet(path, token) {
  const headers = {};
  if (token) headers.Authorization = "Bearer " + token;
  const res = await fetch(API_BASE + path, { headers });
  if (!res.ok) {
    let detail = "Request failed";
    try { detail = (await res.json()).detail || detail; } catch {}
    throw new Error(detail);
  }
  return res.json();
}

const api = {
  sendOtp:   (phone) => apiPost("/otp/send", { phone }),
  verifyOtp: (phone, code) => apiPost("/otp/verify", { phone, code }),
  dashboardLogin: (phone, code) => apiPost("/dashboard/login", { phone, code }),
  saveLead:  (service, payload) => apiPost("/leads/" + service, payload),
  createOrder: (body) => apiPost("/payments/create-order", body),
  verifyPayment: (body) => apiPost("/payments/verify", body),
  listLeads: (status, token) => apiGet("/dashboard/leads" + (status && status !== "All" ? "?status=" + encodeURIComponent(status) : ""), token),
  setLeadStatus: (id, status, token) => apiPost(`/dashboard/leads/${id}/status?status=${encodeURIComponent(status)}`, {}, token),
};

// Loads the Razorpay Checkout script once, on demand.
function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Bricolage+Grotesque:wght@700;800&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
  body{background:#fff;-webkit-font-smoothing:antialiased;}
  .bg{font-family:'Bricolage Grotesque',sans-serif;}
  .int{font-family:'Inter',sans-serif;}
  .btn-dark{background:#BA3F1D;color:#fff;font-family:'Inter',sans-serif;font-weight:600;font-size:14px;padding:12px 22px;border-radius:8px;border:none;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:background .15s;white-space:nowrap;}
  .btn-dark:hover{background:#9E3416;}
  .btn-ghost{background:transparent;color:#4D91D2;font-family:'Inter',sans-serif;font-weight:500;font-size:14px;padding:12px 22px;border-radius:8px;border:1px solid #C0C0C0;cursor:pointer;transition:border-color .15s,background .15s;white-space:nowrap;}
  .btn-ghost:hover{border-color:#C0C0C0;background:#FFFFFF;}
  .field{width:100%;background:#FFFFFF;border:1px solid #C0C0C0;border-radius:8px;padding:12px 14px;font-family:'Inter',sans-serif;font-size:14px;color:#4D91D2;outline:none;transition:border-color .15s;}
  .field:focus{border-color:#4D91D2;background:#fff;}
  .field::placeholder{color:#C0C0C0;}
  .radio-card{border:1.5px solid #C0C0C0;border-radius:10px;padding:14px 16px;cursor:pointer;transition:all .15s;display:flex;align-items:center;gap:12px;}
  .radio-card:hover{border-color:#C0C0C0;background:#FFFFFF;}
  .radio-card.sel{border-color:#4D91D2;background:#FFFFFF;}
  .slot-btn{border:1.5px solid #C0C0C0;border-radius:8px;padding:10px 16px;cursor:pointer;font-family:'Inter',sans-serif;font-size:13px;font-weight:500;color:#C0C0C0;background:#fff;transition:all .15s;}
  .slot-btn:hover{border-color:#C0C0C0;}
  .slot-btn.sel{border-color:#4D91D2;background:#4D91D2;color:#fff;}
  .nav-a{color:#C0C0C0;font-size:14px;font-family:'Inter',sans-serif;font-weight:500;transition:color .15s;cursor:pointer;}
  .nav-a:hover{color:#4D91D2;}
  .svc-card-home{background:#fff;border:1px solid #C0C0C0;border-radius:16px;padding:32px;transition:box-shadow .2s,transform .2s;cursor:pointer;}
  .svc-card-home:hover{box-shadow:0 10px 36px rgba(0,0,0,0.09);transform:translateY(-3px);}
  .learn-btn{display:inline-flex;align-items:center;gap:6px;font-family:'Inter',sans-serif;font-size:14px;font-weight:600;background:none;border:none;padding:0;cursor:pointer;transition:gap .15s;}
  .learn-btn:hover{gap:10px;}
  .faq-item{border-bottom:1px solid #C0C0C0;padding:20px 0;cursor:pointer;}
  .divider{height:1px;background:#C0C0C0;}
  .price-card{background:#fff;border:1.5px solid #C0C0C0;border-radius:16px;padding:32px;}
  .price-card.feat{border-color:#4D91D2;background:#4D91D2;}
  .seg-tab{display:flex;align-items:center;gap:8px;padding:11px 20px;border-radius:9px;font-family:'Inter',sans-serif;font-size:14px;font-weight:600;cursor:pointer;border:1.5px solid #C0C0C0;background:#fff;color:#C0C0C0;transition:all .15s;}
  .seg-tab.active{border-color:#4D91D2;background:#4D91D2;color:#fff;}
  .pay-method{flex:1;border:1.5px solid #C0C0C0;border-radius:10px;padding:16px;text-align:center;cursor:pointer;transition:all .15s;}
  .pay-method.sel{border-color:#4D91D2;background:#FFFFFF;}
  .dash-shell{display:flex;min-height:calc(100vh - 64px);}
  .dash-sidebar{width:220px;background:#4D91D2;flex-shrink:0;padding:24px 16px;}
  .dash-link{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:8px;font-family:'Inter',sans-serif;font-size:14px;font-weight:500;color:#C0C0C0;cursor:pointer;margin-bottom:4px;transition:all .15s;}
  .dash-link.active{background:rgba(255,255,255,0.08);color:#fff;}
  .dash-link:hover{color:#fff;}
  .dash-stat{background:#fff;border:1px solid #C0C0C0;border-radius:12px;padding:22px;}
  .dash-table{width:100%;border-collapse:collapse;}
  .dash-table th{text-align:left;font-family:'Inter',sans-serif;font-size:12px;font-weight:600;color:#C0C0C0;text-transform:uppercase;letter-spacing:0.05em;padding:10px 14px;border-bottom:1px solid #C0C0C0;}
  .dash-table td{padding:14px 14px;border-bottom:1px solid #FFFFFF;font-family:'Inter',sans-serif;font-size:13px;color:#C0C0C0;}
  .status-badge{display:inline-flex;align-items:center;gap:5px;font-family:'Inter',sans-serif;font-size:12px;font-weight:600;padding:4px 10px;border-radius:100px;cursor:pointer;white-space:nowrap;}
  .filter-pill{padding:7px 16px;border-radius:100px;font-family:'Inter',sans-serif;font-size:13px;font-weight:500;cursor:pointer;border:1px solid #C0C0C0;background:#fff;color:#C0C0C0;transition:all .15s;}
  .filter-pill.active{background:#4D91D2;color:#fff;border-color:#4D91D2;}
  @media(max-width:768px){
    .desk{display:none!important;}
    .svc-grid,.rev-grid,.price-grid{grid-template-columns:1fr!important;}
    .stat-grid{grid-template-columns:1fr 1fr!important;}
    .hero-btns,.cta-btns,.form-btns{flex-direction:column!important;align-items:stretch!important;}
    .inc-grid{grid-template-columns:1fr!important;}
    .seg-row{flex-wrap:wrap!important;}
    .pay-methods{flex-direction:column!important;}
    .dash-sidebar{width:100%!important;display:flex!important;flex-direction:row!important;overflow-x:auto;padding:12px!important;}
    .dash-shell{flex-direction:column!important;}
    .dash-stats{grid-template-columns:1fr 1fr!important;}
    .dash-table-wrap{overflow-x:auto;}
  }
`;

// ── SHARED NAV ────────────────────────────────────────────────────────────────
function Nav({ onHome, onGetStarted, onSignIn, onHowItWorks, onPricing, onAbout }) {
  return (
    <nav style={{ position: "sticky", top: 0, zIndex: 100, background: "rgba(255,255,255,0.95)", backdropFilter: "blur(12px)", borderBottom: "1px solid #C0C0C0" }}>
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "0 24px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span className="bg" onClick={onHome} style={{ fontWeight: 800, fontSize: 20, letterSpacing: "-0.5px", cursor: "pointer" }}>[Brand]</span>
        <div className="desk" style={{ display: "flex", gap: 32 }}>
          <span className="nav-a" style={{ cursor: "pointer" }} onClick={onHome}>Home</span>
          <span className="nav-a" style={{ cursor: "pointer" }} onClick={onHowItWorks}>How it works</span>
          <span className="nav-a" style={{ cursor: "pointer" }} onClick={onPricing}>Pricing</span>
          <span className="nav-a" style={{ cursor: "pointer" }} onClick={onAbout}>About</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={onSignIn} style={{ background: "none", border: "1px solid #C0C0C0", borderRadius: 8, padding: "9px 16px", fontFamily: "Inter,sans-serif", fontSize: 13, fontWeight: 500, color: "#4D91D2", cursor: "pointer" }}>
            Sign in
          </button>
          <button className="btn-dark" style={{ padding: "9px 18px" }} onClick={onGetStarted}>Get started</button>
        </div>
      </div>
    </nav>
  );
}

// ── SHARED FOOTER ──────────────────────────────────────────────────────────────
function Footer({ onCAPortal, onLegal }) {
  return (
    <footer style={{ maxWidth: 1160, margin: "0 auto", padding: "28px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
      <span className="bg" style={{ fontWeight: 800, fontSize: 17 }}>[Brand]</span>
      <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
        <span className="int" style={{ color: "#4D91D2", fontSize: 13, cursor: "pointer" }} onClick={() => onLegal("privacy")}>Privacy</span>
        <span className="int" style={{ color: "#4D91D2", fontSize: 13, cursor: "pointer" }} onClick={() => onLegal("terms")}>Terms</span>
        <span className="int" style={{ color: "#4D91D2", fontSize: 13, cursor: "pointer" }} onClick={() => onLegal("refund")}>Refund policy</span>
        <span className="int" style={{ color: "#4D91D2", fontSize: 13, cursor: "pointer" }} onClick={() => onLegal("contact")}>Contact</span>
        <span className="int" style={{ color: "#4D91D2", fontSize: 13, cursor: "pointer", textDecoration: "underline" }} onClick={onCAPortal}>CA Portal</span>
      </div>
      <span className="int" style={{ color: "#4D91D2", fontSize: 13 }}>© 2026 [Brand].</span>
    </footer>
  );
}

// ── STEP INDICATOR ────────────────────────────────────────────────────────────
function StepBar({ step, total, color }) {
  return (
    <div style={{ display: "flex", gap: 8, marginBottom: 32 }}>
      {[...Array(total)].map((_, i) => (
        <div key={i} style={{ flex: 1, height: 4, borderRadius: 4, background: i <= step ? color : "#C0C0C0", transition: "background .3s" }} />
      ))}
    </div>
  );
}

// ── SHARED OTP STEP ────────────────────────────────────────────────────────────
function OTPStep({ phone, color, otp, onChange, onVerify, onBack, verifyLabel = "Verify & continue", verifyFn }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const handleVerify = async () => {
    if (otp.length !== 6) return;
    setErr("");
    // Demo mode: no backend wired → accept any 6 digits.
    if (!apiOn()) { onVerify(); return; }
    setBusy(true);
    try {
      const result = await (verifyFn ? verifyFn(phone, otp) : api.verifyOtp(phone, otp));
      onVerify(result);
    } catch (e) {
      setErr(e.message || "Invalid or expired OTP");
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    setErr("");
    if (!apiOn()) return;
    try { await api.sendOtp(phone); } catch (e) { setErr("Could not resend. Try again."); }
  };

  return (
    <>
      <div style={{ marginBottom: 32 }}>
        <h2 className="bg" style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-1px", color: "#4D91D2", marginBottom: 6 }}>Verify your phone</h2>
        <p className="int" style={{ fontSize: 14, color: "#4D91D2" }}>We've sent a 6-digit code to {phone || "your phone"}.</p>
      </div>
      <div style={{ marginBottom: err ? 10 : 24 }}>
        <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>OTP code</label>
        <input className="field" placeholder="• • • • • •" maxLength={6} value={otp} onChange={e => onChange(e.target.value.replace(/\D/g, ""))} style={{ letterSpacing: "8px", textAlign: "center", fontSize: 18 }} />
      </div>
      {err && <p className="int" style={{ fontSize: 13, color: "#BA3F1D", marginBottom: 16 }}>{err}</p>}
      <div className="form-btns" style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <button className="btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={onBack} disabled={busy}>Back</button>
        <button style={{ flex: 1, justifyContent: "center", background: "#BA3F1D", color: "#fff", fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 14, padding: "12px 22px", borderRadius: 8, border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, opacity: busy ? 0.6 : 1 }}
          onClick={handleVerify} disabled={busy}>
          {busy ? "Verifying…" : verifyLabel} {!busy && <ArrowRight size={14} aria-hidden="true" />}
        </button>
      </div>
      <p className="int" style={{ fontSize: 13, color: "#4D91D2", textAlign: "center" }}>
        Didn't get the code? <span style={{ color: "#4D91D2", fontWeight: 600, textDecoration: "underline", cursor: "pointer" }} onClick={handleResend}>Resend</span>
      </p>
    </>
  );
}

// ── TALK TO CA MODAL (global, reusable from any page) ──────────────────────────
function TalkToCAModal({ open, onClose }) {
  const [caStep, setCaStep] = useState(0); // 0 = details, 1 = otp
  const [caForm, setCaForm] = useState({ name: "", phone: "", email: "", otp: "" });
  const [caDone, setCaDone] = useState(false);
  const setCA = (k, v) => setCaForm(p => ({ ...p, [k]: v }));

  const close = () => { onClose(); setCaDone(false); setCaStep(0); setCaForm({ name: "", phone: "", email: "", otp: "" }); };

  if (!open) return null;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(15,23,42,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}
      onClick={close}>
      <div style={{ background: "#fff", borderRadius: 16, padding: "40px 36px", maxWidth: 440, width: "100%", boxShadow: "0 24px 60px rgba(0,0,0,0.15)" }}
        onClick={e => e.stopPropagation()}>
        {!caDone ? (
          caStep === 0 ? (
            <>
              <h2 className="bg" style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-1px", color: "#4D91D2", marginBottom: 6 }}>Talk to a CA</h2>
              <p className="int" style={{ fontSize: 14, color: "#4D91D2", marginBottom: 28 }}>Leave your details — we'll call you within 24 hours.</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 24 }}>
                <div>
                  <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Full name</label>
                  <input className="field" placeholder="Your name" value={caForm.name} onChange={e => setCA("name", e.target.value)} />
                </div>
                <div>
                  <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Phone number</label>
                  <input className="field" placeholder="+91 98765 43210" value={caForm.phone} onChange={e => setCA("phone", e.target.value)} />
                </div>
                <div>
                  <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Email address</label>
                  <input className="field" type="email" placeholder="you@example.com" value={caForm.email} onChange={e => setCA("email", e.target.value)} />
                </div>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={close}>Cancel</button>
                <button className="btn-dark" style={{ flex: 1, justifyContent: "center" }}
                  onClick={() => { if (caForm.name && caForm.phone && caForm.email) { if (apiOn()) api.sendOtp(caForm.phone).catch(()=>{}); setCaStep(1); } }}>
                  Send OTP <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </>
          ) : (
            <OTPStep phone={caForm.phone} color="#4D91D2" otp={caForm.otp} onChange={v => setCA("otp", v)} onVerify={() => setCaDone(true)} onBack={() => setCaStep(0)} verifyLabel="Verify & request call" />
          )
        ) : (
          <div style={{ textAlign: "center", padding: "16px 0" }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
              <CheckCircle size={28} color="#4D91D2" aria-hidden="true" />
            </div>
            <h3 className="bg" style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.8px", color: "#4D91D2", marginBottom: 8 }}>We'll call you soon!</h3>
            <p className="int" style={{ fontSize: 14, color: "#4D91D2", lineHeight: 1.75, marginBottom: 28 }}>Our CA team will reach out to {caForm.name} within 24 hours.</p>
            <button className="btn-dark" style={{ width: "100%", justifyContent: "center" }} onClick={close}>
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── SUCCESS STATE ─────────────────────────────────────────────────────────────
function Success({ color, message, onHome }) {
  return (
    <div style={{ textAlign: "center", padding: "60px 24px" }}>
      <div style={{ width: 64, height: 64, borderRadius: "50%", background: color + "15", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
        <CheckCircle size={32} color={color} aria-hidden="true" />
      </div>
      <h2 className="bg" style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-1px", color: "#4D91D2", marginBottom: 12 }}>You're all set!</h2>
      <p className="int" style={{ fontSize: 15, color: "#4D91D2", lineHeight: 1.75, maxWidth: 380, margin: "0 auto 32px" }}>{message}</p>
      <button className="btn-dark" onClick={onHome}>Back to home</button>
    </div>
  );
}

// ── SIGN IN / SIGN UP ──────────────────────────────────────────────────────────
function SignInPage({ onHome }) {
  const [mode, setMode] = useState("signin"); // 'signin' | 'signup'
  const [step, setStep] = useState(0); // 0 = details, 1 = otp
  const [done, setDone] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", otp: "" });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  if (done) return <Success color="#4D91D2" message="You're signed in. Redirecting you to your dashboard." onHome={onHome} />;

  return (
    <div style={{ maxWidth: 440, margin: "0 auto", padding: "64px 24px" }}>
      <button onClick={onHome} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: "#4D91D2", fontFamily: "Inter,sans-serif", fontSize: 13, marginBottom: 32, padding: 0 }}>
        <ArrowLeft size={14} aria-hidden="true" /> Back
      </button>

      <StepBar step={step} total={2} color="#4D91D2" />

      {step === 0 && (
        <>
          <h2 className="bg" style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-1px", color: "#4D91D2", marginBottom: 6 }}>
            {mode === "signin" ? "Sign in" : "Create your account"}
          </h2>
          <p className="int" style={{ fontSize: 14, color: "#4D91D2", marginBottom: 28 }}>
            {mode === "signin" ? "Enter your phone number to continue." : "Enter your details to get started."}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 24 }}>
            {mode === "signup" && (
              <div>
                <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Full name</label>
                <input className="field" placeholder="Your name" value={f.name} onChange={e => set("name", e.target.value)} />
              </div>
            )}
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Phone number</label>
              <input className="field" placeholder="+91 98765 43210" value={f.phone} onChange={e => set("phone", e.target.value)} />
            </div>
          </div>
          <button className="btn-dark" style={{ width: "100%", justifyContent: "center", marginBottom: 20 }}
            onClick={() => { if (f.phone && (mode === "signin" || f.name)) setStep(1); }}>
            Send OTP <ArrowRight size={14} aria-hidden="true" />
          </button>
          <p className="int" style={{ fontSize: 13, color: "#4D91D2", textAlign: "center" }}>
            {mode === "signin" ? (
              <>New here? <span style={{ color: "#4D91D2", fontWeight: 600, textDecoration: "underline", cursor: "pointer" }} onClick={() => setMode("signup")}>Create an account</span></>
            ) : (
              <>Already have an account? <span style={{ color: "#4D91D2", fontWeight: 600, textDecoration: "underline", cursor: "pointer" }} onClick={() => setMode("signin")}>Sign in</span></>
            )}
          </p>
        </>
      )}

      {step === 1 && (
        <>
          <h2 className="bg" style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-1px", color: "#4D91D2", marginBottom: 6 }}>Enter OTP</h2>
          <p className="int" style={{ fontSize: 14, color: "#4D91D2", marginBottom: 28 }}>We've sent a 6-digit code to {f.phone || "your phone"}.</p>
          <div style={{ marginBottom: 24 }}>
            <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>OTP code</label>
            <input className="field" placeholder="• • • • • •" maxLength={6} value={f.otp} onChange={e => set("otp", e.target.value.replace(/\D/g, ""))} style={{ letterSpacing: "8px", textAlign: "center", fontSize: 18 }} />
          </div>
          <div className="form-btns" style={{ display: "flex", gap: 10, marginBottom: 20 }}>
            <button className="btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setStep(0)}>Back</button>
            <button className="btn-dark" style={{ flex: 1, justifyContent: "center" }}
              onClick={() => { if (f.otp.length === 6) setDone(true); }}>
              Verify <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
          <p className="int" style={{ fontSize: 13, color: "#4D91D2", textAlign: "center" }}>
            Didn't get the code? <span style={{ color: "#4D91D2", fontWeight: 600, textDecoration: "underline", cursor: "pointer" }}>Resend</span>
          </p>
        </>
      )}
    </div>
  );
}


const inr = (n) => "₹" + n.toLocaleString("en-IN");

const COMPANY_TYPES = [
  { val: "pvt", label: "Private Limited Company", desc: "Most popular for startups & investors", price: 6999 },
  { val: "llp", label: "LLP", desc: "Flexible structure, lower compliance", price: 4999 },
  { val: "opc", label: "One Person Company (OPC)", desc: "Solo founder, limited liability", price: 5499 },
  { val: "partner", label: "Partnership Firm", desc: "2+ partners, simple setup", price: 2999 },
  { val: "prop", label: "Proprietorship", desc: "Single owner, easiest to start", price: 1999 },
  { val: "s8", label: "Section 8 Company (NGO)", desc: "Non-profit, charitable purpose", price: 12999 },
];

function BizRegForm({ onBack, onHome, onPay }) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", email: "", otp: "", type: "" });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const color = "#4D91D2";

  if (done) return <Success color={color} message="Our team will contact you within 24 hours to begin the registration process." onHome={onHome} />;

  return (
    <div style={{ maxWidth: 540, margin: "0 auto", padding: "48px 24px" }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: "#4D91D2", fontFamily: "Inter,sans-serif", fontSize: 13, marginBottom: 32, padding: 0 }}>
        <ArrowLeft size={14} aria-hidden="true" /> Back
      </button>

      <StepBar step={step} total={3} color={color} />

      {step === 0 && (
        <>
          <div style={{ marginBottom: 32 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
              <Building2 size={20} color={color} aria-hidden="true" />
            </div>
            <h2 className="bg" style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-1px", color: "#4D91D2", marginBottom: 6 }}>Business Registration</h2>
            <p className="int" style={{ fontSize: 14, color: "#4D91D2" }}>Step 1 of 3 — Your contact details</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 28 }}>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Full name</label>
              <input className="field" placeholder="Rahul Mehta" value={f.name} onChange={e => set("name", e.target.value)} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Phone number</label>
              <input className="field" placeholder="+91 98765 43210" value={f.phone} onChange={e => set("phone", e.target.value)} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Email address</label>
              <input className="field" type="email" placeholder="rahul@example.com" value={f.email} onChange={e => set("email", e.target.value)} />
            </div>
          </div>
          <button className="btn-dark" style={{ width: "100%", justifyContent: "center" }}
            onClick={() => { if (f.name && f.phone && f.email) { if (apiOn()) api.sendOtp(f.phone).catch(()=>{}); setStep(1); } }}>
            Next <ArrowRight size={14} aria-hidden="true" />
          </button>
        </>
      )}

      {step === 1 && (
        <OTPStep phone={f.phone} color={color} otp={f.otp} onChange={v => set("otp", v)} onVerify={() => setStep(2)} onBack={() => setStep(0)} />
      )}

      {step === 2 && (
        <>
          <div style={{ marginBottom: 32 }}>
            <h2 className="bg" style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-1px", color: "#4D91D2", marginBottom: 6 }}>What type of company?</h2>
            <p className="int" style={{ fontSize: 14, color: "#4D91D2" }}>Step 3 of 3 — Select your structure</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
            {COMPANY_TYPES.map(ct => (
              <div key={ct.val} className={`radio-card ${f.type === ct.val ? "sel" : ""}`} onClick={() => set("type", ct.val)}>
                <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${f.type === ct.val ? color : "#C0C0C0"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {f.type === ct.val && <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div className="int" style={{ fontSize: 14, fontWeight: 600, color: "#4D91D2" }}>{ct.label}</div>
                  <div className="int" style={{ fontSize: 12, color: "#4D91D2", marginTop: 2 }}>{ct.desc}</div>
                </div>
                <div className="bg" style={{ fontSize: 15, fontWeight: 800, color: "#BA3F1D", flexShrink: 0 }}>{inr(ct.price)}</div>
              </div>
            ))}
          </div>
          <div className="form-btns" style={{ display: "flex", gap: 10 }}>
            <button className="btn-ghost" onClick={() => setStep(1)} style={{ flex: 1, justifyContent: "center" }}>Back</button>
            <button className="btn-dark" style={{ flex: 1, justifyContent: "center", background: "#BA3F1D" }}
              onClick={async () => {
                if (!f.type) return;
                const ct = COMPANY_TYPES.find(c => c.val === f.type);
                let leadId = null;
                if (apiOn()) {
                  try {
                    const r = await api.saveLead("bizreg", { name: f.name, phone: f.phone, email: f.email, company_type: f.type });
                    leadId = r.lead_id;
                  } catch (e) {}
                }
                onPay({ serviceTitle: "Business Registration", planName: ct.label, price: inr(ct.price), amount: ct.price, color: "#4D91D2", Icon: Building2, service_type: "bizreg", plan_value: ct.val, lead_id: leadId });
              }}>
              Proceed to payment <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ── FORM: GST ─────────────────────────────────────────────────────────────────
function GSTForm({ onBack, onHome, onPay }) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", email: "", otp: "", pan: "", tan: "", biz: "", gstType: "" });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const color = "#4D91D2";

  const GST_TYPES = [
    { val: "reg", label: "GST Registration", desc: "Get your GSTIN", price: 999 },
    { val: "filing", label: "Monthly / Quarterly Filing", desc: "GSTR-1, GSTR-3B, reconciliation", price: 1499 },
    { val: "notice", label: "GST Notice Handling", desc: "Reply drafting & representation", price: 2499 },
    { val: "annual", label: "Annual Return (GSTR-9)", desc: "Year-end audit & reconciliation", price: 4999 },
  ];

  if (done) return <Success color={color} message="Our GST expert will review your details and reach you within 24 hours." onHome={onHome} />;

  return (
    <div style={{ maxWidth: 540, margin: "0 auto", padding: "48px 24px" }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: "#4D91D2", fontFamily: "Inter,sans-serif", fontSize: 13, marginBottom: 32, padding: 0 }}>
        <ArrowLeft size={14} aria-hidden="true" /> Back
      </button>

      <StepBar step={step} total={3} color={color} />

      {step === 0 && (
        <>
          <div style={{ marginBottom: 32 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
              <FileText size={20} color={color} aria-hidden="true" />
            </div>
            <h2 className="bg" style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-1px", color: "#4D91D2", marginBottom: 6 }}>GST Compliance</h2>
            <p className="int" style={{ fontSize: 14, color: "#4D91D2" }}>Step 1 of 3 — Your contact details</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 28 }}>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Full name</label>
              <input className="field" placeholder="Priya Sharma" value={f.name} onChange={e => set("name", e.target.value)} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Phone number</label>
              <input className="field" placeholder="+91 98765 43210" value={f.phone} onChange={e => set("phone", e.target.value)} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Email address</label>
              <input className="field" type="email" placeholder="priya@example.com" value={f.email} onChange={e => set("email", e.target.value)} />
            </div>
          </div>
          <button className="btn-dark" style={{ width: "100%", justifyContent: "center", background: "#BA3F1D" }}
            onClick={() => { if (f.name && f.phone && f.email) { if (apiOn()) api.sendOtp(f.phone).catch(()=>{}); setStep(1); } }}>
            Next <ArrowRight size={14} aria-hidden="true" />
          </button>
        </>
      )}

      {step === 1 && (
        <OTPStep phone={f.phone} color={color} otp={f.otp} onChange={v => set("otp", v)} onVerify={() => setStep(2)} onBack={() => setStep(0)} />
      )}

      {step === 2 && (
        <>
          <div style={{ marginBottom: 32 }}>
            <h2 className="bg" style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-1px", color: "#4D91D2", marginBottom: 6 }}>Business details</h2>
            <p className="int" style={{ fontSize: 14, color: "#4D91D2" }}>Step 3 of 3 — PAN, TAN & service needed</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 24 }}>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Business / trade name</label>
              <input className="field" placeholder="GreenLeaf Foods" value={f.biz} onChange={e => set("biz", e.target.value)} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>PAN number <span style={{ color: "#4D91D2", fontWeight: 400 }}>(required)</span></label>
              <input className="field" placeholder="ABCDE1234F" value={f.pan} onChange={e => set("pan", e.target.value.toUpperCase())} maxLength={10} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>TAN number <span style={{ color: "#4D91D2", fontWeight: 400 }}>(if applicable)</span></label>
              <input className="field" placeholder="MUMA12345B" value={f.tan} onChange={e => set("tan", e.target.value.toUpperCase())} maxLength={10} />
            </div>
          </div>
          <div style={{ marginBottom: 28 }}>
            <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 10 }}>What do you need?</label>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {GST_TYPES.map(gt => (
                <div key={gt.val} className={`radio-card ${f.gstType === gt.val ? "sel" : ""}`} onClick={() => set("gstType", gt.val)}>
                  <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${f.gstType === gt.val ? color : "#C0C0C0"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {f.gstType === gt.val && <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="int" style={{ fontSize: 14, fontWeight: 600, color: "#4D91D2" }}>{gt.label}</div>
                    <div className="int" style={{ fontSize: 12, color: "#4D91D2", marginTop: 2 }}>{gt.desc}</div>
                  </div>
                  <div className="bg" style={{ fontSize: 15, fontWeight: 800, color: "#BA3F1D", flexShrink: 0 }}>{inr(gt.price)}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="form-btns" style={{ display: "flex", gap: 10 }}>
            <button className="btn-ghost" onClick={() => setStep(1)} style={{ flex: 1, justifyContent: "center" }}>Back</button>
            <button style={{ flex: 1, justifyContent: "center", background: "#BA3F1D", color: "#fff", fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 14, padding: "12px 22px", borderRadius: 8, border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
              onClick={async () => {
                if (!(f.biz && f.pan && f.gstType)) return;
                const gt = GST_TYPES.find(g => g.val === f.gstType);
                let leadId = null;
                if (apiOn()) {
                  try {
                    const r = await api.saveLead("gst", { name: f.name, phone: f.phone, email: f.email, business_name: f.biz, pan: f.pan, tan: f.tan, gst_type: f.gstType });
                    leadId = r.lead_id;
                  } catch (e) {}
                }
                onPay({ serviceTitle: "GST Compliance", planName: gt.label, price: inr(gt.price), amount: gt.price, color: "#4D91D2", Icon: FileText, service_type: "gst", plan_value: gt.val, lead_id: leadId });
              }}>
              Proceed to payment <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ── FORM: MCA ─────────────────────────────────────────────────────────────────
const TIME_SLOTS = ["9:00 AM","10:00 AM","11:00 AM","12:00 PM","2:00 PM","3:00 PM","4:00 PM","5:00 PM"];
const QUERY_TYPES = [
  { val: "annual", label: "Annual ROC filing", price: 9999 },
  { val: "kyc", label: "Director KYC (DIR-3)", price: 999 },
  { val: "itr6", label: "ITR-6 filing", price: 4999 },
  { val: "changes", label: "Company changes / amendments", price: 2999 },
  { val: "other", label: "Other", price: 1499 },
];

function MCAForm({ onBack, onHome, onPay }) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", email: "", otp: "", date: "", slot: "", query: "" });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const color = "#4D91D2";

  if (done) return <Success color={color} message="Appointment request received. Our consultant will confirm your slot within 24 hours." onHome={onHome} />;

  return (
    <div style={{ maxWidth: 540, margin: "0 auto", padding: "48px 24px" }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: "#4D91D2", fontFamily: "Inter,sans-serif", fontSize: 13, marginBottom: 32, padding: 0 }}>
        <ArrowLeft size={14} aria-hidden="true" /> Back
      </button>

      <StepBar step={step} total={3} color={color} />

      {step === 0 && (
        <>
          <div style={{ marginBottom: 32 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
              <Landmark size={20} color={color} aria-hidden="true" />
            </div>
            <h2 className="bg" style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-1px", color: "#4D91D2", marginBottom: 6 }}>MCA Filings</h2>
            <p className="int" style={{ fontSize: 14, color: "#4D91D2" }}>Step 1 of 3 — Your contact details</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 28 }}>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Full name</label>
              <input className="field" placeholder="Amit Patel" value={f.name} onChange={e => set("name", e.target.value)} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Phone number</label>
              <input className="field" placeholder="+91 98765 43210" value={f.phone} onChange={e => set("phone", e.target.value)} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Email address</label>
              <input className="field" type="email" placeholder="amit@example.com" value={f.email} onChange={e => set("email", e.target.value)} />
            </div>
          </div>
          <button style={{ width: "100%", justifyContent: "center", background: "#BA3F1D", color: "#fff", fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 14, padding: "12px 22px", borderRadius: 8, border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
            onClick={() => { if (f.name && f.phone && f.email) { if (apiOn()) api.sendOtp(f.phone).catch(()=>{}); setStep(1); } }}>
            Next <ArrowRight size={14} aria-hidden="true" />
          </button>
        </>
      )}

      {step === 1 && (
        <OTPStep phone={f.phone} color={color} otp={f.otp} onChange={v => set("otp", v)} onVerify={() => setStep(2)} onBack={() => setStep(0)} />
      )}

      {step === 2 && (
        <>
          <div style={{ marginBottom: 32 }}>
            <h2 className="bg" style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-1px", color: "#4D91D2", marginBottom: 6 }}>Book a consultation</h2>
            <p className="int" style={{ fontSize: 14, color: "#4D91D2" }}>Step 3 of 3 — Pick a date, time & query type</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20, marginBottom: 28 }}>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Preferred date</label>
              <input className="field" type="date" value={f.date} onChange={e => set("date", e.target.value)} min={new Date().toISOString().split("T")[0]} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 10 }}>Preferred time</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {TIME_SLOTS.map(s => (
                  <button key={s} className={`slot-btn ${f.slot === s ? "sel" : ""}`} onClick={() => set("slot", s)}
                    style={{ borderColor: f.slot === s ? color : "#C0C0C0", background: f.slot === s ? color : "#fff", color: f.slot === s ? "#fff" : "#C0C0C0" }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 10 }}>What do you need help with?</label>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {QUERY_TYPES.map(qt => (
                  <div key={qt.val} className={`radio-card ${f.query === qt.val ? "sel" : ""}`} onClick={() => set("query", qt.val)}>
                    <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${f.query === qt.val ? color : "#C0C0C0"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      {f.query === qt.val && <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />}
                    </div>
                    <span className="int" style={{ fontSize: 14, fontWeight: 500, color: "#4D91D2", flex: 1 }}>{qt.label}</span>
                    <span className="bg" style={{ fontSize: 15, fontWeight: 800, color: "#BA3F1D", flexShrink: 0 }}>{inr(qt.price)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="form-btns" style={{ display: "flex", gap: 10 }}>
            <button className="btn-ghost" onClick={() => setStep(1)} style={{ flex: 1, justifyContent: "center" }}>Back</button>
            <button style={{ flex: 1, justifyContent: "center", background: "#BA3F1D", color: "#fff", fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 14, padding: "12px 22px", borderRadius: 8, border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
              onClick={async () => {
                if (!(f.date && f.slot && f.query)) return;
                const qt = QUERY_TYPES.find(q => q.val === f.query);
                let leadId = null;
                if (apiOn()) {
                  try {
                    const r = await api.saveLead("mca", { name: f.name, phone: f.phone, email: f.email, query_type: f.query, appointment_date: f.date, appointment_slot: f.slot });
                    leadId = r.lead_id;
                  } catch (e) {}
                }
                onPay({ serviceTitle: "MCA Filings", planName: qt.label + " — " + f.date + " " + f.slot, price: inr(qt.price), amount: qt.price, color: "#4D91D2", Icon: Landmark, service_type: "mca", plan_value: qt.val, lead_id: leadId });
              }}>
              Proceed to payment <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ── SERVICE DETAIL PAGE ───────────────────────────────────────────────────────
const SERVICE_DATA = {
  bizreg: {
    Icon: Building2, color: "#4D91D2", bg: "#FFFFFF",
    title: "Business Registration", badge: "Most popular",
    sub: "Incorporate your company the right way — fast, compliant, and fully handled.",
    includes: ["Name approval on MCA","DIN for all directors","DSC procurement","MOA & AOA drafting","MCA incorporation filing","Certificate of Incorporation","PAN & TAN application"],
    process: [
      { n:"01", t:"Share documents", d:"Aadhar, PAN, address proof for all directors. 10 minutes to submit." },
      { n:"02", t:"Name approval", d:"We file RUN / SPICe+ Part A on MCA. Approved in 1–3 working days." },
      { n:"03", t:"Incorporation filing", d:"DSC issued, MOA/AOA drafted, SPICe+ Part B filed. CA reviews before submission." },
      { n:"04", t:"Certificate delivered", d:"COI, PAN, TAN delivered to your inbox. Company is live." },
    ],
    pricing: [
      { name:"Private Limited", price:"₹6,999", time:"7–10 days", items:["Name approval","2 DIN + 2 DSC","MOA & AOA","MCA filing fees","COI, PAN, TAN"], feat:false },
      { name:"LLP", price:"₹4,999", time:"10–12 days", items:["Name reservation","2 DIN + 2 DSC","LLP agreement","MCA filing fees","COI, PAN, TAN"], feat:false },
      { name:"OPC", price:"₹5,499", time:"7–10 days", items:["Name approval","1 DIN + 1 DSC","MOA & AOA","MCA filing fees","COI, PAN, TAN"], feat:false },
    ],
    faqs: [
      { q:"How long does incorporation take?", a:"Pvt Ltd and OPC: 7–10 working days. LLP: 10–12 working days. Delays only if MCA portal is slow." },
      { q:"What documents are needed?", a:"Aadhar, PAN, address proof (bank statement / utility bill), passport photo for each director. Registered office: utility bill + NOC from owner." },
      { q:"Do I need a physical office?", a:"Any address works — even your home. Just need a utility bill and NOC from the property owner." },
      { q:"Are government fees included?", a:"Yes. MCA stamp duty and filing fees are included in the quoted price. No hidden charges." },
    ],
  },
  gst: {
    Icon: FileText, color: "#4D91D2", bg: "#FFFFFF",
    title: "GST Compliance", badge: "Most requested",
    sub: "Stay 100% GST compliant — registration, filing, reconciliation, and notice handling.",
    includes: ["GST registration","GSTR-1 filing","GSTR-3B filing","GSTR-2B reconciliation","ITC eligibility report","GST notice reply","GSTR-9 annual return"],
    process: [
      { n:"01", t:"Share data", d:"Send invoices or a Tally / Excel export. We handle the rest." },
      { n:"02", t:"GSTR-2B match", d:"We reconcile your purchases against GSTR-2B. ITC mismatches flagged before filing." },
      { n:"03", t:"CA review & filing", d:"Returns reviewed by a licensed CA and filed on the GST portal." },
      { n:"04", t:"ARN delivered", d:"You get the ARN and filed return PDF. Deadline never missed." },
    ],
    pricing: [
      { name:"GST Registration", price:"₹999", time:"3–5 days", items:["Portal application","Document review","ARN tracking","GSTIN + certificate"], feat:false },
      { name:"Monthly Filing", price:"₹1,499/mo", time:"Before due date", items:["GSTR-1 + GSTR-3B","GSTR-2B reconciliation","ITC report","1 notice/mo"], feat:true },
      { name:"Annual Return", price:"₹4,999/yr", time:"As applicable", items:["GSTR-9","GSTR-9C","Ledger scrutiny","CA sign-off"], feat:false },
    ],
    faqs: [
      { q:"Who needs GST registration?", a:"Turnover above ₹40L (goods) or ₹20L (services). E-commerce sellers must register regardless of turnover." },
      { q:"What is GSTR-2B reconciliation?", a:"Auto-generated statement of your eligible ITC from supplier filings. We match it against your purchase register to avoid mismatches and invalid claims." },
      { q:"What if I miss a filing deadline?", a:"₹50/day late fee + 18% interest on unpaid tax. We track all your deadlines — you won't miss one with us." },
      { q:"Can you handle GST notices?", a:"Yes. CA reads the notice, drafts the reply, and files it. Hearing representation also available." },
    ],
  },
  mca: {
    Icon: Landmark, color: "#4D91D2", bg: "#FFFFFF",
    title: "MCA Filings", badge: "Annual mandatory",
    sub: "ROC returns, director KYC, ITR-6, and company amendments — filed on time, every time.",
    includes: ["AOC-4 (financial statements)","MGT-7 / MGT-7A (annual return)","DIR-3 KYC (DIN KYC)","ITR-6 filing","ADT-1 (auditor appointment)","Director appointment / resignation","Company amendments"],
    process: [
      { n:"01", t:"Share financials", d:"Audited balance sheet, P&L, director details. We send you a checklist." },
      { n:"02", t:"CA preparation", d:"AOC-4, MGT-7, ITR-6 prepared and cross-checked for accuracy." },
      { n:"03", t:"Director sign-off", d:"You sign digitally via DSC. No physical presence needed." },
      { n:"04", t:"Filed & SRN delivered", d:"Filed on MCA21. SRN and acknowledgement sent immediately." },
    ],
    pricing: [
      { name:"Annual Compliance", price:"₹9,999/yr", time:"Before due date", items:["AOC-4","MGT-7 / MGT-7A","DIR-3 KYC (2 dirs)","ADT-1","CA sign-off"], feat:true },
      { name:"ITR-6 Filing", price:"₹4,999", time:"Before due date", items:["Income tax return","Tax audit (3CA/3CD)","Advance tax calc","CA sign-off"], feat:false },
      { name:"Company Changes", price:"₹2,999+", time:"7–15 days", items:["Any single amendment","Board resolution","ROC form filing","Updated certificate"], feat:false },
    ],
    faqs: [
      { q:"When is AOC-4 due?", a:"Within 30 days of AGM. For March 31 year-end companies: AGM by Sep 30, AOC-4 by Oct 30." },
      { q:"What is DIR-3 KYC?", a:"Annual DIN KYC every director must complete by Sep 30. Missing it deactivates the DIN and attracts a ₹5,000 reactivation fee." },
      { q:"Is ITR-6 mandatory even if there's no income?", a:"Yes. Every company must file ITR-6. Non-filing attracts penalties starting at ₹5,000." },
      { q:"Can you add or remove a director?", a:"Yes. Board resolution, consent letter, and DIR-12 filed on MCA21. Done in 3–5 working days." },
    ],
  },
};

function ServicePage({ svcKey, onForm, onHome }) {
  const d = SERVICE_DATA[svcKey];
  const { Icon, color, bg, title, badge, sub, includes, process, pricing, faqs } = d;
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      {/* Breadcrumb */}
      <div style={{ background: "#FFFFFF", borderBottom: "1px solid #C0C0C0", padding: "10px 24px" }}>
        <div style={{ maxWidth: 1160, margin: "0 auto", display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={onHome} className="int" style={{ fontSize: 13, color: "#4D91D2", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, padding: 0 }}>
            <ArrowLeft size={13} aria-hidden="true" /> Home
          </button>
          <span className="int" style={{ color: "#4D91D2", fontSize: 13 }}>/</span>
          <span className="int" style={{ fontSize: 13, color: "#4D91D2", fontWeight: 500 }}>{title}</span>
        </div>
      </div>

      {/* Hero */}
      <section style={{ padding: "64px 24px 56px", textAlign: "center", borderBottom: "1px solid #C0C0C0" }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <div style={{ width: 56, height: 56, borderRadius: 12, background: bg, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
            <Icon size={26} color={color} aria-hidden="true" />
          </div>
          <div className="int" style={{ display: "inline-block", background: bg, color, fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 100, marginBottom: 16, letterSpacing: "0.06em" }}>{badge}</div>
          <h1 className="bg" style={{ fontSize: "clamp(30px, 5vw, 52px)", fontWeight: 800, letterSpacing: "-2px", color: "#4D91D2", lineHeight: 1.06, marginBottom: 16 }}>{title}</h1>
          <p className="int" style={{ fontSize: 16, color: "#4D91D2", lineHeight: 1.8, marginBottom: 32 }}>{sub}</p>
          <div className="hero-btns" style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button onClick={onForm} style={{ background: "#BA3F1D", color: "#fff", fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 14, padding: "12px 22px", borderRadius: 8, border: "none", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}>
              Get started <ArrowRight size={14} aria-hidden="true" />
            </button>
            <button className="btn-ghost">Talk to a CA</button>
          </div>
        </div>
      </section>

      {/* What's included */}
      <section style={{ padding: "72px 24px", maxWidth: 900, margin: "0 auto" }}>
        <p className="int" style={{ fontSize: 12, fontWeight: 600, color: "#4D91D2", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10, textAlign: "center" }}>What's included</p>
        <h2 className="bg" style={{ fontSize: "clamp(24px, 3.5vw, 38px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#4D91D2", textAlign: "center", marginBottom: 40 }}>Everything handled, nothing missed.</h2>
        <div className="inc-grid" style={{ background: "#FFFFFF", borderRadius: 16, padding: 32, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 32px" }}>
          {includes.map((item, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Check size={14} color={color} aria-hidden="true" style={{ flexShrink: 0 }} />
              <span className="int" style={{ fontSize: 14, color: "#4D91D2" }}>{item}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      {/* Process */}
      <section style={{ padding: "72px 24px", background: "#FFFFFF" }}>
        <div style={{ maxWidth: 560, margin: "0 auto" }}>
          <p className="int" style={{ fontSize: 12, fontWeight: 600, color: "#4D91D2", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10, textAlign: "center" }}>Process</p>
          <h2 className="bg" style={{ fontSize: "clamp(24px, 3.5vw, 38px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#4D91D2", textAlign: "center", marginBottom: 40 }}>How it works.</h2>
          {process.map((s, i) => (
            <div key={i} style={{ display: "flex", gap: 20 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#4D91D2", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <span className="int" style={{ fontSize: 12, fontWeight: 600 }}>{s.n}</span>
                </div>
                {i < process.length - 1 && <div style={{ width: 1, height: 44, background: "#C0C0C0", margin: "6px 0" }} />}
              </div>
              <div style={{ paddingTop: 6 }}>
                <h3 className="bg" style={{ fontSize: 16, fontWeight: 700, color: "#4D91D2", marginBottom: 4, letterSpacing: "-0.3px" }}>{s.t}</h3>
                <p className="int" style={{ fontSize: 14, color: "#4D91D2", lineHeight: 1.75, marginBottom: i < process.length - 1 ? 14 : 0 }}>{s.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      {/* Pricing */}
      <section style={{ padding: "72px 24px", maxWidth: 1000, margin: "0 auto" }}>
        <p className="int" style={{ fontSize: 12, fontWeight: 600, color: "#4D91D2", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10, textAlign: "center" }}>Pricing</p>
        <h2 className="bg" style={{ fontSize: "clamp(24px, 3.5vw, 38px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#4D91D2", textAlign: "center", marginBottom: 8 }}>Simple, transparent pricing.</h2>
        <p className="int" style={{ fontSize: 15, color: "#4D91D2", textAlign: "center", marginBottom: 40 }}>Government fees included. No hidden charges.</p>
        <div className="price-grid" style={{ display: "grid", gridTemplateColumns: `repeat(${pricing.length}, 1fr)`, gap: 16 }}>
          {pricing.map((p, i) => (
            <div key={i} className={`price-card ${p.feat ? "feat" : ""}`}>
              {p.feat && <div className="int" style={{ fontSize: 11, fontWeight: 600, color: "#E8C34A", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16 }}>Most popular</div>}
              <div className="bg" style={{ fontSize: 17, fontWeight: 700, color: p.feat ? "#fff" : "#4D91D2", marginBottom: 4 }}>{p.name}</div>
              <div className="bg" style={{ fontSize: 34, fontWeight: 800, color: p.feat ? "#fff" : "#4D91D2", letterSpacing: "-1.5px", marginBottom: 4 }}>{p.price}</div>
              <div className="int" style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: p.feat ? "#C0C0C0" : "#C0C0C0", marginBottom: 24 }}>
                <Clock size={13} aria-hidden="true" /> {p.time}
              </div>
              <ul style={{ listStyle: "none", marginBottom: 24 }}>
                {p.items.map((item, j) => (
                  <li key={j} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <Check size={13} color={p.feat ? "#C0C0C0" : color} aria-hidden="true" style={{ flexShrink: 0 }} />
                    <span className="int" style={{ fontSize: 13, color: p.feat ? "#C0C0C0" : "#C0C0C0" }}>{item}</span>
                  </li>
                ))}
              </ul>
              <button onClick={onForm} style={{ background: p.feat ? "#fff" : "#BA3F1D", color: p.feat ? "#BA3F1D" : "#fff", fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 14, padding: "11px 0", borderRadius: 8, border: "none", cursor: "pointer", width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                Get started <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      {/* FAQ */}
      <section style={{ padding: "72px 24px", maxWidth: 640, margin: "0 auto" }}>
        <p className="int" style={{ fontSize: 12, fontWeight: 600, color: "#4D91D2", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10, textAlign: "center" }}>FAQ</p>
        <h2 className="bg" style={{ fontSize: "clamp(24px, 3.5vw, 38px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#4D91D2", textAlign: "center", marginBottom: 40 }}>Common questions.</h2>
        {faqs.map((f, i) => (
          <div key={i} className="faq-item" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
              <span className="bg" style={{ fontSize: 15, fontWeight: 700, color: "#4D91D2", letterSpacing: "-0.3px" }}>{f.q}</span>
              {openFaq === i ? <ChevronUp size={18} color="#C0C0C0" aria-hidden="true" style={{ flexShrink: 0 }} /> : <ChevronDown size={18} color="#C0C0C0" aria-hidden="true" style={{ flexShrink: 0 }} />}
            </div>
            {openFaq === i && <p className="int" style={{ fontSize: 14, color: "#4D91D2", lineHeight: 1.8, marginTop: 12 }}>{f.a}</p>}
          </div>
        ))}
      </section>

      {/* CTA */}
      <section style={{ padding: "0 24px 80px" }}>
        <div style={{ maxWidth: 560, margin: "0 auto", background: "#4D91D2", borderRadius: 20, padding: "52px 40px", textAlign: "center" }}>
          <h2 className="bg" style={{ fontSize: "clamp(22px, 3.5vw, 36px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#fff", marginBottom: 10 }}>Ready to get started?</h2>
          <p className="int" style={{ color: "#FFFFFF", fontSize: 15, marginBottom: 28 }}>Free consultation. No commitment.</p>
          <button onClick={onForm} style={{ background: "#fff", color: "#4D91D2", fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 14, padding: "12px 28px", borderRadius: 8, border: "none", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}>
            Get started now <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}

// ── HOME ──────────────────────────────────────────────────────────────────────
const HOME_CARDS = [
  { key: "bizreg", Icon: Building2, color: "#4D91D2", bg: "#FFFFFF", title: "Business Registration", desc: "Pvt Ltd, LLP, OPC — DIN, DSC, name approval, and full incorporation end-to-end." },
  { key: "gst",    Icon: FileText,  color: "#4D91D2", bg: "#FFFFFF", title: "GST Compliance",       desc: "GST registration, GSTR-1, GSTR-3B, GSTR-2B reconciliation, notice handling." },
  { key: "mca",    Icon: Landmark,  color: "#4D91D2", bg: "#FFFFFF", title: "MCA Filings",          desc: "ITR-6, DIN KYC, ROC annual filings, director changes, company amendments." },
];

function Home({ onService, scrollTarget, onScrollHandled, onCAPortal, onOpenCA, onLegal }) {
  const scrollToId = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };
  const scrollToServices = () => scrollToId("services-section");

  useEffect(() => {
    if (scrollTarget) {
      scrollToId(scrollTarget);
      onScrollHandled();
    }
  }, [scrollTarget]);

  return (
    <>
      {/* ── HERO ── */}
      <section style={{ padding: "88px 24px 72px", textAlign: "center" }}>
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <h1 className="bg" style={{ fontSize: "clamp(36px, 6vw, 66px)", fontWeight: 800, letterSpacing: "-2.5px", lineHeight: 1.04, color: "#4D91D2", marginBottom: 20 }}>
            Business compliance,<br />handled end to end.
          </h1>
          <p className="int" style={{ fontSize: 17, color: "#4D91D2", lineHeight: 1.8, maxWidth: 460, margin: "0 auto 36px" }}>
            Company registration, GST filing, and MCA compliance — done by real CAs, accelerated by AI.
          </p>
          <div className="hero-btns" style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button className="btn-dark" onClick={scrollToServices}>Get started free <ArrowRight size={14} aria-hidden="true" /></button>
            <button className="btn-ghost" onClick={onOpenCA}>Talk to a CA</button>
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* ── SERVICES ── */}
      <section id="services-section" style={{ padding: "80px 24px", maxWidth: 1160, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 52 }}>
          <p className="int" style={{ fontSize: 12, fontWeight: 600, color: "#4D91D2", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>What we do</p>
          <h2 className="bg" style={{ fontSize: "clamp(26px, 4vw, 44px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#4D91D2" }}>Three services. Done properly.</h2>
        </div>
        <div className="svc-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {HOME_CARDS.map(({ key, Icon, color, bg, title, desc }) => (
            <div key={key} className="svc-card-home" onClick={() => onService(key)}>
              <div style={{ width: 48, height: 48, borderRadius: 10, background: bg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
                <Icon size={22} color={color} aria-hidden="true" />
              </div>
              <h3 className="bg" style={{ fontSize: 19, fontWeight: 700, color: "#4D91D2", marginBottom: 10, letterSpacing: "-0.3px" }}>{title}</h3>
              <p className="int" style={{ fontSize: 14, color: "#4D91D2", lineHeight: 1.75, marginBottom: 24 }}>{desc}</p>
              <span className="learn-btn" style={{ color }}>Learn more <ArrowRight size={14} aria-hidden="true" /></span>
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works-section" style={{ padding: "80px 24px", background: "#FFFFFF" }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 52 }}>
            <p className="int" style={{ fontSize: 12, fontWeight: 600, color: "#4D91D2", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>How it works</p>
            <h2 className="bg" style={{ fontSize: "clamp(26px, 4vw, 44px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#4D91D2" }}>Simple. Fast. Done.</h2>
          </div>
          {[
            { n:"01", t:"Fill the form", d:"Click on any service and fill out your details. Takes less than 5 minutes. No paperwork, no office visit." },
            { n:"02", t:"Tell us what you need", d:"Select the service you're looking for — company registration, GST, or MCA filing. Our CA team reviews your request immediately." },
            { n:"03", t:"We contact you within 24 hours", d:"A licensed CA will reach out to confirm details, answer your questions, and take it forward from there. You sit back." },
          ].map((s, i, arr) => (
            <div key={i} style={{ display: "flex", gap: 20 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#4D91D2", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <span className="int" style={{ fontSize: 13, fontWeight: 600 }}>{s.n}</span>
                </div>
                {i < arr.length - 1 && <div style={{ width: 1, height: 52, background: "#C0C0C0", margin: "8px 0" }} />}
              </div>
              <div style={{ paddingTop: 8, paddingBottom: i < arr.length - 1 ? 0 : 0 }}>
                <h3 className="bg" style={{ fontSize: 18, fontWeight: 700, color: "#4D91D2", marginBottom: 6, letterSpacing: "-0.3px" }}>{s.t}</h3>
                <p className="int" style={{ fontSize: 14, color: "#4D91D2", lineHeight: 1.8, marginBottom: i < arr.length - 1 ? 16 : 0 }}>{s.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      <section style={{ background: "#4D91D2", padding: "56px 24px" }}>
        <div className="stat-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24, maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
          {[["5,000+","companies registered"],["₹300Cr+","funds raised"],["4.9★","Google rating"],["48 hrs","avg turnaround"]].map(([v,l]) => (
            <div key={l}>
              <div className="bg" style={{ fontSize: 30, fontWeight: 800, color: "#E8C34A", letterSpacing: "-1px" }}>{v}</div>
              <div className="int" style={{ fontSize: 13, color: "#FFFFFF", marginTop: 4 }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: "80px 24px", maxWidth: 1160, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <p className="int" style={{ fontSize: 12, fontWeight: 600, color: "#4D91D2", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Reviews</p>
          <h2 className="bg" style={{ fontSize: "clamp(26px, 4vw, 44px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#4D91D2" }}>Founders trust us first.</h2>
        </div>
        <div className="rev-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
          {[
            { name:"Rahul Mehta", co:"TechVenture Pvt Ltd", text:"Incorporated in 8 days. DSC, DIN, name approval — all handled. We just signed." },
            { name:"Priya Sharma", co:"GreenLeaf Foods", text:"GST done in 4 days. They drafted our notice reply too. Best compliance service in India." },
            { name:"Amit Patel", co:"BuildRight Construction", text:"Annual MCA filings every year without follow-ups. Zero late fees in 3 years." },
          ].map((r, i) => (
            <div key={i} style={{ background: "#FFFFFF", borderRadius: 12, padding: 28 }}>
              <div style={{ display: "flex", gap: 2, marginBottom: 14 }}>
                {[...Array(5)].map((_,j) => <Star key={j} size={14} color="#E8C34A" fill="#E8C34A" aria-hidden="true" />)}
              </div>
              <p className="int" style={{ fontSize: 14, color: "#4D91D2", lineHeight: 1.8, marginBottom: 20 }}>"{r.text}"</p>
              <div className="bg" style={{ fontSize: 14, fontWeight: 700, color: "#4D91D2" }}>{r.name}</div>
              <div className="int" style={{ fontSize: 12, color: "#4D91D2", marginTop: 2 }}>{r.co}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: "0 24px 80px" }}>
        <div style={{ maxWidth: 640, margin: "0 auto", background: "#4D91D2", borderRadius: 20, padding: "60px 40px", textAlign: "center" }}>
          <h2 className="bg" style={{ fontSize: "clamp(24px, 4vw, 40px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#fff", marginBottom: 12 }}>Ready to get started?</h2>
          <p className="int" style={{ color: "#FFFFFF", fontSize: 15, marginBottom: 28 }}>Free consultation. No commitment.</p>
          <div className="cta-btns" style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button style={{ background: "#fff", color: "#4D91D2", fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 14, padding: "12px 22px", borderRadius: 8, border: "none", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }} onClick={scrollToServices}>
              Get started <ArrowRight size={14} aria-hidden="true" />
            </button>
            <button style={{ background: "transparent", color: "#4D91D2", fontFamily: "Inter,sans-serif", fontWeight: 500, fontSize: 14, padding: "12px 22px", borderRadius: 8, border: "1px solid #C0C0C0", cursor: "pointer" }} onClick={onOpenCA}>
              Talk to a CA
            </button>
          </div>
        </div>
      </section>

      <div className="divider" />
      <Footer onCAPortal={onCAPortal} onLegal={onLegal} />
    </>
  );
}

// ── PRICING PAGE ────────────────────────────────────────────────────────────────
const PRICING_TABS = [
  { key: "bizreg", label: "Business Registration", Icon: Building2 },
  { key: "gst",    label: "GST Compliance",        Icon: FileText },
  { key: "mca",    label: "MCA Filings",            Icon: Landmark },
];

function PricingPage({ onHome, onBuy, onCAPortal, onOpenCA, onLegal }) {
  const [active, setActive] = useState("bizreg");
  const svc = SERVICE_DATA[active];

  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <section style={{ padding: "72px 24px 24px", textAlign: "center" }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <p className="int" style={{ fontSize: 12, fontWeight: 600, color: "#4D91D2", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Pricing</p>
          <h1 className="bg" style={{ fontSize: "clamp(32px, 5vw, 54px)", fontWeight: 800, letterSpacing: "-2px", color: "#4D91D2", lineHeight: 1.06, marginBottom: 16 }}>
            Simple, transparent pricing.
          </h1>
          <p className="int" style={{ fontSize: 16, color: "#4D91D2", lineHeight: 1.8 }}>
            Government fees included. No hidden charges. Pick a service to see plans.
          </p>
        </div>
      </section>

      <section style={{ padding: "32px 24px 0", maxWidth: 1000, margin: "0 auto" }}>
        <div className="seg-row" style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: 48, flexWrap: "wrap" }}>
          {PRICING_TABS.map(t => (
            <div key={t.key} className={`seg-tab ${active === t.key ? "active" : ""}`} onClick={() => setActive(t.key)}>
              <t.Icon size={15} aria-hidden="true" /> {t.label}
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: "0 24px 72px", maxWidth: 1000, margin: "0 auto" }}>
        <div className="price-grid" style={{ display: "grid", gridTemplateColumns: `repeat(${svc.pricing.length}, 1fr)`, gap: 16 }}>
          {svc.pricing.map((p, i) => (
            <div key={i} className={`price-card ${p.feat ? "feat" : ""}`}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: p.feat ? "rgba(255,255,255,0.1)" : svc.bg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
                <svc.Icon size={18} color={p.feat ? "#fff" : svc.color} aria-hidden="true" />
              </div>
              {p.feat && <div className="int" style={{ fontSize: 11, fontWeight: 600, color: "#4D91D2", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Most popular</div>}
              <div className="bg" style={{ fontSize: 17, fontWeight: 700, color: p.feat ? "#fff" : "#4D91D2", marginBottom: 4 }}>{p.name}</div>
              <div className="bg" style={{ fontSize: 32, fontWeight: 800, color: p.feat ? "#fff" : "#4D91D2", letterSpacing: "-1.5px", marginBottom: 4 }}>{p.price}</div>
              <div className="int" style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: p.feat ? "#C0C0C0" : "#C0C0C0", marginBottom: 22 }}>
                <Clock size={13} aria-hidden="true" /> {p.time}
              </div>
              <ul style={{ listStyle: "none", marginBottom: 24 }}>
                {p.items.map((item, j) => (
                  <li key={j} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <Check size={13} color={p.feat ? "#C0C0C0" : svc.color} aria-hidden="true" style={{ flexShrink: 0 }} />
                    <span className="int" style={{ fontSize: 13, color: p.feat ? "#C0C0C0" : "#C0C0C0" }}>{item}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => onBuy({ serviceTitle: svc.title, planName: p.name, price: p.price, amount: parseInt(String(p.price).replace(/[^0-9]/g, ""), 10) || 0, color: svc.color, Icon: svc.Icon, service_type: active, plan_value: p.name, lead_id: null })}
                style={{ background: p.feat ? "#fff" : "#BA3F1D", color: p.feat ? "#BA3F1D" : "#fff", fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 14, padding: "11px 0", borderRadius: 8, border: "none", cursor: "pointer", width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                Buy now <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      <section style={{ padding: "0 24px 80px" }}>
        <div style={{ maxWidth: 600, margin: "64px auto 0", background: "#FFFFFF", borderRadius: 20, padding: "48px 40px", textAlign: "center" }}>
          <h2 className="bg" style={{ fontSize: "clamp(20px, 3vw, 30px)", fontWeight: 800, letterSpacing: "-1px", color: "#4D91D2", marginBottom: 10 }}>Need something custom?</h2>
          <p className="int" style={{ color: "#4D91D2", fontSize: 14, marginBottom: 24 }}>Bulk filings, multi-entity setups, or a one-off question — talk to a CA directly.</p>
          <button className="btn-dark" onClick={onOpenCA}>Talk to a CA <ArrowRight size={14} aria-hidden="true" /></button>
        </div>
      </section>

      <div className="divider" />
      <Footer onCAPortal={onCAPortal} onLegal={onLegal} />
    </div>
  );
}

// ── ABOUT PAGE ─────────────────────────────────────────────────────────────────
const VALUES = [
  { Icon: Rocket, title: "Speed", desc: "AI handles intake, drafting, and document checks so your filing moves in days, not weeks." },
  { Icon: ShieldCheck, title: "Compliance-first", desc: "Every filing is reviewed and signed off by a licensed CA before it touches a government portal." },
  { Icon: Sparkles, title: "Transparent pricing", desc: "What you see is what you pay. Government fees included, no surprise add-ons later." },
  { Icon: Lock, title: "Your data, protected", desc: "Documents are encrypted and only accessed by the CA assigned to your filing." },
];

function AboutPage({ onHome, onGetStarted, onCAPortal, onOpenCA, onLegal }) {
  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <section style={{ padding: "80px 24px 64px", textAlign: "center" }}>
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <h1 className="bg" style={{ fontSize: "clamp(32px, 5.5vw, 58px)", fontWeight: 800, letterSpacing: "-2px", color: "#4D91D2", lineHeight: 1.06, marginBottom: 18 }}>
            Compliance shouldn't slow founders down.
          </h1>
          <p className="int" style={{ fontSize: 16, color: "#4D91D2", lineHeight: 1.85 }}>
            We started [Brand] after watching too many small businesses lose weeks to paperwork they didn't understand. Real CAs, accelerated by AI, handling the parts that used to take forever.
          </p>
        </div>
      </section>

      <div className="divider" />

      <section style={{ padding: "72px 24px", maxWidth: 1000, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <p className="int" style={{ fontSize: 12, fontWeight: 600, color: "#4D91D2", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>What we believe</p>
          <h2 className="bg" style={{ fontSize: "clamp(24px, 3.5vw, 38px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#4D91D2" }}>Four things we never compromise on.</h2>
        </div>
        <div className="inc-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {VALUES.map(({ Icon, title, desc }, i) => (
            <div key={i} style={{ background: "#FFFFFF", borderRadius: 12, padding: 28 }}>
              <div style={{ width: 40, height: 40, borderRadius: 8, background: "#4D91D2", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                <Icon size={18} color="#fff" aria-hidden="true" />
              </div>
              <h3 className="bg" style={{ fontSize: 17, fontWeight: 700, color: "#4D91D2", marginBottom: 8, letterSpacing: "-0.3px" }}>{title}</h3>
              <p className="int" style={{ fontSize: 14, color: "#4D91D2", lineHeight: 1.75 }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ background: "#4D91D2", padding: "56px 24px" }}>
        <div className="stat-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24, maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
          {[["5,000+","companies registered"],["₹300Cr+","funds raised"],["4.9★","Google rating"],["48 hrs","avg turnaround"]].map(([v,l]) => (
            <div key={l}>
              <div className="bg" style={{ fontSize: 30, fontWeight: 800, color: "#E8C34A", letterSpacing: "-1px" }}>{v}</div>
              <div className="int" style={{ fontSize: 13, color: "#FFFFFF", marginTop: 4 }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: "0 24px 80px" }}>
        <div style={{ maxWidth: 640, margin: "64px auto 0", background: "#FFFFFF", borderRadius: 20, padding: "52px 40px", textAlign: "center" }}>
          <h2 className="bg" style={{ fontSize: "clamp(22px, 3.5vw, 36px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#4D91D2", marginBottom: 10 }}>Ready to get started?</h2>
          <p className="int" style={{ color: "#FFFFFF", fontSize: 15, marginBottom: 28 }}>Free consultation. No commitment.</p>
          <button className="btn-dark" onClick={onGetStarted}>Get started <ArrowRight size={14} aria-hidden="true" /></button>
        </div>
      </section>

      <div className="divider" />
      <Footer onCAPortal={onCAPortal} onLegal={onLegal} />
    </div>
  );
}

// ── PAYMENT SCREEN ─────────────────────────────────────────────────────────────
const BANKS = ["HDFC Bank","ICICI Bank","State Bank of India","Axis Bank","Kotak Mahindra Bank"];

function PaymentScreen({ plan, onHome }) {
  const [method, setMethod] = useState("upi");
  const [upiId, setUpiId] = useState("");
  const [card, setCard] = useState({ number: "", expiry: "", cvv: "" });
  const [bank, setBank] = useState("");
  const [paying, setPaying] = useState(false);
  const [done, setDone] = useState(false);
  const [payErr, setPayErr] = useState("");
  const demoMode = !apiOn();
  const [orderId] = useState(() => "ORD" + Math.floor(100000 + Math.random() * 900000));

  if (!plan) {
    return (
      <div style={{ textAlign: "center", padding: "100px 24px" }}>
        <p className="int" style={{ fontSize: 15, color: "#4D91D2", marginBottom: 24 }}>No plan selected.</p>
        <button className="btn-dark" onClick={onHome}>Back to home</button>
      </div>
    );
  }

  const { serviceTitle, planName, price, color, Icon } = plan;

  const canPay = method === "upi" ? upiId.includes("@")
    : method === "card" ? card.number.length >= 12 && card.expiry && card.cvv.length === 3
    : !!bank;

  const handlePay = async () => {
    // DEMO MODE: no backend → keep the fake success after a short delay.
    if (!apiOn()) {
      if (!canPay) return;
      setPaying(true);
      setTimeout(() => { setPaying(false); setDone(true); }, 1200);
      return;
    }

    // LIVE MODE: ignore the demo UPI/card fields; Razorpay's own modal collects payment.
    setPaying(true);
    setPayErr("");
    try {
      const ok = await loadRazorpay();
      if (!ok) throw new Error("Could not load payment gateway. Check your connection.");

      const order = await api.createOrder({
        service_type: plan.service_type,
        plan_value: plan.plan_value,
        amount: plan.amount,
        lead_id: plan.lead_id || null,
      });

      const rzp = new window.Razorpay({
        key: order.key_id,
        amount: order.amount * 100,
        currency: "INR",
        name: "[Brand]",
        description: `${plan.serviceTitle} — ${plan.planName}`,
        order_id: order.razorpay_order_id,
        handler: async (resp) => {
          try {
            await api.verifyPayment({
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
            });
            setPaying(false);
            setDone(true);
          } catch (e) {
            setPaying(false);
            setPayErr("Payment captured but verification failed. Contact support with your payment ID.");
          }
        },
        modal: { ondismiss: () => setPaying(false) },
        theme: { color: "#4D91D2" },
      });
      rzp.open();
    } catch (e) {
      setPaying(false);
      setPayErr(e.message || "Could not start payment.");
    }
  };

  if (done) {
    return (
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "80px 24px", textAlign: "center" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
          <CheckCircle size={32} color="#4D91D2" aria-hidden="true" />
        </div>
        <h2 className="bg" style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-1px", color: "#4D91D2", marginBottom: 10 }}>Payment successful!</h2>
        <p className="int" style={{ fontSize: 15, color: "#4D91D2", lineHeight: 1.8, marginBottom: 6 }}>
          {planName} — {price} paid for {serviceTitle}.
        </p>
        <p className="int" style={{ fontSize: 13, color: "#4D91D2", marginBottom: 20 }}>Order ID: {orderId}</p>
        <div style={{ background: "#FFFFFF", border: "1px solid #C0C0C0", borderRadius: 12, padding: "18px 20px", marginBottom: 32 }}>
          <p className="int" style={{ fontSize: 14, color: "#4D91D2", lineHeight: 1.7, margin: 0 }}>
            Within 24 hours, one of our CAs will contact you to begin the process.
          </p>
        </div>
        <button className="btn-dark" onClick={onHome}>Back to home</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: "48px 24px" }}>
      <button onClick={onHome} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: "#4D91D2", fontFamily: "Inter,sans-serif", fontSize: 13, marginBottom: 28, padding: 0 }}>
        <ArrowLeft size={14} aria-hidden="true" /> Back
      </button>

      {/* Order summary */}
      <div style={{ background: "#FFFFFF", border: "1px solid #C0C0C0", borderRadius: 14, padding: 22, display: "flex", alignItems: "center", gap: 14, marginBottom: 28 }}>
        <div style={{ width: 44, height: 44, borderRadius: 10, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Icon size={20} color={color} aria-hidden="true" />
        </div>
        <div style={{ flex: 1 }}>
          <div className="bg" style={{ fontSize: 15, fontWeight: 700, color: "#4D91D2" }}>{planName}</div>
          <div className="int" style={{ fontSize: 12, color: "#4D91D2" }}>{serviceTitle}</div>
        </div>
        <div className="bg" style={{ fontSize: 20, fontWeight: 800, color: "#4D91D2" }}>{price}</div>
      </div>

      {demoMode ? (
        <h2 className="bg" style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.5px", color: "#4D91D2", marginBottom: 16 }}>Choose payment method</h2>
      ) : (
        <div style={{ background: "#FFFFFF", border: "1px solid #C0C0C0", borderRadius: 12, padding: "16px 18px", marginBottom: 20 }}>
          <p className="int" style={{ fontSize: 13, color: "#4D91D2", lineHeight: 1.7, margin: 0 }}>
            You'll pay securely via Razorpay — UPI, card, netbanking, and wallets all supported in the next step.
          </p>
        </div>
      )}

      {demoMode && (
      <div className="pay-methods" style={{ display: "flex", gap: 10, marginBottom: 24 }}>
        <div className={`pay-method ${method === "upi" ? "sel" : ""}`} onClick={() => setMethod("upi")}>
          <Smartphone size={18} color={method === "upi" ? "#4D91D2" : "#C0C0C0"} aria-hidden="true" style={{ margin: "0 auto 6px" }} />
          <div className="int" style={{ fontSize: 13, fontWeight: 600, color: "#4D91D2" }}>UPI</div>
        </div>
        <div className={`pay-method ${method === "card" ? "sel" : ""}`} onClick={() => setMethod("card")}>
          <CreditCard size={18} color={method === "card" ? "#4D91D2" : "#C0C0C0"} aria-hidden="true" style={{ margin: "0 auto 6px" }} />
          <div className="int" style={{ fontSize: 13, fontWeight: 600, color: "#4D91D2" }}>Card</div>
        </div>
        <div className={`pay-method ${method === "netbanking" ? "sel" : ""}`} onClick={() => setMethod("netbanking")}>
          <Wallet size={18} color={method === "netbanking" ? "#4D91D2" : "#C0C0C0"} aria-hidden="true" style={{ margin: "0 auto 6px" }} />
          <div className="int" style={{ fontSize: 13, fontWeight: 600, color: "#4D91D2" }}>Netbanking</div>
        </div>
      </div>
      )}

      {demoMode && method === "upi" && (
        <div style={{ marginBottom: 28 }}>
          <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>UPI ID</label>
          <input className="field" placeholder="yourname@upi" value={upiId} onChange={e => setUpiId(e.target.value)} />
        </div>
      )}

      {demoMode && method === "card" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 28 }}>
          <div>
            <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Card number</label>
            <input className="field" placeholder="1234 5678 9012 3456" value={card.number} onChange={e => setCard(c => ({ ...c, number: e.target.value.replace(/\D/g, "") }))} maxLength={16} />
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Expiry</label>
              <input className="field" placeholder="MM/YY" value={card.expiry} onChange={e => setCard(c => ({ ...c, expiry: e.target.value }))} maxLength={5} />
            </div>
            <div style={{ flex: 1 }}>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>CVV</label>
              <input className="field" placeholder="123" value={card.cvv} onChange={e => setCard(c => ({ ...c, cvv: e.target.value.replace(/\D/g, "") }))} maxLength={3} />
            </div>
          </div>
        </div>
      )}

      {demoMode && method === "netbanking" && (
        <div style={{ marginBottom: 28 }}>
          <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 10 }}>Select your bank</label>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {BANKS.map(b => (
              <div key={b} className={`radio-card ${bank === b ? "sel" : ""}`} onClick={() => setBank(b)}>
                <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${bank === b ? "#4D91D2" : "#C0C0C0"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {bank === b && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#4D91D2" }} />}
                </div>
                <span className="int" style={{ fontSize: 14, fontWeight: 500, color: "#4D91D2" }}>{b}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {payErr && <p className="int" style={{ fontSize: 13, color: "#BA3F1D", marginBottom: 16 }}>{payErr}</p>}

      <button className="btn-dark" style={{ width: "100%", justifyContent: "center", opacity: ((demoMode ? canPay : true) && !paying) ? 1 : 0.5 }} disabled={(demoMode && !canPay) || paying} onClick={handlePay}>
        {paying ? "Processing…" : `Pay ${price}`}
      </button>
      <p className="int" style={{ fontSize: 12, color: "#4D91D2", textAlign: "center", marginTop: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
        <Lock size={11} aria-hidden="true" /> Payments are encrypted and secure
      </p>
    </div>
  );
}

// ── CA DASHBOARD ───────────────────────────────────────────────────────────────
const MOCK_LEADS = [
  { id: 1, name: "Rahul Mehta", service: "Business Registration", phone: "+91 98765 43210", date: "Jun 14, 2026", status: "New" },
  { id: 2, name: "Priya Sharma", service: "GST Compliance", phone: "+91 91234 56780", date: "Jun 13, 2026", status: "In Progress" },
  { id: 3, name: "Amit Patel", service: "MCA Filings", phone: "+91 99887 76655", date: "Jun 13, 2026", status: "Completed" },
  { id: 4, name: "Sneha Iyer", service: "GST Compliance", phone: "+91 90909 08080", date: "Jun 12, 2026", status: "New" },
  { id: 5, name: "Vikram Singh", service: "Business Registration", phone: "+91 98989 12121", date: "Jun 11, 2026", status: "In Progress" },
  { id: 6, name: "Anjali Desai", service: "MCA Filings", phone: "+91 93456 78901", date: "Jun 10, 2026", status: "Completed" },
  { id: 7, name: "Karan Joshi", service: "Business Registration", phone: "+91 97654 32109", date: "Jun 9, 2026", status: "New" },
];

const STATUS_STYLE = {
  "New": { bg: "#4D91D2", color: "#FFFFFF" },
  "In Progress": { bg: "#E8C34A", color: "#4D91D2" },
  "Completed": { bg: "#BA3F1D", color: "#FFFFFF" },
};
const STATUS_CYCLE = { "New": "In Progress", "In Progress": "Completed", "Completed": "New" };

function CADashboard({ onHome }) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [caToken, setCaToken] = useState("");
  const [step, setStep] = useState(0); // 0 = phone, 1 = otp
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [leads, setLeads] = useState(MOCK_LEADS);
  const [filter, setFilter] = useState("All");

  // Stay logged in across refreshes if we still have a valid-looking token.
  useEffect(() => {
    const saved = localStorage.getItem("ca_token") || "";
    if (saved && apiOn()) {
      setCaToken(saved);
      setLoggedIn(true);
    }
  }, []);

  const handleLoginSuccess = (result) => {
    if (apiOn() && result?.token) {
      localStorage.setItem("ca_token", result.token);
      setCaToken(result.token);
    }
    setLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("ca_token");
    setCaToken("");
    setLoggedIn(false);
    onHome();
  };

  // When logged in with backend on, pull real leads and normalise to table shape.
  useEffect(() => {
    if (!loggedIn || !apiOn()) return;
    (async () => {
      try {
        const r = await api.listLeads("All", caToken);
        const svcLabel = { bizreg: "Business Registration", gst: "GST Compliance", mca: "MCA Filings" };
        const rows = (r.leads || []).map(l => ({
          id: l.id,
          name: l.data?.name || "—",
          service: svcLabel[l.service_type] || l.service_type,
          phone: l.data?.phone || "—",
          date: l.created_at ? new Date(l.created_at * 1000).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—",
          status: l.status || "New",
        }));
        setLeads(rows);
      } catch (e) {
        // Token expired or rejected mid-session → kick back to login.
        if (e.message && e.message.toLowerCase().includes("logged in")) {
          localStorage.removeItem("ca_token");
          setCaToken("");
          setLoggedIn(false);
        }
      }
    })();
  }, [loggedIn, caToken]);

  if (!loggedIn) {
    return (
      <div style={{ maxWidth: 420, margin: "0 auto", padding: "80px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ width: 48, height: 48, borderRadius: 10, background: "#4D91D2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
            <LayoutGrid size={22} color="#fff" aria-hidden="true" />
          </div>
          <h2 className="bg" style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-1px", color: "#4D91D2", marginBottom: 6 }}>CA Portal</h2>
          <p className="int" style={{ fontSize: 14, color: "#4D91D2" }}>Internal access for our CA team only.</p>
        </div>

        <StepBar step={step} total={2} color="#4D91D2" />

        {step === 0 ? (
          <>
            <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Registered phone number</label>
            <input className="field" placeholder="+91 98765 43210" value={phone} onChange={e => setPhone(e.target.value)} style={{ marginBottom: 20 }} />
            <button className="btn-dark" style={{ width: "100%", justifyContent: "center" }} onClick={() => { if (phone) { if (apiOn()) api.sendOtp(phone).catch(()=>{}); setStep(1); } }}>
              Send OTP <ArrowRight size={14} aria-hidden="true" />
            </button>
          </>
        ) : (
          <OTPStep phone={phone} color="#4D91D2" otp={otp} onChange={setOtp} onVerify={handleLoginSuccess} onBack={() => setStep(0)} verifyLabel="Verify & log in" verifyFn={apiOn() ? (p, c) => api.dashboardLogin(p, c) : undefined} />
        )}

        <button onClick={onHome} className="int" style={{ display: "block", margin: "24px auto 0", background: "none", border: "none", color: "#4D91D2", fontSize: 13, cursor: "pointer" }}>← Back to site</button>
      </div>
    );
  }

  const cycleStatus = (id) => {
    const cur = leads.find(l => l.id === id);
    if (!cur) return;
    const next = STATUS_CYCLE[cur.status];
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status: next } : l));
    if (apiOn()) api.setLeadStatus(id, next, caToken).catch(() => {});
  };

  const filtered = filter === "All" ? leads : leads.filter(l => l.status === filter);
  const counts = {
    total: leads.length,
    New: leads.filter(l => l.status === "New").length,
    "In Progress": leads.filter(l => l.status === "In Progress").length,
    Completed: leads.filter(l => l.status === "Completed").length,
  };

  return (
    <div className="dash-shell">
      <div className="dash-sidebar">
        <div className="dash-link active"><LayoutGrid size={16} aria-hidden="true" /> Overview</div>
        <div className="dash-link"><Users size={16} aria-hidden="true" /> Clients</div>
        <div className="dash-link" onClick={handleLogout}><LogOut size={16} aria-hidden="true" /> Exit portal</div>
      </div>

      <div style={{ flex: 1, padding: "32px 28px", background: "#FFFFFF" }}>
        <h1 className="bg" style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.8px", color: "#4D91D2", marginBottom: 4 }}>Overview</h1>
        <p className="int" style={{ fontSize: 13, color: "#4D91D2", marginBottom: 28 }}>Mock data shown — connects to live leads once the backend is wired.</p>

        <div className="dash-stats" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 32 }}>
          {[
            ["Total leads", counts.total, "#4D91D2"],
            ["New", counts.New, "#4D91D2"],
            ["In progress", counts["In Progress"], "#E8C34A"],
            ["Completed", counts.Completed, "#BA3F1D"],
          ].map(([label, val, color]) => (
            <div key={label} className="dash-stat">
              <div className="bg" style={{ fontSize: 26, fontWeight: 800, color, letterSpacing: "-1px" }}>{val}</div>
              <div className="int" style={{ fontSize: 13, color: "#4D91D2", marginTop: 2 }}>{label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
          {["All","New","In Progress","Completed"].map(f => (
            <div key={f} className={`filter-pill ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{f}</div>
          ))}
        </div>

        <div className="dash-table-wrap" style={{ background: "#fff", border: "1px solid #C0C0C0", borderRadius: 12, overflow: "hidden" }}>
          <table className="dash-table">
            <thead>
              <tr>
                <th>Name</th><th>Service</th><th>Phone</th><th>Submitted</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(l => (
                <tr key={l.id}>
                  <td className="int" style={{ fontWeight: 600, color: "#4D91D2" }}>{l.name}</td>
                  <td>{l.service}</td>
                  <td>{l.phone}</td>
                  <td>{l.date}</td>
                  <td>
                    <span className="status-badge" style={{ background: STATUS_STYLE[l.status].bg, color: STATUS_STYLE[l.status].color }} onClick={() => cycleStatus(l.id)}>
                      {l.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: "center", padding: 24, color: "#4D91D2" }}>No leads in this category.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="int" style={{ fontSize: 12, color: "#4D91D2", marginTop: 10 }}>Click a status badge to cycle it (New → In Progress → Completed) — demo only.</p>
      </div>
    </div>
  );
}

// ── LEGAL / CONTACT PAGES ───────────────────────────────────────────────────────
const LEGAL_CONTENT = {
  privacy: {
    title: "Privacy Policy",
    intro: "Your data is handled with the same care a CA gives a client file. Here's exactly what we collect and why.",
    sections: [
      { h: "What we collect", p: "Name, phone number, email, and the business or filing details you submit through our forms. For filings, we also collect PAN, TAN, and supporting documents you upload." },
      { h: "Why we collect it", p: "Solely to deliver the service you request — registration, GST, or MCA filing — and to contact you about it. We do not sell your data to third parties." },
      { h: "Who can see it", p: "Only the CA assigned to your filing and authorised staff. Documents are stored encrypted and accessed on a need-to-know basis." },
      { h: "How long we keep it", p: "As long as required by law for compliance records (typically 8 years for tax-related documents), after which it is securely deleted." },
      { h: "Your rights", p: "You may request access to, correction of, or deletion of your personal data at any time by writing to us at the contact details below." },
    ],
  },
  terms: {
    title: "Terms of Service",
    intro: "Plain-language terms covering how our service works and what you can expect from us.",
    sections: [
      { h: "Our service", p: "We provide business registration, GST, and MCA compliance support. Filings are prepared by us and reviewed by a licensed Chartered Accountant before submission to government portals." },
      { h: "Your responsibilities", p: "You agree to provide accurate, complete information and valid documents. We are not liable for delays or rejections caused by incorrect or incomplete details you supply." },
      { h: "Government fees & timelines", p: "Quoted prices include applicable government fees unless stated otherwise. Processing timelines are estimates and depend on government portal availability." },
      { h: "Limitation of liability", p: "Our liability is limited to the fees you paid for the specific service. We are not responsible for outcomes determined solely by government authorities." },
      { h: "Changes to terms", p: "We may update these terms. Material changes will be communicated via email or a notice on this site." },
    ],
  },
  refund: {
    title: "Refund Policy",
    intro: "Clear rules on when refunds apply. No fine print games.",
    sections: [
      { h: "Before work begins", p: "If you cancel before we start processing your filing, you are eligible for a full refund of professional fees (government fees already paid to authorities are non-refundable)." },
      { h: "After work begins", p: "Once document preparation or filing has started, professional fees are refundable on a pro-rata basis depending on the stage of work completed." },
      { h: "Government fees", p: "Statutory and government filing fees paid on your behalf cannot be refunded once submitted to the MCA, GST, or income tax portals." },
      { h: "Service failure on our part", p: "If we fail to deliver a service due to our own error, you receive a full refund of professional fees, or we redo the work at no extra cost — your choice." },
      { h: "How to request", p: "Email us with your order ID. Approved refunds are processed to the original payment method within 7–10 working days." },
    ],
  },
};

function LegalPage({ docKey, onHome, onCAPortal, onLegal }) {
  const d = LEGAL_CONTENT[docKey];
  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <div style={{ background: "#FFFFFF", borderBottom: "1px solid #C0C0C0", padding: "10px 24px" }}>
        <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={onHome} className="int" style={{ fontSize: 13, color: "#4D91D2", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, padding: 0 }}>
            <ArrowLeft size={13} aria-hidden="true" /> Home
          </button>
          <span className="int" style={{ color: "#4D91D2", fontSize: 13 }}>/</span>
          <span className="int" style={{ fontSize: 13, color: "#4D91D2", fontWeight: 500 }}>{d.title}</span>
        </div>
      </div>

      <section style={{ maxWidth: 720, margin: "0 auto", padding: "64px 24px 72px" }}>
        <h1 className="bg" style={{ fontSize: "clamp(30px, 4.5vw, 46px)", fontWeight: 800, letterSpacing: "-1.8px", color: "#4D91D2", marginBottom: 14 }}>{d.title}</h1>
        <p className="int" style={{ fontSize: 16, color: "#4D91D2", lineHeight: 1.8, marginBottom: 12 }}>{d.intro}</p>
        <p className="int" style={{ fontSize: 13, color: "#4D91D2", marginBottom: 44 }}>Last updated: June 2026</p>

        {d.sections.map((s, i) => (
          <div key={i} style={{ marginBottom: 32 }}>
            <h2 className="bg" style={{ fontSize: 19, fontWeight: 700, color: "#4D91D2", marginBottom: 8, letterSpacing: "-0.3px" }}>{s.h}</h2>
            <p className="int" style={{ fontSize: 15, color: "#4D91D2", lineHeight: 1.85 }}>{s.p}</p>
          </div>
        ))}

        <div style={{ background: "#FFFFFF", borderRadius: 12, padding: 24, marginTop: 16 }}>
          <p className="int" style={{ fontSize: 13, color: "#4D91D2", lineHeight: 1.7 }}>
            This is a template policy for demonstration. Before going live, have it reviewed by a lawyer to ensure it complies with the IT Act, DPDP Act 2023, and Consumer Protection rules.
          </p>
        </div>
      </section>

      <div className="divider" />
      <Footer onCAPortal={onCAPortal} onLegal={onLegal} />
    </div>
  );
}

function ContactPage({ onHome, onCAPortal, onLegal }) {
  const [f, setF] = useState({ name: "", email: "", message: "" });
  const [done, setDone] = useState(false);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <div style={{ background: "#FFFFFF", borderBottom: "1px solid #C0C0C0", padding: "10px 24px" }}>
        <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={onHome} className="int" style={{ fontSize: 13, color: "#4D91D2", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, padding: 0 }}>
            <ArrowLeft size={13} aria-hidden="true" /> Home
          </button>
          <span className="int" style={{ color: "#4D91D2", fontSize: 13 }}>/</span>
          <span className="int" style={{ fontSize: 13, color: "#4D91D2", fontWeight: 500 }}>Contact</span>
        </div>
      </div>

      <section style={{ maxWidth: 560, margin: "0 auto", padding: "64px 24px 72px" }}>
        <h1 className="bg" style={{ fontSize: "clamp(30px, 4.5vw, 46px)", fontWeight: 800, letterSpacing: "-1.8px", color: "#4D91D2", marginBottom: 14, textAlign: "center" }}>Get in touch</h1>
        <p className="int" style={{ fontSize: 16, color: "#4D91D2", lineHeight: 1.8, marginBottom: 40, textAlign: "center" }}>
          Questions about a service or a filing? Send us a message and we'll reply within one working day.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 36 }}>
          {[
            ["Email", "hello@brand.in"],
            ["Phone", "+91 98765 43210"],
            ["Office", "Surat, Gujarat, India"],
          ].map(([label, val]) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "14px 18px", background: "#FFFFFF", borderRadius: 10 }}>
              <span className="int" style={{ fontSize: 13, color: "#4D91D2" }}>{label}</span>
              <span className="int" style={{ fontSize: 14, color: "#4D91D2", fontWeight: 600 }}>{val}</span>
            </div>
          ))}
        </div>

        {!done ? (
          <div style={{ background: "#fff", border: "1px solid #C0C0C0", borderRadius: 16, padding: 28 }}>
            <h2 className="bg" style={{ fontSize: 18, fontWeight: 700, color: "#4D91D2", marginBottom: 20 }}>Send a message</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 24 }}>
              <div>
                <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Name</label>
                <input className="field" placeholder="Your name" value={f.name} onChange={e => set("name", e.target.value)} />
              </div>
              <div>
                <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Email</label>
                <input className="field" type="email" placeholder="you@example.com" value={f.email} onChange={e => set("email", e.target.value)} />
              </div>
              <div>
                <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#4D91D2", display: "block", marginBottom: 6 }}>Message</label>
                <textarea className="field" placeholder="How can we help?" value={f.message} onChange={e => set("message", e.target.value)} rows={4} style={{ resize: "vertical", fontFamily: "Inter,sans-serif" }} />
              </div>
            </div>
            <button className="btn-dark" style={{ width: "100%", justifyContent: "center" }}
              onClick={() => { if (f.name && f.email && f.message) setDone(true); }}>
              Send message <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div style={{ background: "#FFFFFF", borderRadius: 16, padding: "40px 28px", textAlign: "center" }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px" }}>
              <CheckCircle size={26} color="#4D91D2" aria-hidden="true" />
            </div>
            <h3 className="bg" style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.6px", color: "#4D91D2", marginBottom: 8 }}>Message sent!</h3>
            <p className="int" style={{ fontSize: 14, color: "#4D91D2", lineHeight: 1.75 }}>Thanks {f.name}. We'll reply to {f.email} within one working day.</p>
          </div>
        )}
      </section>

      <div className="divider" />
      <Footer onCAPortal={onCAPortal} onLegal={onLegal} />
    </div>
  );
}

// ── ROUTER ────────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState({ page: null, form: false });
  const [scrollTarget, setScrollTarget] = useState(null);
  const [screen, setScreen] = useState(null); // null | 'signin' | 'pricing' | 'about' | 'dashboard' | 'payment'
  const [paymentPlan, setPaymentPlan] = useState(null);
  const [caModalOpen, setCaModalOpen] = useState(false);
  const [legalDoc, setLegalDoc] = useState(null); // 'privacy' | 'terms' | 'refund'

  const goHome  = () => { setView({ page: null, form: false }); setScreen(null); };
  const goSvc   = (p) => { setScreen(null); setView({ page: p, form: true }); }; // Learn More → form directly
  const goForm  = ()  => setView(v => ({ ...v, form: true }));
  const backSvc = ()  => goHome(); // back on form → home
  const goGetStarted  = () => { setScreen(null); setView({ page: null, form: false }); setScrollTarget("services-section"); };
  const goHowItWorks  = () => { setScreen(null); setView({ page: null, form: false }); setScrollTarget("how-it-works-section"); };
  const goBuy = (plan) => { setPaymentPlan(plan); setScreen("payment"); };
  const openCA = () => setCaModalOpen(true);
  const onLegal = (key) => { setView({ page: null, form: false }); if (key === "contact") { setScreen("contact"); setLegalDoc(null); } else { setScreen("legal"); setLegalDoc(key); } };

  const FormMap = { bizreg: BizRegForm, gst: GSTForm, mca: MCAForm };
  const FormComp = view.page ? FormMap[view.page] : null;

  return (
    <>
      <style>{STYLES}</style>
      <TalkToCAModal open={caModalOpen} onClose={() => setCaModalOpen(false)} />
      <Nav onHome={goHome} onGetStarted={goGetStarted} onSignIn={() => setScreen("signin")} onHowItWorks={goHowItWorks} onPricing={() => setScreen("pricing")} onAbout={() => setScreen("about")} />
      {screen === "signin" && <SignInPage onHome={goHome} />}
      {screen === "pricing" && <PricingPage onHome={goHome} onBuy={goBuy} onCAPortal={() => setScreen("dashboard")} onOpenCA={openCA} onLegal={onLegal} />}
      {screen === "about" && <AboutPage onHome={goHome} onGetStarted={goGetStarted} onCAPortal={() => setScreen("dashboard")} onOpenCA={openCA} onLegal={onLegal} />}
      {screen === "dashboard" && <CADashboard onHome={goHome} />}
      {screen === "payment" && <PaymentScreen plan={paymentPlan} onHome={goHome} />}
      {screen === "legal" && <LegalPage docKey={legalDoc} onHome={goHome} onCAPortal={() => setScreen("dashboard")} onLegal={onLegal} />}
      {screen === "contact" && <ContactPage onHome={goHome} onCAPortal={() => setScreen("dashboard")} onLegal={onLegal} />}
      {!screen && (
        <>
          {!view.page && <Home onService={goSvc} scrollTarget={scrollTarget} onScrollHandled={() => setScrollTarget(null)} onCAPortal={() => setScreen("dashboard")} onOpenCA={openCA} onLegal={onLegal} />}
          {view.page && !view.form && <ServicePage svcKey={view.page} onForm={goForm} onHome={goHome} />}
          {view.page && view.form && FormComp && <FormComp onBack={backSvc} onHome={goHome} onPay={goBuy} />}
        </>
      )}
    </>
  );
}
