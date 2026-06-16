import { useState } from "react";
import { Building2, FileText, Landmark, ArrowRight, ArrowLeft, Check, Star, Clock, ChevronDown, ChevronUp, CheckCircle } from "lucide-react";

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Bricolage+Grotesque:wght@700;800&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
  body{background:#fff;-webkit-font-smoothing:antialiased;}
  .bg{font-family:'Bricolage Grotesque',sans-serif;}
  .int{font-family:'Inter',sans-serif;}
  .btn-dark{background:#0F172A;color:#fff;font-family:'Inter',sans-serif;font-weight:600;font-size:14px;padding:12px 22px;border-radius:8px;border:none;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:background .15s;white-space:nowrap;}
  .btn-dark:hover{background:#1E293B;}
  .btn-ghost{background:transparent;color:#0F172A;font-family:'Inter',sans-serif;font-weight:500;font-size:14px;padding:12px 22px;border-radius:8px;border:1px solid #E2E8F0;cursor:pointer;transition:border-color .15s,background .15s;white-space:nowrap;}
  .btn-ghost:hover{border-color:#CBD5E1;background:#F8FAFC;}
  .field{width:100%;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:12px 14px;font-family:'Inter',sans-serif;font-size:14px;color:#0F172A;outline:none;transition:border-color .15s;}
  .field:focus{border-color:#0F172A;background:#fff;}
  .field::placeholder{color:#94A3B8;}
  .radio-card{border:1.5px solid #E2E8F0;border-radius:10px;padding:14px 16px;cursor:pointer;transition:all .15s;display:flex;align-items:center;gap:12px;}
  .radio-card:hover{border-color:#CBD5E1;background:#F8FAFC;}
  .radio-card.sel{border-color:#0F172A;background:#F8FAFC;}
  .slot-btn{border:1.5px solid #E2E8F0;border-radius:8px;padding:10px 16px;cursor:pointer;font-family:'Inter',sans-serif;font-size:13px;font-weight:500;color:#64748B;background:#fff;transition:all .15s;}
  .slot-btn:hover{border-color:#CBD5E1;}
  .slot-btn.sel{border-color:#0F172A;background:#0F172A;color:#fff;}
  .nav-a{color:#64748B;font-size:14px;font-family:'Inter',sans-serif;font-weight:500;transition:color .15s;cursor:pointer;}
  .nav-a:hover{color:#0F172A;}
  .svc-card-home{background:#fff;border:1px solid #E8EDF2;border-radius:16px;padding:32px;transition:box-shadow .2s,transform .2s;cursor:pointer;}
  .svc-card-home:hover{box-shadow:0 10px 36px rgba(0,0,0,0.09);transform:translateY(-3px);}
  .learn-btn{display:inline-flex;align-items:center;gap:6px;font-family:'Inter',sans-serif;font-size:14px;font-weight:600;background:none;border:none;padding:0;cursor:pointer;transition:gap .15s;}
  .learn-btn:hover{gap:10px;}
  .faq-item{border-bottom:1px solid #E2E8F0;padding:20px 0;cursor:pointer;}
  .divider{height:1px;background:#E2E8F0;}
  .price-card{background:#fff;border:1.5px solid #E2E8F0;border-radius:16px;padding:32px;}
  .price-card.feat{border-color:#0F172A;background:#0F172A;}
  @media(max-width:768px){
    .desk{display:none!important;}
    .svc-grid,.rev-grid,.price-grid{grid-template-columns:1fr!important;}
    .stat-grid{grid-template-columns:1fr 1fr!important;}
    .hero-btns,.cta-btns,.form-btns{flex-direction:column!important;align-items:stretch!important;}
    .inc-grid{grid-template-columns:1fr!important;}
  }
`;

// ── SHARED NAV ────────────────────────────────────────────────────────────────
function Nav({ onHome }) {
  return (
    <nav style={{ position: "sticky", top: 0, zIndex: 100, background: "rgba(255,255,255,0.95)", backdropFilter: "blur(12px)", borderBottom: "1px solid #E2E8F0" }}>
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "0 24px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span className="bg" onClick={onHome} style={{ fontWeight: 800, fontSize: 20, letterSpacing: "-0.5px", cursor: "pointer" }}>[Brand]</span>
        <div className="desk" style={{ display: "flex", gap: 32 }}>
          {["How it works","Pricing","About"].map(l => <span key={l} className="nav-a">{l}</span>)}
        </div>
        <button className="btn-dark" style={{ padding: "9px 18px" }}>Get started</button>
      </div>
    </nav>
  );
}

// ── STEP INDICATOR ────────────────────────────────────────────────────────────
function StepBar({ step, total, color }) {
  return (
    <div style={{ display: "flex", gap: 8, marginBottom: 32 }}>
      {[...Array(total)].map((_, i) => (
        <div key={i} style={{ flex: 1, height: 4, borderRadius: 4, background: i <= step ? color : "#E2E8F0", transition: "background .3s" }} />
      ))}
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
      <h2 className="bg" style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-1px", color: "#0F172A", marginBottom: 12 }}>You're all set!</h2>
      <p className="int" style={{ fontSize: 15, color: "#64748B", lineHeight: 1.75, maxWidth: 380, margin: "0 auto 32px" }}>{message}</p>
      <button className="btn-dark" onClick={onHome}>Back to home</button>
    </div>
  );
}

// ── FORM: BUSINESS REGISTRATION ───────────────────────────────────────────────
const COMPANY_TYPES = [
  { val: "pvt", label: "Private Limited Company", desc: "Most popular for startups & investors" },
  { val: "llp", label: "LLP", desc: "Flexible structure, lower compliance" },
  { val: "opc", label: "One Person Company (OPC)", desc: "Solo founder, limited liability" },
  { val: "partner", label: "Partnership Firm", desc: "2+ partners, simple setup" },
  { val: "prop", label: "Proprietorship", desc: "Single owner, easiest to start" },
  { val: "s8", label: "Section 8 Company (NGO)", desc: "Non-profit, charitable purpose" },
];

function BizRegForm({ onBack, onHome }) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", email: "", type: "" });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const color = "#0D9488";

  if (done) return <Success color={color} message="Our team will contact you within 24 hours to begin the registration process." onHome={onHome} />;

  return (
    <div style={{ maxWidth: 540, margin: "0 auto", padding: "48px 24px" }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: "#64748B", fontFamily: "Inter,sans-serif", fontSize: 13, marginBottom: 32, padding: 0 }}>
        <ArrowLeft size={14} aria-hidden="true" /> Back
      </button>

      <StepBar step={step} total={2} color={color} />

      {step === 0 && (
        <>
          <div style={{ marginBottom: 32 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "#F0FDFA", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
              <Building2 size={20} color={color} aria-hidden="true" />
            </div>
            <h2 className="bg" style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-1px", color: "#0F172A", marginBottom: 6 }}>Business Registration</h2>
            <p className="int" style={{ fontSize: 14, color: "#64748B" }}>Step 1 of 2 — Your contact details</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 28 }}>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 6 }}>Full name</label>
              <input className="field" placeholder="Rahul Mehta" value={f.name} onChange={e => set("name", e.target.value)} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 6 }}>Phone number</label>
              <input className="field" placeholder="+91 98765 43210" value={f.phone} onChange={e => set("phone", e.target.value)} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 6 }}>Email address</label>
              <input className="field" type="email" placeholder="rahul@example.com" value={f.email} onChange={e => set("email", e.target.value)} />
            </div>
          </div>
          <button className="btn-dark" style={{ width: "100%", justifyContent: "center" }}
            onClick={() => { if (f.name && f.phone && f.email) setStep(1); }}>
            Next <ArrowRight size={14} aria-hidden="true" />
          </button>
        </>
      )}

      {step === 1 && (
        <>
          <div style={{ marginBottom: 32 }}>
            <h2 className="bg" style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-1px", color: "#0F172A", marginBottom: 6 }}>What type of company?</h2>
            <p className="int" style={{ fontSize: 14, color: "#64748B" }}>Step 2 of 2 — Select your structure</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
            {COMPANY_TYPES.map(ct => (
              <div key={ct.val} className={`radio-card ${f.type === ct.val ? "sel" : ""}`} onClick={() => set("type", ct.val)}>
                <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${f.type === ct.val ? color : "#CBD5E1"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {f.type === ct.val && <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />}
                </div>
                <div>
                  <div className="int" style={{ fontSize: 14, fontWeight: 600, color: "#0F172A" }}>{ct.label}</div>
                  <div className="int" style={{ fontSize: 12, color: "#94A3B8", marginTop: 2 }}>{ct.desc}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="form-btns" style={{ display: "flex", gap: 10 }}>
            <button className="btn-ghost" onClick={() => setStep(0)} style={{ flex: 1, justifyContent: "center" }}>Back</button>
            <button className="btn-dark" style={{ flex: 1, justifyContent: "center", background: color }}
              onClick={() => { if (f.type) setDone(true); }}>
              Submit request <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ── FORM: GST ─────────────────────────────────────────────────────────────────
function GSTForm({ onBack, onHome }) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", email: "", pan: "", tan: "", biz: "", gstType: "" });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const color = "#16A34A";

  const GST_TYPES = [
    { val: "reg", label: "GST Registration", desc: "Get your GSTIN" },
    { val: "filing", label: "Monthly / Quarterly Filing", desc: "GSTR-1, GSTR-3B, reconciliation" },
    { val: "notice", label: "GST Notice Handling", desc: "Reply drafting & representation" },
    { val: "annual", label: "Annual Return (GSTR-9)", desc: "Year-end audit & reconciliation" },
  ];

  if (done) return <Success color={color} message="Our GST expert will review your details and reach you within 24 hours." onHome={onHome} />;

  return (
    <div style={{ maxWidth: 540, margin: "0 auto", padding: "48px 24px" }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: "#64748B", fontFamily: "Inter,sans-serif", fontSize: 13, marginBottom: 32, padding: 0 }}>
        <ArrowLeft size={14} aria-hidden="true" /> Back
      </button>

      <StepBar step={step} total={2} color={color} />

      {step === 0 && (
        <>
          <div style={{ marginBottom: 32 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "#F0FDF4", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
              <FileText size={20} color={color} aria-hidden="true" />
            </div>
            <h2 className="bg" style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-1px", color: "#0F172A", marginBottom: 6 }}>GST Compliance</h2>
            <p className="int" style={{ fontSize: 14, color: "#64748B" }}>Step 1 of 2 — Your contact details</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 28 }}>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 6 }}>Full name</label>
              <input className="field" placeholder="Priya Sharma" value={f.name} onChange={e => set("name", e.target.value)} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 6 }}>Phone number</label>
              <input className="field" placeholder="+91 98765 43210" value={f.phone} onChange={e => set("phone", e.target.value)} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 6 }}>Email address</label>
              <input className="field" type="email" placeholder="priya@example.com" value={f.email} onChange={e => set("email", e.target.value)} />
            </div>
          </div>
          <button className="btn-dark" style={{ width: "100%", justifyContent: "center", background: color }}
            onClick={() => { if (f.name && f.phone && f.email) setStep(1); }}>
            Next <ArrowRight size={14} aria-hidden="true" />
          </button>
        </>
      )}

      {step === 1 && (
        <>
          <div style={{ marginBottom: 32 }}>
            <h2 className="bg" style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-1px", color: "#0F172A", marginBottom: 6 }}>Business details</h2>
            <p className="int" style={{ fontSize: 14, color: "#64748B" }}>Step 2 of 2 — PAN, TAN & service needed</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 24 }}>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 6 }}>Business / trade name</label>
              <input className="field" placeholder="GreenLeaf Foods" value={f.biz} onChange={e => set("biz", e.target.value)} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 6 }}>PAN number <span style={{ color: "#94A3B8", fontWeight: 400 }}>(required)</span></label>
              <input className="field" placeholder="ABCDE1234F" value={f.pan} onChange={e => set("pan", e.target.value.toUpperCase())} maxLength={10} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 6 }}>TAN number <span style={{ color: "#94A3B8", fontWeight: 400 }}>(if applicable)</span></label>
              <input className="field" placeholder="MUMA12345B" value={f.tan} onChange={e => set("tan", e.target.value.toUpperCase())} maxLength={10} />
            </div>
          </div>
          <div style={{ marginBottom: 28 }}>
            <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 10 }}>What do you need?</label>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {GST_TYPES.map(gt => (
                <div key={gt.val} className={`radio-card ${f.gstType === gt.val ? "sel" : ""}`} onClick={() => set("gstType", gt.val)}>
                  <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${f.gstType === gt.val ? color : "#CBD5E1"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {f.gstType === gt.val && <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />}
                  </div>
                  <div>
                    <div className="int" style={{ fontSize: 14, fontWeight: 600, color: "#0F172A" }}>{gt.label}</div>
                    <div className="int" style={{ fontSize: 12, color: "#94A3B8", marginTop: 2 }}>{gt.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="form-btns" style={{ display: "flex", gap: 10 }}>
            <button className="btn-ghost" onClick={() => setStep(0)} style={{ flex: 1, justifyContent: "center" }}>Back</button>
            <button style={{ flex: 1, justifyContent: "center", background: color, color: "#fff", fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 14, padding: "12px 22px", borderRadius: 8, border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
              onClick={() => { if (f.biz && f.pan && f.gstType) setDone(true); }}>
              Submit request <ArrowRight size={14} aria-hidden="true" />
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
  { val: "annual", label: "Annual ROC filing" },
  { val: "kyc", label: "Director KYC (DIR-3)" },
  { val: "itr6", label: "ITR-6 filing" },
  { val: "changes", label: "Company changes / amendments" },
  { val: "other", label: "Other" },
];

function MCAForm({ onBack, onHome }) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", email: "", date: "", slot: "", query: "" });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const color = "#7C3AED";

  if (done) return <Success color={color} message="Appointment request received. Our consultant will confirm your slot within 4 hours." onHome={onHome} />;

  return (
    <div style={{ maxWidth: 540, margin: "0 auto", padding: "48px 24px" }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: "#64748B", fontFamily: "Inter,sans-serif", fontSize: 13, marginBottom: 32, padding: 0 }}>
        <ArrowLeft size={14} aria-hidden="true" /> Back
      </button>

      <StepBar step={step} total={2} color={color} />

      {step === 0 && (
        <>
          <div style={{ marginBottom: 32 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "#FAF5FF", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
              <Landmark size={20} color={color} aria-hidden="true" />
            </div>
            <h2 className="bg" style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-1px", color: "#0F172A", marginBottom: 6 }}>MCA Filings</h2>
            <p className="int" style={{ fontSize: 14, color: "#64748B" }}>Step 1 of 2 — Your contact details</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 28 }}>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 6 }}>Full name</label>
              <input className="field" placeholder="Amit Patel" value={f.name} onChange={e => set("name", e.target.value)} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 6 }}>Phone number</label>
              <input className="field" placeholder="+91 98765 43210" value={f.phone} onChange={e => set("phone", e.target.value)} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 6 }}>Email address</label>
              <input className="field" type="email" placeholder="amit@example.com" value={f.email} onChange={e => set("email", e.target.value)} />
            </div>
          </div>
          <button style={{ width: "100%", justifyContent: "center", background: color, color: "#fff", fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 14, padding: "12px 22px", borderRadius: 8, border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
            onClick={() => { if (f.name && f.phone && f.email) setStep(1); }}>
            Next <ArrowRight size={14} aria-hidden="true" />
          </button>
        </>
      )}

      {step === 1 && (
        <>
          <div style={{ marginBottom: 32 }}>
            <h2 className="bg" style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-1px", color: "#0F172A", marginBottom: 6 }}>Book a consultation</h2>
            <p className="int" style={{ fontSize: 14, color: "#64748B" }}>Step 2 of 2 — Pick a date, time & query type</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20, marginBottom: 28 }}>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 6 }}>Preferred date</label>
              <input className="field" type="date" value={f.date} onChange={e => set("date", e.target.value)} min={new Date().toISOString().split("T")[0]} />
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 10 }}>Preferred time</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {TIME_SLOTS.map(s => (
                  <button key={s} className={`slot-btn ${f.slot === s ? "sel" : ""}`} onClick={() => set("slot", s)}
                    style={{ borderColor: f.slot === s ? color : "#E2E8F0", background: f.slot === s ? color : "#fff", color: f.slot === s ? "#fff" : "#64748B" }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 10 }}>What do you need help with?</label>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {QUERY_TYPES.map(qt => (
                  <div key={qt.val} className={`radio-card ${f.query === qt.val ? "sel" : ""}`} onClick={() => set("query", qt.val)}>
                    <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${f.query === qt.val ? color : "#CBD5E1"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      {f.query === qt.val && <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />}
                    </div>
                    <span className="int" style={{ fontSize: 14, fontWeight: 500, color: "#0F172A" }}>{qt.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="form-btns" style={{ display: "flex", gap: 10 }}>
            <button className="btn-ghost" onClick={() => setStep(0)} style={{ flex: 1, justifyContent: "center" }}>Back</button>
            <button style={{ flex: 1, justifyContent: "center", background: color, color: "#fff", fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 14, padding: "12px 22px", borderRadius: 8, border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
              onClick={() => { if (f.date && f.slot && f.query) setDone(true); }}>
              Confirm booking <ArrowRight size={14} aria-hidden="true" />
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
    Icon: Building2, color: "#0D9488", bg: "#F0FDFA",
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
    Icon: FileText, color: "#16A34A", bg: "#F0FDF4",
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
    Icon: Landmark, color: "#7C3AED", bg: "#FAF5FF",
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
      <div style={{ background: "#F8FAFC", borderBottom: "1px solid #E2E8F0", padding: "10px 24px" }}>
        <div style={{ maxWidth: 1160, margin: "0 auto", display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={onHome} className="int" style={{ fontSize: 13, color: "#64748B", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, padding: 0 }}>
            <ArrowLeft size={13} aria-hidden="true" /> Home
          </button>
          <span className="int" style={{ color: "#CBD5E1", fontSize: 13 }}>/</span>
          <span className="int" style={{ fontSize: 13, color: "#0F172A", fontWeight: 500 }}>{title}</span>
        </div>
      </div>

      {/* Hero */}
      <section style={{ padding: "64px 24px 56px", textAlign: "center", borderBottom: "1px solid #E2E8F0" }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <div style={{ width: 56, height: 56, borderRadius: 12, background: bg, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
            <Icon size={26} color={color} aria-hidden="true" />
          </div>
          <div className="int" style={{ display: "inline-block", background: bg, color, fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 100, marginBottom: 16, letterSpacing: "0.06em" }}>{badge}</div>
          <h1 className="bg" style={{ fontSize: "clamp(30px, 5vw, 52px)", fontWeight: 800, letterSpacing: "-2px", color: "#0F172A", lineHeight: 1.06, marginBottom: 16 }}>{title}</h1>
          <p className="int" style={{ fontSize: 16, color: "#64748B", lineHeight: 1.8, marginBottom: 32 }}>{sub}</p>
          <div className="hero-btns" style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button onClick={onForm} style={{ background: color, color: "#fff", fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 14, padding: "12px 22px", borderRadius: 8, border: "none", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}>
              Get started <ArrowRight size={14} aria-hidden="true" />
            </button>
            <button className="btn-ghost">Talk to a CA</button>
          </div>
        </div>
      </section>

      {/* What's included */}
      <section style={{ padding: "72px 24px", maxWidth: 900, margin: "0 auto" }}>
        <p className="int" style={{ fontSize: 12, fontWeight: 600, color: "#94A3B8", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10, textAlign: "center" }}>What's included</p>
        <h2 className="bg" style={{ fontSize: "clamp(24px, 3.5vw, 38px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#0F172A", textAlign: "center", marginBottom: 40 }}>Everything handled, nothing missed.</h2>
        <div className="inc-grid" style={{ background: "#F8FAFC", borderRadius: 16, padding: 32, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 32px" }}>
          {includes.map((item, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Check size={14} color={color} aria-hidden="true" style={{ flexShrink: 0 }} />
              <span className="int" style={{ fontSize: 14, color: "#334155" }}>{item}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      {/* Process */}
      <section style={{ padding: "72px 24px", background: "#F8FAFC" }}>
        <div style={{ maxWidth: 560, margin: "0 auto" }}>
          <p className="int" style={{ fontSize: 12, fontWeight: 600, color: "#94A3B8", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10, textAlign: "center" }}>Process</p>
          <h2 className="bg" style={{ fontSize: "clamp(24px, 3.5vw, 38px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#0F172A", textAlign: "center", marginBottom: 40 }}>How it works.</h2>
          {process.map((s, i) => (
            <div key={i} style={{ display: "flex", gap: 20 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#0F172A", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <span className="int" style={{ fontSize: 12, fontWeight: 600 }}>{s.n}</span>
                </div>
                {i < process.length - 1 && <div style={{ width: 1, height: 44, background: "#E2E8F0", margin: "6px 0" }} />}
              </div>
              <div style={{ paddingTop: 6 }}>
                <h3 className="bg" style={{ fontSize: 16, fontWeight: 700, color: "#0F172A", marginBottom: 4, letterSpacing: "-0.3px" }}>{s.t}</h3>
                <p className="int" style={{ fontSize: 14, color: "#64748B", lineHeight: 1.75, marginBottom: i < process.length - 1 ? 14 : 0 }}>{s.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      {/* Pricing */}
      <section style={{ padding: "72px 24px", maxWidth: 1000, margin: "0 auto" }}>
        <p className="int" style={{ fontSize: 12, fontWeight: 600, color: "#94A3B8", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10, textAlign: "center" }}>Pricing</p>
        <h2 className="bg" style={{ fontSize: "clamp(24px, 3.5vw, 38px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#0F172A", textAlign: "center", marginBottom: 8 }}>Simple, transparent pricing.</h2>
        <p className="int" style={{ fontSize: 15, color: "#64748B", textAlign: "center", marginBottom: 40 }}>Government fees included. No hidden charges.</p>
        <div className="price-grid" style={{ display: "grid", gridTemplateColumns: `repeat(${pricing.length}, 1fr)`, gap: 16 }}>
          {pricing.map((p, i) => (
            <div key={i} className={`price-card ${p.feat ? "feat" : ""}`}>
              {p.feat && <div className="int" style={{ fontSize: 11, fontWeight: 600, color: "#94A3B8", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16 }}>Most popular</div>}
              <div className="bg" style={{ fontSize: 17, fontWeight: 700, color: p.feat ? "#fff" : "#0F172A", marginBottom: 4 }}>{p.name}</div>
              <div className="bg" style={{ fontSize: 34, fontWeight: 800, color: p.feat ? "#fff" : "#0F172A", letterSpacing: "-1.5px", marginBottom: 4 }}>{p.price}</div>
              <div className="int" style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: p.feat ? "#94A3B8" : "#64748B", marginBottom: 24 }}>
                <Clock size={13} aria-hidden="true" /> {p.time}
              </div>
              <ul style={{ listStyle: "none", marginBottom: 24 }}>
                {p.items.map((item, j) => (
                  <li key={j} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <Check size={13} color={p.feat ? "#94A3B8" : color} aria-hidden="true" style={{ flexShrink: 0 }} />
                    <span className="int" style={{ fontSize: 13, color: p.feat ? "#CBD5E1" : "#334155" }}>{item}</span>
                  </li>
                ))}
              </ul>
              <button onClick={onForm} style={{ background: p.feat ? "#fff" : "#0F172A", color: p.feat ? "#0F172A" : "#fff", fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 14, padding: "11px 0", borderRadius: 8, border: "none", cursor: "pointer", width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                Get started <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      {/* FAQ */}
      <section style={{ padding: "72px 24px", maxWidth: 640, margin: "0 auto" }}>
        <p className="int" style={{ fontSize: 12, fontWeight: 600, color: "#94A3B8", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10, textAlign: "center" }}>FAQ</p>
        <h2 className="bg" style={{ fontSize: "clamp(24px, 3.5vw, 38px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#0F172A", textAlign: "center", marginBottom: 40 }}>Common questions.</h2>
        {faqs.map((f, i) => (
          <div key={i} className="faq-item" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
              <span className="bg" style={{ fontSize: 15, fontWeight: 700, color: "#0F172A", letterSpacing: "-0.3px" }}>{f.q}</span>
              {openFaq === i ? <ChevronUp size={18} color="#64748B" aria-hidden="true" style={{ flexShrink: 0 }} /> : <ChevronDown size={18} color="#64748B" aria-hidden="true" style={{ flexShrink: 0 }} />}
            </div>
            {openFaq === i && <p className="int" style={{ fontSize: 14, color: "#64748B", lineHeight: 1.8, marginTop: 12 }}>{f.a}</p>}
          </div>
        ))}
      </section>

      {/* CTA */}
      <section style={{ padding: "0 24px 80px" }}>
        <div style={{ maxWidth: 560, margin: "0 auto", background: "#0F172A", borderRadius: 20, padding: "52px 40px", textAlign: "center" }}>
          <h2 className="bg" style={{ fontSize: "clamp(22px, 3.5vw, 36px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#fff", marginBottom: 10 }}>Ready to get started?</h2>
          <p className="int" style={{ color: "#94A3B8", fontSize: 15, marginBottom: 28 }}>Free consultation. No commitment.</p>
          <button onClick={onForm} style={{ background: "#fff", color: "#0F172A", fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 14, padding: "12px 28px", borderRadius: 8, border: "none", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}>
            Get started now <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}

// ── HOME ──────────────────────────────────────────────────────────────────────
const HOME_CARDS = [
  { key: "bizreg", Icon: Building2, color: "#0D9488", bg: "#F0FDFA", title: "Business Registration", desc: "Pvt Ltd, LLP, OPC — DIN, DSC, name approval, and full incorporation end-to-end." },
  { key: "gst",    Icon: FileText,  color: "#16A34A", bg: "#F0FDF4", title: "GST Compliance",       desc: "GST registration, GSTR-1, GSTR-3B, GSTR-2B reconciliation, notice handling." },
  { key: "mca",    Icon: Landmark,  color: "#7C3AED", bg: "#FAF5FF", title: "MCA Filings",          desc: "ITR-6, DIN KYC, ROC annual filings, director changes, company amendments." },
];

function Home({ onService }) {
  const [caModal, setCaModal] = useState(false);
  const [caForm, setCaForm] = useState({ name: "", phone: "", email: "" });
  const [caDone, setCaDone] = useState(false);
  const setCA = (k, v) => setCaForm(p => ({ ...p, [k]: v }));

  const scrollToServices = () => {
    const el = document.getElementById("services-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {/* ── TALK TO CA MODAL ── */}
      {caModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(15,23,42,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}
          onClick={() => { setCaModal(false); setCaDone(false); setCaForm({ name:"", phone:"", email:"" }); }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: "40px 36px", maxWidth: 440, width: "100%", boxShadow: "0 24px 60px rgba(0,0,0,0.15)" }}
            onClick={e => e.stopPropagation()}>
            {!caDone ? (
              <>
                <h2 className="bg" style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-1px", color: "#0F172A", marginBottom: 6 }}>Talk to a CA</h2>
                <p className="int" style={{ fontSize: 14, color: "#64748B", marginBottom: 28 }}>Leave your details — we'll call you within 4 hours.</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 24 }}>
                  <div>
                    <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 6 }}>Full name</label>
                    <input className="field" placeholder="Your name" value={caForm.name} onChange={e => setCA("name", e.target.value)} />
                  </div>
                  <div>
                    <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 6 }}>Phone number</label>
                    <input className="field" placeholder="+91 98765 43210" value={caForm.phone} onChange={e => setCA("phone", e.target.value)} />
                  </div>
                  <div>
                    <label className="int" style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 6 }}>Email address</label>
                    <input className="field" type="email" placeholder="you@example.com" value={caForm.email} onChange={e => setCA("email", e.target.value)} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button className="btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setCaModal(false)}>Cancel</button>
                  <button className="btn-dark" style={{ flex: 1, justifyContent: "center" }}
                    onClick={() => { if (caForm.name && caForm.phone && caForm.email) setCaDone(true); }}>
                    Request call <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </>
            ) : (
              <div style={{ textAlign: "center", padding: "16px 0" }}>
                <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#F0FDF4", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                  <CheckCircle size={28} color="#16A34A" aria-hidden="true" />
                </div>
                <h3 className="bg" style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.8px", color: "#0F172A", marginBottom: 8 }}>We'll call you soon!</h3>
                <p className="int" style={{ fontSize: 14, color: "#64748B", lineHeight: 1.75, marginBottom: 28 }}>Our CA team will reach out to {caForm.name} within 4 hours.</p>
                <button className="btn-dark" style={{ width: "100%", justifyContent: "center" }}
                  onClick={() => { setCaModal(false); setCaDone(false); setCaForm({ name:"", phone:"", email:"" }); }}>
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── HERO ── */}
      <section style={{ padding: "88px 24px 72px", textAlign: "center" }}>
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <h1 className="bg" style={{ fontSize: "clamp(36px, 6vw, 66px)", fontWeight: 800, letterSpacing: "-2.5px", lineHeight: 1.04, color: "#0F172A", marginBottom: 20 }}>
            Business compliance,<br />handled end to end.
          </h1>
          <p className="int" style={{ fontSize: 17, color: "#64748B", lineHeight: 1.8, maxWidth: 460, margin: "0 auto 36px" }}>
            Company registration, GST filing, and MCA compliance — done by real CAs, accelerated by AI.
          </p>
          <div className="hero-btns" style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button className="btn-dark" onClick={scrollToServices}>Get started free <ArrowRight size={14} aria-hidden="true" /></button>
            <button className="btn-ghost" onClick={() => setCaModal(true)}>Talk to a CA</button>
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* ── SERVICES ── */}
      <section id="services-section" style={{ padding: "80px 24px", maxWidth: 1160, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 52 }}>
          <p className="int" style={{ fontSize: 12, fontWeight: 600, color: "#94A3B8", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>What we do</p>
          <h2 className="bg" style={{ fontSize: "clamp(26px, 4vw, 44px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#0F172A" }}>Three services. Done properly.</h2>
        </div>
        <div className="svc-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {HOME_CARDS.map(({ key, Icon, color, bg, title, desc }) => (
            <div key={key} className="svc-card-home" onClick={() => onService(key)}>
              <div style={{ width: 48, height: 48, borderRadius: 10, background: bg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
                <Icon size={22} color={color} aria-hidden="true" />
              </div>
              <h3 className="bg" style={{ fontSize: 19, fontWeight: 700, color: "#0F172A", marginBottom: 10, letterSpacing: "-0.3px" }}>{title}</h3>
              <p className="int" style={{ fontSize: 14, color: "#64748B", lineHeight: 1.75, marginBottom: 24 }}>{desc}</p>
              <span className="learn-btn" style={{ color }}>Learn more <ArrowRight size={14} aria-hidden="true" /></span>
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding: "80px 24px", background: "#F8FAFC" }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 52 }}>
            <p className="int" style={{ fontSize: 12, fontWeight: 600, color: "#94A3B8", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>How it works</p>
            <h2 className="bg" style={{ fontSize: "clamp(26px, 4vw, 44px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#0F172A" }}>Simple. Fast. Done.</h2>
          </div>
          {[
            { n:"01", t:"Fill the form", d:"Click on any service and fill out your details. Takes less than 5 minutes. No paperwork, no office visit." },
            { n:"02", t:"Tell us what you need", d:"Select the service you're looking for — company registration, GST, or MCA filing. Our CA team reviews your request immediately." },
            { n:"03", t:"We contact you within 24 hours", d:"A licensed CA will reach out to confirm details, answer your questions, and take it forward from there. You sit back." },
          ].map((s, i, arr) => (
            <div key={i} style={{ display: "flex", gap: 20 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#0F172A", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <span className="int" style={{ fontSize: 13, fontWeight: 600 }}>{s.n}</span>
                </div>
                {i < arr.length - 1 && <div style={{ width: 1, height: 52, background: "#E2E8F0", margin: "8px 0" }} />}
              </div>
              <div style={{ paddingTop: 8, paddingBottom: i < arr.length - 1 ? 0 : 0 }}>
                <h3 className="bg" style={{ fontSize: 18, fontWeight: 700, color: "#0F172A", marginBottom: 6, letterSpacing: "-0.3px" }}>{s.t}</h3>
                <p className="int" style={{ fontSize: 14, color: "#64748B", lineHeight: 1.8, marginBottom: i < arr.length - 1 ? 16 : 0 }}>{s.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      <section style={{ background: "#0F172A", padding: "56px 24px" }}>
        <div className="stat-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24, maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
          {[["5,000+","companies registered"],["₹300Cr+","funds raised"],["4.9★","Google rating"],["48 hrs","avg turnaround"]].map(([v,l]) => (
            <div key={l}>
              <div className="bg" style={{ fontSize: 30, fontWeight: 800, color: "#fff", letterSpacing: "-1px" }}>{v}</div>
              <div className="int" style={{ fontSize: 13, color: "#94A3B8", marginTop: 4 }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: "80px 24px", maxWidth: 1160, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <p className="int" style={{ fontSize: 12, fontWeight: 600, color: "#94A3B8", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Reviews</p>
          <h2 className="bg" style={{ fontSize: "clamp(26px, 4vw, 44px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#0F172A" }}>Founders trust us first.</h2>
        </div>
        <div className="rev-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
          {[
            { name:"Rahul Mehta", co:"TechVenture Pvt Ltd", text:"Incorporated in 8 days. DSC, DIN, name approval — all handled. We just signed." },
            { name:"Priya Sharma", co:"GreenLeaf Foods", text:"GST done in 4 days. They drafted our notice reply too. Best compliance service in India." },
            { name:"Amit Patel", co:"BuildRight Construction", text:"Annual MCA filings every year without follow-ups. Zero late fees in 3 years." },
          ].map((r, i) => (
            <div key={i} style={{ background: "#F8FAFC", borderRadius: 12, padding: 28 }}>
              <div style={{ display: "flex", gap: 2, marginBottom: 14 }}>
                {[...Array(5)].map((_,j) => <Star key={j} size={14} color="#F59E0B" fill="#F59E0B" aria-hidden="true" />)}
              </div>
              <p className="int" style={{ fontSize: 14, color: "#334155", lineHeight: 1.8, marginBottom: 20 }}>"{r.text}"</p>
              <div className="bg" style={{ fontSize: 14, fontWeight: 700, color: "#0F172A" }}>{r.name}</div>
              <div className="int" style={{ fontSize: 12, color: "#94A3B8", marginTop: 2 }}>{r.co}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: "0 24px 80px" }}>
        <div style={{ maxWidth: 640, margin: "0 auto", background: "#0F172A", borderRadius: 20, padding: "60px 40px", textAlign: "center" }}>
          <h2 className="bg" style={{ fontSize: "clamp(24px, 4vw, 40px)", fontWeight: 800, letterSpacing: "-1.5px", color: "#fff", marginBottom: 12 }}>Ready to get started?</h2>
          <p className="int" style={{ color: "#94A3B8", fontSize: 15, marginBottom: 28 }}>Free consultation. No commitment.</p>
          <div className="cta-btns" style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button style={{ background: "#fff", color: "#0F172A", fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 14, padding: "12px 22px", borderRadius: 8, border: "none", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}>
              Get started <ArrowRight size={14} aria-hidden="true" />
            </button>
            <button style={{ background: "transparent", color: "#94A3B8", fontFamily: "Inter,sans-serif", fontWeight: 500, fontSize: 14, padding: "12px 22px", borderRadius: 8, border: "1px solid #334155", cursor: "pointer" }}>
              Talk to a CA
            </button>
          </div>
        </div>
      </section>

      <div className="divider" />
      <footer style={{ maxWidth: 1160, margin: "0 auto", padding: "28px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
        <span className="bg" style={{ fontWeight: 800, fontSize: 17 }}>[Brand]</span>
        <div style={{ display: "flex", gap: 24 }}>
          {["Privacy","Terms","Refund policy","Contact"].map(l => <span key={l} className="int" style={{ color: "#94A3B8", fontSize: 13, cursor: "pointer" }}>{l}</span>)}
        </div>
        <span className="int" style={{ color: "#94A3B8", fontSize: 13 }}>© 2026 [Brand].</span>
      </footer>
    </>
  );
}

// ── ROUTER ────────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState({ page: null, form: false });

  const goHome  = () => setView({ page: null, form: false });
  const goSvc   = (p) => setView({ page: p, form: true }); // Learn More → form directly
  const goForm  = ()  => setView(v => ({ ...v, form: true }));
  const backSvc = ()  => goHome(); // back on form → home

  const FormMap = { bizreg: BizRegForm, gst: GSTForm, mca: MCAForm };
  const FormComp = view.page ? FormMap[view.page] : null;

  return (
    <>
      <style>{STYLES}</style>
      <Nav onHome={goHome} />
      {!view.page && <Home onService={goSvc} />}
      {view.page && !view.form && <ServicePage svcKey={view.page} onForm={goForm} onHome={goHome} />}
      {view.page && view.form && FormComp && <FormComp onBack={backSvc} onHome={goHome} />}
    </>
  );
}
