import { useEffect, useState, useRef, useCallback } from "react";
import { Link, Route, Routes, useNavigate, useParams } from "react-router-dom";
import jsQR from "jsqr";
import {
  ArrowLeft, ArrowRight, CheckCircle2, CircleAlert, FileUp,
  LockKeyhole, Search, ShieldAlert, XCircle, Award, BarChart3,
  CalendarDays, Sparkles, Shield, Zap, Users, FileCheck,
  ChevronRight, Globe, Clock, TrendingUp, Layout, Play,
  Download, Activity, RefreshCw, Trash2, Filter, FileSpreadsheet,
  Check, ExternalLink, ShieldCheck, Copy, Info, ScanLine, Camera, CameraOff,
  Eye, Printer, X
} from "lucide-react";
import {
  generateUniversalCertificateHtml,
  downloadCertificateHtmlFile,
  printCertificate,
  generateQrDataUrl,
  formatCertificateDate,
  formatProgramDateRange,
} from "./universalCertificate.js";

const API = import.meta.env.VITE_CENTRAL_API_URL || "/api/v1";
const tokenFromPath = () => useParams().verificationToken;

/* Shell */
function Shell({ children }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);
  return (
    <div className="app-shell">
      <header className={`topbar${scrolled ? " scrolled" : ""}`}>
        <Link to="/" className="brand">
          <img src="/icon.png" alt="CMS" />
          <span>
            <strong>Certificate Management System</strong>
            <small>Central Verification Portal</small>
          </span>
        </Link>
        <nav>
          <Link to="/verify" className="nav-link">Verify Certificate</Link>
          <Link to="/about" className="nav-link">About & Policy</Link>
          <Link to="/verify" className="nav-cta">Check Now <ArrowRight size={14} /></Link>
        </nav>
      </header>
      {children}
      <footer>
        <div className="footer-inner">
          <div className="footer-brand">
            <img src="/icon.png" alt="CMS" />
            <div>
              <strong>Certificate Management System</strong>
              <span>Centralized verification platform by VS Freedom Solutions</span>
            </div>
          </div>
          <div className="footer-links">
            <Link to="/verify">Verify Certificate</Link>
            <Link to="/about">About &amp; Policy</Link>
            <a href="mailto:vsfreedomsolutions@gmail.com">Support</a>
          </div>
          <div className="footer-copy">
            <span>&#169; 2025 Certificate Management System · VS Freedom Solutions</span>
            <span>All rights reserved · <a href="mailto:vsfreedomsolutions@gmail.com" className="footer-email">vsfreedomsolutions@gmail.com</a></span>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* Counter animation hook */
function useCountUp(target, duration, start) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime = null;
    const step = (ts) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [start, target, duration]);
  return count;
}

/* Stat Counter */
function StatCounter({ value, label, suffix = "", prefix = "" }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);
  const count = useCountUp(value, 1800, visible);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div className="stat-item" ref={ref}>
      <div className="stat-number">{prefix}{count.toLocaleString()}{suffix}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

/* Screenshot Showcase */
function ScreenshotShowcase() {
  const [active, setActive] = useState(0);
  const tabs = [
    { id: "dashboard", label: "Live Dashboard", icon: <BarChart3 size={15} />, img: "/ss-dashboard.jpg", title: "Real-time Analytics Dashboard", desc: "Monitor every certificate issued, verified, and revoked — all in one powerful command center with live charts and trends.", badge: "📊 Analytics" },
    { id: "certificates", label: "Certificates", icon: <Award size={15} />, img: "/ss-certificates.jpg", title: "Certificate Management at Scale", desc: "Browse, filter, and manage thousands of certificates instantly. One-click issue, revoke, and export with full audit history.", badge: "🏆 Certificates" },
    { id: "events", label: "Events", icon: <CalendarDays size={15} />, img: "/ss-events.jpg", title: "Organize Events & Programs", desc: "Create events, attach programs, assign coordinators, and track participants — your entire event lifecycle in one place.", badge: "📅 Events" },
    { id: "templates", label: "Templates", icon: <Layout size={15} />, img: "/ss-templates.jpg", title: "Professional Certificate Templates", desc: "Choose from beautiful, ready-to-use templates or build your own. Every certificate looks professional from day one.", badge: "🎨 Templates" },
  ];
  useEffect(() => {
    const t = setInterval(() => setActive(a => (a + 1) % tabs.length), 5000);
    return () => clearInterval(t);
  }, [tabs.length]);
  return (
    <section className="showcase-section">
      <div className="showcase-inner">
        <div className="section-badge"><Sparkles size={13} /> INSIDE THE PLATFORM</div>
        <h2 className="showcase-title">Everything you need.<br /><em>In one place.</em></h2>
        <p className="showcase-sub">From first event to final scan — every step of certificate management covered beautifully.</p>
        <div className="showcase-tabs">
          {tabs.map((t, i) => (
            <button key={t.id} className={`showcase-tab${active === i ? " active" : ""}`} onClick={() => setActive(i)}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>
        <div className="showcase-content">
          <div className="showcase-info">
            <div className="showcase-badge">{tabs[active].badge}</div>
            <h3>{tabs[active].title}</h3>
            <p>{tabs[active].desc}</p>
            <Link to="/verify" className="showcase-cta">Verify a Certificate <ArrowRight size={15} /></Link>
          </div>
          <div className="showcase-preview">
            <div className="browser-chrome">
              <div className="chrome-bar">
                <span className="dot red" /><span className="dot yellow" /><span className="dot green" />
                <div className="chrome-url"><Globe size={11} /><span>cms.example.com/{tabs[active].id}</span></div>
              </div>
              {tabs.map((t, i) => (
                <img key={t.id} src={t.img} alt={t.label} className={`chrome-img${active === i ? " visible" : ""}`} />
              ))}
            </div>
            <div className="preview-dots">
              {tabs.map((_, i) => (
                <button key={i} className={`dot-btn${active === i ? " active" : ""}`} onClick={() => setActive(i)} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Feature Card */
function FeatureCard({ icon, title, text, color, delay }) {
  return (
    <article className={`feature-card ${color}`} style={{ animationDelay: delay }}>
      <div className="fc-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}


/* HomePage */
function HomePage() {
  return (
    <main className="home-page">
      {/* Hero */}
      <section className="hero-section">
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="hero-eyebrow"><Sparkles size={13} /><span>TRUSTED CERTIFICATE MANAGEMENT</span></div>
            <h1>Issue. Manage.<br /><span className="gradient-text">Verify.</span></h1>
            <p className="hero-desc">The complete platform for designing events, issuing certificates, and giving every recipient a verification experience they can trust — backed by tamper-proof tokens.</p>
            <div className="hero-actions">
              <Link to="/verify" className="btn-primary">Verify a Certificate <ArrowRight size={16} /></Link>
              <a href="#showcase" className="btn-ghost"><Play size={14} fill="currentColor" />See the platform</a>
            </div>
            <div className="trust-badges">
              <span><CheckCircle2 size={14} />Token-based verification</span>
              <span><Shield size={14} />Privacy-first results</span>
              <span><Zap size={14} />Instant checks</span>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-window">
              <div className="hw-bar">
                <span className="dot red" /><span className="dot yellow" /><span className="dot green" />
                <b>Certificate Management System — Dashboard</b>
              </div>
              <img src="/ss-dashboard.jpg" alt="CMS Dashboard" className="hw-img" />
            </div>
            <div className="hero-float-card card-verified">
              <CheckCircle2 size={18} className="fv-icon" />
              <div><strong>Certificate Verified</strong><span>Alice Johnson · CERT-2024-4567</span></div>
            </div>
            <div className="hero-float-card card-issued">
              <TrendingUp size={18} className="fi-icon" />
              <div><strong>+194 this month</strong><span>Certificates issued</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="stats-bar">
        <div className="stats-inner">
          <StatCounter value={1248} label="Certificates Issued" />
          <div className="stats-div" />
          <StatCounter value={876} label="Verified This Month" />
          <div className="stats-div" />
          <StatCounter value={34} label="Active Events" />
          <div className="stats-div" />
          <StatCounter value={99} label="Uptime %" suffix="%" />
        </div>
      </section>

      {/* Screenshot Showcase */}
      <div id="showcase"><ScreenshotShowcase /></div>

      {/* Features Grid */}
      <section className="features-section">
        <div className="features-inner">
          <div className="section-badge"><Zap size={13} /> POWERFUL FEATURES</div>
          <h2>Built for the whole certificate journey</h2>
          <p className="section-sub">From the first event to the final scan, every piece of the workflow is covered.</p>
          <div className="features-grid">
            <FeatureCard icon={<CalendarDays size={24} />} title="Event & Program Management" text="Keep schedules, venues, coordinators, and participant requirements perfectly organized in one place." color="blue" delay="0ms" />
            <FeatureCard icon={<Award size={24} />} title="One-Click Certificate Issuance" text="Create consistent, professional certificates with reusable templates and automatically generated QR-ready tokens." color="purple" delay="80ms" />
            <FeatureCard icon={<BarChart3 size={24} />} title="Live Analytics Dashboard" text="See issuance activity, verification outcomes, and status changes in real time — no more spreadsheet drift." color="green" delay="160ms" />
            <FeatureCard icon={<Shield size={24} />} title="Tamper-Proof Tokens" text="Every certificate gets a unique verification token. Recipients can prove authenticity anywhere, instantly." color="teal" delay="240ms" />
            <FeatureCard icon={<Users size={24} />} title="Participant Tracking" text="Manage recipient profiles, track access history, and export participant lists across events and programs." color="orange" delay="320ms" />
            <FeatureCard icon={<FileCheck size={24} />} title="Public Verification Portal" text="Employers, institutions, and anyone can verify any certificate in seconds — without needing an account." color="slate" delay="400ms" />
          </div>
        </div>
      </section>

      {/* Screenshot strip */}
      <section className="screenshot-strip">
        <div className="strip-inner">
          <div className="section-badge"><Layout size={13} /> PLATFORM VIEWS</div>
          <h2>A closer look at the CMS</h2>
          <p className="section-sub">Every screen is designed to be fast, clear, and beautiful.</p>
          <div className="strip-grid">
            <div className="strip-card">
              <div className="strip-tag">📊 Dashboard</div>
              <img src="/ss-dashboard.jpg" alt="Dashboard overview" />
              <div className="strip-info"><strong>Analytics Overview</strong><span>Track metrics, charts &amp; recent activity</span></div>
            </div>
            <div className="strip-card">
              <div className="strip-tag">📅 Events</div>
              <img src="/ss-events.jpg" alt="Events page" />
              <div className="strip-info"><strong>Event Management</strong><span>Create events and manage programs</span></div>
            </div>
            <div className="strip-card">
              <div className="strip-tag">🏆 Certificates</div>
              <img src="/ss-certificates.jpg" alt="Certificates page" />
              <div className="strip-info"><strong>Certificate Registry</strong><span>Issue, revoke, and audit certificates</span></div>
            </div>
            <div className="strip-card">
              <div className="strip-tag">🎨 Templates</div>
              <img src="/ss-templates.jpg" alt="Templates page" />
              <div className="strip-info"><strong>Design Templates</strong><span>Professional, reusable designs</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="how-section">
        <div className="how-inner">
          <div className="section-badge"><Clock size={13} /> HOW IT WORKS</div>
          <h2>Verification in 3 simple steps</h2>
          <p className="section-sub">Anyone can verify any certificate in seconds — no account needed.</p>
          <div className="steps">
            <div className="step"><div className="step-num">1</div><h3>Find the token</h3><p>Every certificate has a unique verification token printed or embedded as a QR code.</p></div>
            <div className="step-arrow"><ChevronRight size={24} /></div>
            <div className="step"><div className="step-num">2</div><h3>Enter or scan</h3><p>Type the token into the verification portal or scan the QR code with any smartphone.</p></div>
            <div className="step-arrow"><ChevronRight size={24} /></div>
            <div className="step"><div className="step-num">3</div><h3>See the result</h3><p>Instantly see if the certificate is valid, revoked, or not found — with full details.</p></div>
          </div>
          <div className="how-cta"><Link to="/verify" className="btn-primary">Try verification now <ArrowRight size={16} /></Link></div>
        </div>
      </section>

      {/* CTA Band */}
      <section className="cta-section">
        <div className="cta-inner">
          <div className="cta-glow" />
          <div className="section-badge light"><Sparkles size={13} /> GET STARTED TODAY</div>
          <h2>Make every award easy to trust.</h2>
          <p>Verify any certificate instantly — free, public, and always available.</p>
          <div className="cta-actions"><Link to="/verify" className="btn-primary large">Verify a Certificate <ArrowRight size={18} /></Link></div>
          <div className="cta-trust">
            <span><CheckCircle2 size={14} />No account required</span>
            <span><Shield size={14} />Privacy-first design</span>
            <span><Zap size={14} />Results in seconds</span>
          </div>
        </div>
      </section>
    </main>
  );
}

/* ── Activity Log & Storage Utilities ───────────────── */
let memoryIp = null;
async function detectClientIp() {
  if (memoryIp) return memoryIp;
  try {
    const res = await fetch("https://api.ipify.org?format=json");
    if (res.ok) {
      const data = await res.json();
      if (data?.ip) {
        memoryIp = data.ip;
        return data.ip;
      }
    }
  } catch {}
  try {
    const res2 = await fetch("https://ipapi.co/json/");
    if (res2.ok) {
      const data2 = await res2.json();
      if (data2?.ip) {
        memoryIp = data2.ip;
        return data2.ip;
      }
    }
  } catch {}
  return "127.0.0.1";
}

const ACTIVITY_STORAGE_KEY = "cms_verfy_activity_log";

const DEFAULT_ACTIVITIES = [
  {
    id: "act-1",
    activity: "Verification",
    who: "Alice Johnson",
    token: "a8f72c91e4f",
    at: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    ip: "103.212.144.18",
    status: "Valid",
    certificateNumber: "CERT-2024-4567",
    eventName: "National Tech Symposium 2024"
  },
  {
    id: "act-2",
    activity: "Download Certificate",
    who: "Alice Johnson",
    token: "a8f72c91e4f",
    at: new Date(Date.now() - 1000 * 60 * 11).toISOString(),
    ip: "103.212.144.18",
    status: "Downloaded",
    certificateNumber: "CERT-2024-4567",
    eventName: "National Tech Symposium 2024"
  },
  {
    id: "act-3",
    activity: "Verification",
    who: "David Kumar",
    token: "b9e41d83c2a",
    at: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
    ip: "49.37.152.84",
    status: "Valid",
    certificateNumber: "CERT-2024-1182",
    eventName: "AI & Cloud Summit 2024"
  },
  {
    id: "act-4",
    activity: "Download Certificate",
    who: "David Kumar",
    token: "b9e41d83c2a",
    at: new Date(Date.now() - 1000 * 60 * 39).toISOString(),
    ip: "49.37.152.84",
    status: "Downloaded",
    certificateNumber: "CERT-2024-1182",
    eventName: "AI & Cloud Summit 2024"
  },
  {
    id: "act-5",
    activity: "Verification",
    who: "Token: x99201a-invalid",
    token: "x99201a-invalid",
    at: new Date(Date.now() - 1000 * 60 * 135).toISOString(),
    ip: "157.48.21.90",
    status: "Invalid",
    certificateNumber: "-",
    eventName: "-"
  }
];

function getActivityLogs() {
  try {
    const raw = localStorage.getItem(ACTIVITY_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(DEFAULT_ACTIVITIES));
      return DEFAULT_ACTIVITIES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_ACTIVITIES;
  } catch {
    return DEFAULT_ACTIVITIES;
  }
}

function appendActivityLog(entry) {
  try {
    const current = getActivityLogs();
    const updated = [entry, ...current.filter(i => i.id !== entry.id)].slice(0, 150);
    localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent("cms_activity_logged", { detail: entry }));
    return updated;
  } catch (err) {
    console.error("Failed to append activity", err);
    return [];
  }
}

function clearActivityLogs() {
  localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify([]));
  window.dispatchEvent(new CustomEvent("cms_activity_logged", { detail: null }));
}

function resetActivityLogs() {
  localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(DEFAULT_ACTIVITIES));
  window.dispatchEvent(new CustomEvent("cms_activity_logged", { detail: null }));
}

function formatAt(isoStr) {
  if (!isoStr) return "-";
  try {
    const d = new Date(isoStr);
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  } catch {
    return isoStr;
  }
}

function formatRelative(isoStr) {
  if (!isoStr) return "";
  try {
    const diff = Math.floor((Date.now() - new Date(isoStr).getTime()) / 1000);
    if (diff < 30) return "Just now";
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  } catch {
    return "";
  }
}

function exportLogsCsv(logs) {
  const headers = ["Activity", "Who", "Token", "At", "IP", "Status", "CertificateNumber", "Event"];
  const rows = logs.map(l => [
    `"${(l.activity || "").replace(/"/g, '""')}"`,
    `"${(l.who || "").replace(/"/g, '""')}"`,
    `"${(l.token || "").replace(/"/g, '""')}"`,
    `"${(l.at || "").replace(/"/g, '""')}"`,
    `"${(l.ip || "").replace(/"/g, '""')}"`,
    `"${(l.status || "").replace(/"/g, '""')}"`,
    `"${(l.certificateNumber || "").replace(/"/g, '""')}"`,
    `"${(l.eventName || "").replace(/"/g, '""')}"`
  ]);
  const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `cms_activity_log_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function exportLogsJson(logs) {
  const blob = new Blob([JSON.stringify(logs, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `cms_activity_log_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* Certificate HTML & PDF Generator */
function downloadCertificateFile(cert, program, event) {
  return downloadCertificateHtmlFile({ cert, program, event });
}

/* Certificate Interactive Preview Modal */
function CertificatePreviewModal({ isOpen, onClose, result, onDownload, onPrint }) {
  if (!isOpen || !result || !result.certificate) return null;
  const cert = result.certificate;
  const program = result.program;
  const event = result.event;
  const [qrUrl, setQrUrl] = useState("");

  const token = cert.verificationToken || cert.certificateNumber || "TOKEN";
  const verifyUrl = `${window.location.origin}/verify/${encodeURIComponent(token)}`;

  useEffect(() => {
    generateQrDataUrl(verifyUrl).then(setQrUrl);
  }, [verifyUrl]);

  const html = generateUniversalCertificateHtml({
    cert,
    program,
    event,
    origin: window.location.origin,
    qrDataUrl: qrUrl,
  });

  return (
    <div className="cert-modal-backdrop" onClick={onClose}>
      <div className="cert-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="cert-modal-header">
          <div className="cert-modal-title">
            <Award size={18} />
            <span>Universal Certificate Preview</span>
          </div>
          <div className="cert-modal-actions">
            <button
              className="btn-action-modal print"
              onClick={() => onPrint && onPrint(result)}
              title="Print certificate or save as PDF"
            >
              <Printer size={15} /> Print / Save as PDF
            </button>
            <button
              className="btn-action-modal download"
              onClick={() => onDownload && onDownload(result)}
              title="Download standalone universal .html certificate"
            >
              <Download size={15} /> Download certificate
            </button>
            <a
              className="btn-action-modal external"
              href={`/verify/${encodeURIComponent(token)}/certificate`}
              target="_blank"
              rel="noreferrer"
              title="Open full page certificate"
            >
              <ExternalLink size={15} /> Full Page View
            </a>
            <button className="cert-modal-close" onClick={onClose} title="Close preview">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="cert-modal-body">
          <iframe
            title="Certificate Preview"
            className="cert-preview-iframe"
            srcDoc={html}
          />
        </div>
      </div>
    </div>
  );
}

/* Standalone Full-Page Certificate View */
function StandaloneCertificateView() {
  const { verificationToken } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qrUrl, setQrUrl] = useState("");

  useEffect(() => {
    if (!verificationToken) return;
    fetch(`${API}/public/verify/${encodeURIComponent(verificationToken)}`)
      .then((res) => {
        if (!res.ok) throw new Error("Certificate not found or invalid.");
        return res.json();
      })
      .then(async (json) => {
        setData(json);
        const token = json.certificate?.verificationToken || verificationToken;
        const vUrl = `${window.location.origin}/verify/${encodeURIComponent(token)}`;
        const qr = await generateQrDataUrl(vUrl);
        setQrUrl(qr);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [verificationToken]);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#0B0F19", color: "#F8FAFC", fontFamily: "sans-serif" }}>
        <p>Loading universal certificate...</p>
      </div>
    );
  }

  if (error || !data || !data.certificate) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#0B0F19", color: "#F8FAFC", fontFamily: "sans-serif", padding: 20 }}>
        <div style={{ background: "#1E293B", padding: 36, borderRadius: 12, textAlign: "center", maxWidth: 440, border: "1px solid #334155" }}>
          <h2 style={{ color: "#F87171", marginBottom: 12 }}>Certificate Not Found</h2>
          <p style={{ color: "#94A3B8", marginBottom: 20 }}>{error || "Could not retrieve authentic certificate record."}</p>
          <Link to="/verify" style={{ color: "#38BDF8", textDecoration: "none", fontWeight: 600 }}>← Return to Verification Portal</Link>
        </div>
      </div>
    );
  }

  const html = generateUniversalCertificateHtml({
    cert: data.certificate,
    program: data.program,
    event: data.event,
    origin: window.location.origin,
    qrDataUrl: qrUrl,
  });

  return (
    <iframe
      title="Universal Certificate"
      srcDoc={html}
      style={{ width: "100vw", height: "100vh", border: 0, display: "block" }}
    />
  );
}

/* ── ActivityLog Component ───────────────────────────── */
function ActivityLog({ logs = [], currentIp = "", onClear, onReset }) {
  const [filterType, setFilterType] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedIp, setCopiedIp] = useState(null);

  const verificationCount = logs.filter(l => l.activity === "Verification").length;
  const downloadCount = logs.filter(l => l.activity === "Download Certificate").length;

  const filteredLogs = logs.filter(item => {
    if (filterType === "VERIFICATION" && item.activity !== "Verification") return false;
    if (filterType === "DOWNLOAD" && item.activity !== "Download Certificate") return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (item.activity || "").toLowerCase().includes(q) ||
      (item.who || "").toLowerCase().includes(q) ||
      (item.ip || "").toLowerCase().includes(q) ||
      (item.token || "").toLowerCase().includes(q) ||
      (item.status || "").toLowerCase().includes(q)
    );
  });

  const handleCopyIp = (ip) => {
    navigator.clipboard?.writeText(ip);
    setCopiedIp(ip);
    setTimeout(() => setCopiedIp(null), 2000);
  };

  return (
    <section className="activity-log-card" id="activity-log">
      <div className="activity-header">
        <div className="activity-title-group">
          <div className="activity-icon-wrap">
            <Activity size={20} />
          </div>
          <div>
            <div className="activity-badge-line">
              <span className="live-dot" />
              <small>LIVE AUDIT TRAIL</small>
            </div>
            <h3>Activity Log</h3>
            <p>Real-time audit log of certificate verifications and downloads with IP tracking.</p>
          </div>
        </div>

        <div className="activity-header-meta">
          <div className="client-ip-pill" title="Your current IP detected by the verification system">
            <Globe size={13} />
            <span>Your IP:</span>
            <strong>{currentIp || "Detecting..."}</strong>
          </div>
          <div className="activity-actions">
            <button
              type="button"
              className="btn-tool"
              onClick={() => exportLogsCsv(logs)}
              title="Export Activity Log to CSV"
            >
              <FileSpreadsheet size={14} /> Export CSV
            </button>
            <button
              type="button"
              className="btn-tool secondary"
              onClick={onReset}
              title="Reset with sample activity records"
            >
              <RefreshCw size={14} /> Reset
            </button>
            <button
              type="button"
              className="btn-tool danger"
              onClick={onClear}
              title="Clear all activity logs"
            >
              <Trash2 size={14} /> Clear
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="activity-controls">
        <div className="filter-tabs">
          <button
            type="button"
            className={`filter-tab ${filterType === "ALL" ? "active" : ""}`}
            onClick={() => setFilterType("ALL")}
          >
            All Activities <span className="tab-count">{logs.length}</span>
          </button>
          <button
            type="button"
            className={`filter-tab ${filterType === "VERIFICATION" ? "active" : ""}`}
            onClick={() => setFilterType("VERIFICATION")}
          >
            <Search size={13} /> Verifications <span className="tab-count">{verificationCount}</span>
          </button>
          <button
            type="button"
            className={`filter-tab ${filterType === "DOWNLOAD" ? "active" : ""}`}
            onClick={() => setFilterType("DOWNLOAD")}
          >
            <Download size={13} /> Certificate Downloads <span className="tab-count">{downloadCount}</span>
          </button>
        </div>

        <div className="activity-search-wrap">
          <Search size={14} />
          <input
            type="text"
            placeholder="Search by Who, Token, or IP..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearchQuery("")}
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="activity-table-wrapper">
        <table className="activity-table">
          <thead>
            <tr>
              <th>Activity</th>
              <th>Who</th>
              <th>At</th>
              <th>IP Address</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-logs-cell">
                  <div className="empty-logs">
                    <Activity size={28} />
                    <strong>No activity records found</strong>
                    <p>
                      {searchQuery
                        ? "No activity matched your search term."
                        : "Verify a certificate or download one to create a new activity entry."}
                    </p>
                    {searchQuery && (
                      <button
                        type="button"
                        className="btn-tool"
                        onClick={() => setSearchQuery("")}
                      >
                        Clear search filter
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => {
                const isVerification = log.activity === "Verification";
                const isDownload = log.activity === "Download Certificate";
                const isValid = log.status === "Valid";
                const isDownloaded = log.status === "Downloaded";
                const isInvalid = log.status === "Invalid";
                const isRevoked = log.status === "Revoked";

                return (
                  <tr key={log.id} className="activity-row">
                    {/* Activity Column */}
                    <td>
                      <div className="activity-cell">
                        <span
                          className={`activity-badge ${
                            isVerification ? "badge-verification" : "badge-download"
                          }`}
                        >
                          {isVerification ? (
                            <>
                              <Search size={13} /> Verification
                            </>
                          ) : (
                            <>
                              <Download size={13} /> Download Certificate
                            </>
                          )}
                        </span>
                      </div>
                    </td>

                    {/* Who Column */}
                    <td>
                      <div className="who-cell">
                        <strong className="who-name">{log.who || "Unknown"}</strong>
                        {log.token && (
                          <span className="who-sub mono" title={`Token: ${log.token}`}>
                            Token: {log.token}
                          </span>
                        )}
                        {log.eventName && log.eventName !== "-" && (
                          <span className="who-event">{log.eventName}</span>
                        )}
                      </div>
                    </td>

                    {/* At Column */}
                    <td>
                      <div className="at-cell">
                        <span className="at-formatted">{formatAt(log.at)}</span>
                        <small className="at-relative">{formatRelative(log.at)}</small>
                      </div>
                    </td>

                    {/* IP Column */}
                    <td>
                      <div className="ip-cell">
                        <span
                          className="ip-badge mono"
                          onClick={() => handleCopyIp(log.ip)}
                          title="Click to copy IP address"
                        >
                          <Globe size={11} /> {log.ip || "127.0.0.1"}
                          {copiedIp === log.ip ? (
                            <Check size={11} className="copied-icon" />
                          ) : (
                            <Copy size={11} className="copy-icon" />
                          )}
                        </span>
                      </div>
                    </td>

                    {/* Status Column */}
                    <td>
                      <span
                        className={`status-pill ${
                          isValid
                            ? "status-valid"
                            : isDownloaded
                            ? "status-downloaded"
                            : isRevoked
                            ? "status-revoked"
                            : isInvalid
                            ? "status-invalid"
                            : "status-neutral"
                        }`}
                      >
                        <span className="status-dot" />
                        {log.status || "Completed"}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="activity-footer">
        <span>Showing {filteredLogs.length} of {logs.length} logged activities</span>
        <span className="audit-note">All actions cryptographically timestamped and logged for security compliance.</span>
      </div>
    </section>
  );
}

/* ── AdminActivityPage Component (/admin/activity & /activity) ─────── */
function AdminActivityPage() {
  const [adminKey, setAdminKey] = useState(
    () => sessionStorage.getItem("cms_admin_key") || ""
  );
  const [inputKey, setInputKey] = useState(
    () => sessionStorage.getItem("cms_admin_key") || ""
  );
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState("");
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentIp, setCurrentIp] = useState("Detecting...");
  const navigate = useNavigate();

  useEffect(() => {
    detectClientIp().then((ip) => setCurrentIp(ip));
    const saved = sessionStorage.getItem("cms_admin_key");
    if (saved) {
      fetchLogs(saved);
    }
  }, []);

  async function fetchLogs(keyToUse) {
    const key = (keyToUse !== undefined ? keyToUse : adminKey).trim();
    if (!key) return;
    setLoading(true);
    setAuthError("");
    try {
      const res = await fetch(`${API}/admin/activity`, {
        headers: { "x-admin-key": key },
      });
      if (res.status === 401) {
        setIsAuthenticated(false);
        throw new Error("Invalid Admin Import Key. Access denied.");
      }
      if (!res.ok) {
        throw new Error(`Failed to load activity logs from database (HTTP ${res.status}).`);
      }
      const data = await res.json();
      setLogs(data.activities || []);
      setIsAuthenticated(true);
      setAdminKey(key);
      sessionStorage.setItem("cms_admin_key", key);
    } catch (err) {
      setAuthError(err.message);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }

  function handleLogin(e) {
    e.preventDefault();
    if (!inputKey.trim()) return;
    fetchLogs(inputKey.trim());
  }

  function handleLogout() {
    sessionStorage.removeItem("cms_admin_key");
    setAdminKey("");
    setInputKey("");
    setIsAuthenticated(false);
    setLogs([]);
  }

  async function handleClearLogs() {
    if (
      !window.confirm(
        "Are you sure you want to permanently clear all activity records from the live database?"
      )
    ) {
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API}/admin/activity`, {
        method: "DELETE",
        headers: { "x-admin-key": adminKey },
      });
      if (!res.ok) throw new Error("Failed to clear activity logs.");
      setLogs([]);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  const total = logs.length;
  const verifications = logs.filter((l) => l.activity === "Verification").length;
  const downloads = logs.filter((l) => l.activity === "Download Certificate").length;
  const uniqueIps = new Set(logs.map((l) => l.ip)).size;

  return (
    <main className="activity-page admin-page">
      <div className="verify-topline">
        <button className="home-link" onClick={() => navigate("/")}>
          <ArrowLeft size={14} /> Home
        </button>
        <span className="verify-brand">
          <img src="/icon.png" alt="" /> Certificate Management System
        </span>
      </div>

      {/* Admin Section Tabs */}
      <div className="admin-nav-tabs">
        <Link to="/admin/import" className="admin-nav-tab">
          <FileUp size={15} /> Import Packages
        </Link>
        <span className="admin-nav-tab active">
          <Activity size={15} /> Activity Log (Live DB)
        </span>
      </div>

      {!isAuthenticated ? (
        <section className="admin-lock-card">
          <div className="lock-icon-wrap">
            <LockKeyhole size={28} />
          </div>
          <div className="eyebrow">ADMIN ACCESS RESTRICTED</div>
          <h2>Unlock Activity Audit Log</h2>
          <p>
            Security authentication required. Please enter your <strong>Admin Import Key</strong> to view the live database activity log.
          </p>

          <form onSubmit={handleLogin} className="lock-form">
            <label htmlFor="adminKeyInput">Admin Import Key</label>
            <div className="lock-input-row">
              <div className="input-wrap">
                <LockKeyhole size={16} />
                <input
                  id="adminKeyInput"
                  type="password"
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                  placeholder="Enter ADMIN_IMPORT_KEY"
                  autoFocus
                />
              </div>
              <button disabled={!inputKey.trim() || loading}>
                {loading ? "Checking..." : "Unlock Log"} <ArrowRight size={16} />
              </button>
            </div>
            {authError && (
              <div className="lock-error">
                <ShieldAlert size={15} /> <span>{authError}</span>
              </div>
            )}
          </form>
        </section>
      ) : (
        <>
          <section className="activity-page-hero">
            <div className="hero-icon activity-hero-icon">
              <Activity size={26} />
            </div>
            <div className="admin-status-badge">
              <CheckCircle2 size={13} />
              <span>AUTHENTICATED VIA ADMIN IMPORT KEY</span>
            </div>
            <h1>Live Activity &amp; Audit Trail</h1>
            <p>
              Direct real-time query of the live Neon PostgreSQL database (table: <code>activity_logs</code>).
            </p>

            <div className="admin-quick-actions">
              <button
                type="button"
                className="btn-tool"
                onClick={() => fetchLogs()}
                disabled={loading}
              >
                <RefreshCw size={13} className={loading ? "spin" : ""} /> Refresh from DB
              </button>
              <button
                type="button"
                className="btn-tool danger"
                onClick={handleLogout}
              >
                <LockKeyhole size={13} /> Lock Session
              </button>
            </div>

            {/* Stats ribbon */}
            <div className="activity-stats-ribbon">
              <div className="act-stat-card">
                <span className="act-stat-num">{total}</span>
                <span className="act-stat-label">Total Activities</span>
              </div>
              <div className="act-stat-card">
                <span className="act-stat-num">{verifications}</span>
                <span className="act-stat-label">Verifications</span>
              </div>
              <div className="act-stat-card">
                <span className="act-stat-num">{downloads}</span>
                <span className="act-stat-label">Downloads</span>
              </div>
              <div className="act-stat-card">
                <span className="act-stat-num">{uniqueIps}</span>
                <span className="act-stat-label">Unique IP Addresses</span>
              </div>
            </div>
          </section>

          <ActivityLog
            logs={logs}
            currentIp={currentIp}
            onClear={handleClearLogs}
            onReset={() => fetchLogs()}
          />
        </>
      )}
    </main>
  );
}

/* ── QR Code Scanner Component ────────────────────────────────── */
function QrScanner({ onScan, onClose }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const streamRef = useRef(null);
  const [status, setStatus] = useState("starting"); // starting | scanning | error
  const [errorMsg, setErrorMsg] = useState("");
  const [detected, setDetected] = useState(false);

  const stopCamera = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
  }, []);

  useEffect(() => {
    let active = true;

    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        if (!active) { stream.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setStatus("scanning");
          tick();
        }
      } catch (err) {
        if (!active) return;
        setErrorMsg(
          err.name === "NotAllowedError"
            ? "Camera permission denied. Please allow camera access and try again."
            : "Could not access camera: " + err.message
        );
        setStatus("error");
      }
    }

    function tick() {
      if (!active) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < 2) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert",
      });
      if (code && code.data) {
        setDetected(true);
        stopCamera();
        // Extract token from full verify URL or use raw data
        let token = code.data.trim();
        try {
          const url = new URL(token);
          const parts = url.pathname.split("/").filter(Boolean);
          const idx = parts.indexOf("verify");
          if (idx !== -1 && parts[idx + 1]) token = decodeURIComponent(parts[idx + 1]);
        } catch {}
        onScan(token);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    }

    startCamera();
    return () => {
      active = false;
      stopCamera();
    };
  }, [onScan, stopCamera]);

  return (
    <div className="qr-scanner-overlay">
      <div className="qr-scanner-card">
        <div className="qr-scanner-header">
          <div className="qr-scanner-title">
            <ScanLine size={20} />
            <span>Scan QR Code</span>
          </div>
          <button className="qr-close-btn" onClick={() => { stopCamera(); onClose(); }} aria-label="Close scanner">
            <XCircle size={22} />
          </button>
        </div>

        <div className="qr-viewfinder-wrap">
          {status === "starting" && (
            <div className="qr-status-overlay">
              <div className="qr-spinner" />
              <p>Starting camera…</p>
            </div>
          )}
          {status === "error" && (
            <div className="qr-status-overlay qr-error">
              <CameraOff size={36} />
              <p>{errorMsg}</p>
              <button onClick={() => { stopCamera(); onClose(); }}>Dismiss</button>
            </div>
          )}
          {detected && (
            <div className="qr-status-overlay qr-success">
              <CheckCircle2 size={44} />
              <p>QR Code detected!</p>
            </div>
          )}
          <video ref={videoRef} className="qr-video" muted playsInline />
          <canvas ref={canvasRef} className="qr-canvas" />
          {status === "scanning" && !detected && (
            <div className="qr-scanner-frame">
              <div className="qr-corner tl" />
              <div className="qr-corner tr" />
              <div className="qr-corner bl" />
              <div className="qr-corner br" />
              <div className="qr-scan-line" />
            </div>
          )}
        </div>

        <p className="qr-hint">
          Point your camera at the QR code on the certificate.
          It will be detected automatically.
        </p>
      </div>
    </div>
  );
}

/* ── Public VerifyPage (NO public activity log rendered) ──────────────── */
function VerifyPage() {
  const routeToken = tokenFromPath();
  const [input, setInput] = useState(routeToken || "");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(Boolean(routeToken));
  const [error, setError] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [clientIp, setClientIp] = useState("Detecting...");
  const [showQr, setShowQr] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    detectClientIp().then((ip) => setClientIp(ip));
  }, []);

  async function verify(value) {
    const token = value.trim();
    if (!token) return;
    setBusy(true);
    setError("");
    setResult(null);
    setInput(token);

    try {
      const response = await fetch(`${API}/public/verify/${encodeURIComponent(token)}`);
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Certificate could not be verified.");
      setResult(body);
      setToastMessage(`✓ Verification successful for ${body.certificate?.recipientName || token}`);
      setTimeout(() => setToastMessage(""), 4500);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const [previewOpen, setPreviewOpen] = useState(false);

  async function recordDownloadActivity(cert, eventName) {
    const ip = clientIp && clientIp !== "Detecting..." ? clientIp : await detectClientIp();
    fetch(`${API}/public/activity/download`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        who: cert?.recipientName || "Recipient",
        token: cert?.verificationToken || input,
        certificateNumber: cert?.certificateNumber || "-",
        eventName: eventName || "-",
        ip: ip,
      }),
    }).catch(() => {});
  }

  function handlePreview(res) {
    if (!res || !res.certificate) return;
    setPreviewOpen(true);
  }

  async function handlePrint(res) {
    if (!res || !res.certificate) return;
    const cert = res.certificate;
    await printCertificate({
      cert,
      program: res.program,
      event: res.event,
    });
    recordDownloadActivity(cert, res.event?.name || res.program?.name);
  }

  async function handleDownload(res) {
    if (!res || !res.certificate) return;
    const cert = res.certificate;
    await downloadCertificateHtmlFile({
      cert,
      program: res.program,
      event: res.event,
    });
    recordDownloadActivity(cert, res.event?.name || res.program?.name);
    setToastMessage(`Certificate downloaded for ${cert.recipientName}`);
    setTimeout(() => setToastMessage(""), 5000);
  }

  useEffect(() => {
    if (routeToken) verify(routeToken);
  }, [routeToken]);

  return (
    <main className="verify-page verify-token-page">
      <div className="verify-topline">
        <button className="home-link" onClick={() => navigate("/")}>
          <ArrowLeft size={14} /> Home
        </button>
        <span className="verify-brand">
          <img src="/icon.png" alt="" /> Certificate Management System
        </span>
      </div>

      <section className="hero">
        <div className="hero-icon">
          <ShieldAlert size={24} />
        </div>
        <h1>Verify Certificate</h1>
        <p>Check whether a certificate was issued by this Certificate Management System.</p>
      </section>

      {/* QR Scanner Modal */}
      {showQr && (
        <QrScanner
          onScan={(token) => {
            setShowQr(false);
            setInput(token);
            navigate(`/verify/${encodeURIComponent(token)}`);
          }}
          onClose={() => setShowQr(false)}
        />
      )}

      <section className="search-panel">
        <div className="search-heading">
          <h2>Certificate Verification</h2>
          <p>Enter the verification token shown on the certificate or scan its QR code.</p>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            navigate(`/verify/${encodeURIComponent(input.trim())}`);
          }}
        >
          <label htmlFor="token">Verification Token or QR Code</label>
          <div className="search-row">
            <div className="input-wrap">
              <Search size={18} />
              <input
                id="token"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Example: a8f72c91e4f"
                autoComplete="off"
              />
            </div>
            <button
              type="button"
              className="qr-scan-btn"
              onClick={() => setShowQr(true)}
              title="Scan QR Code"
              aria-label="Scan QR Code"
            >
              <ScanLine size={18} /> Scan QR
            </button>
            <button disabled={!input.trim()}>
              Verify <CheckCircle2 size={16} />
            </button>
          </div>
        </form>
        <p className="qr-hint-inline">
          <Camera size={13} /> You can also scan the QR code printed on the certificate using your device camera.
        </p>
      </section>

      {/* Toast Alert */}
      {toastMessage && (
        <div className="activity-toast">
          <ShieldCheck size={18} />
          <span>{toastMessage}</span>
          <button type="button" onClick={() => setToastMessage("")}>✕</button>
        </div>
      )}

      {!routeToken && !busy && !result && !error && (
        <div className="initial-state">
          <Search size={24} />
          <h2>Enter a Verification Token</h2>
          <p>The verification result and certificate information will appear here.</p>
        </div>
      )}

      {busy && (
        <div className="initial-state">
          <h2>Verifying certificate...</h2>
          <p>Please wait while we check the record.</p>
        </div>
      )}

      {error && !busy && (
        <InvalidResult
          token={input}
          error={error}
          onClear={() => {
            setInput("");
            setError("");
            navigate("/verify");
          }}
        />
      )}

      {result && !busy && (
        <Result
          result={result}
          onPreview={handlePreview}
          onPrint={handlePrint}
          onDownload={handleDownload}
        />
      )}

      <CertificatePreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        result={result}
        onDownload={handleDownload}
        onPrint={handlePrint}
      />
    </main>
  );
}

function Result({ result, onPreview, onPrint, onDownload }) {
  const valid = result.verified;
  const revoked = result.certificate?.status === "REVOKED";
  const programDateRange = formatProgramDateRange(result.program, result.event);
  const venue = result.program?.venue || result.event?.venue;
  return (
    <section className={`result ${valid ? "valid" : "revoked"}`}>
      <div className="result-heading">
        <div className="status-icon">
          {valid ? <CheckCircle2 /> : <CircleAlert />}
        </div>
        <div className="result-heading-text">
          <div className="eyebrow">
            {valid
              ? "VERIFICATION SUCCESSFUL"
              : revoked
              ? "CERTIFICATE REVOKED"
              : "VERIFICATION FAILED"}
          </div>
          <h2>
            {valid
              ? "Valid Certificate"
              : revoked
              ? "Certificate Revoked"
              : "Certificate Could Not Be Verified"}
          </h2>
          <p>
            {valid
              ? "This certificate exists in the Certificate Management System and is authentic."
              : "Do not treat this certificate as verified."}
          </p>
        </div>

      </div>

      {result.certificate && (
        <>
          {valid && (
            <div className="credential-intro">
              <div className="credential-recipient">
                <span>OFFICIALLY AWARDED TO</span>
                <h3>{result.certificate.recipientName || "Certificate recipient"}</h3>
                <p>
                  {result.program?.name || "Verified certificate"}
                  {result.event?.name ? ` · ${result.event.name}` : ""}
                </p>
              </div>
              <div className="credential-seal">
                <ShieldCheck size={20} />
                <span><strong>Authentic</strong>Verified record</span>
              </div>
            </div>
          )}
          <div className="token-strip">
            <span>Verification Token</span>
            <strong className="mono">
              {result.certificate.verificationToken || "Provided token"}
            </strong>
          </div>
          <div className="detail-grid">
            {!valid && <Detail label="Participant" value={result.certificate.recipientName} />}
            <Detail label="Certificate Number" value={result.certificate.certificateNumber} mono />
            <Detail label="Program" value={result.program?.name} />
            <Detail label="Event" value={result.event?.name} />
            <Detail label="Program Dates" value={programDateRange} />
            <Detail label="Venue" value={venue} />
            <Detail
              label="Issued On"
              value={
                result.certificate.issuedDate
                  ? formatCertificateDate(result.certificate.issuedDate)
                  : null
              }
            />
            <Detail label="Status" value={result.certificate.status} />
          </div>

          {valid && (
            <div className="cert-download-banner">
              <div className="cdb-info">
                <Award size={22} className="cdb-icon" />
                <div>
                  <strong>Your certificate is ready</strong>
                  <p>
                    Download your verified certificate, preview it, or print and save it as a PDF.
                  </p>
                  <span className="certificate-includes">Includes the program dates and a QR link to verify authenticity.</span>
                </div>
              </div>
              <div className="cdb-buttons">
                <button
                  type="button"
                  className="btn-action-cert download-btn"
                  onClick={() => onDownload && onDownload(result)}
                  title="Download standalone certificate"
                >
                  <Download size={15} /> Download certificate
                </button>
                <button
                  type="button"
                  className="btn-action-cert preview-btn"
                  onClick={() => onPreview && onPreview(result)}
                >
                  <Eye size={15} /> Preview
                </button>
                <button
                  type="button"
                  className="btn-action-cert print-btn"
                  onClick={() => onPrint && onPrint(result)}
                  title="Print or save as PDF"
                >
                  <Printer size={15} /> Print / Save as PDF
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function Detail({ label, value, mono }) {
  return (
    <div className="detail">
      <span>{label}</span>
      <strong className={mono ? "mono" : ""}>{value || "-"}</strong>
    </div>
  );
}

function InvalidResult({ token, error, onClear }) {
  return (
    <section className="invalid-card">
      <XCircle size={38} />
      <span className="invalid-status">Verification Failed</span>
      <h2>Certificate Could Not Be Verified</h2>
      <p>No valid certificate record was found for the Verification Token:</p>
      <strong className="invalid-token mono">{token}</strong>
      <div className="warning">
        <ShieldAlert size={19} />
        <div>
          <strong>Do not treat this certificate as verified.</strong>
          <p>
            The verification token may be incorrect, or the certificate may not have been issued
            through this Certificate Management System.
          </p>
        </div>
      </div>
      <div className="warning unauthorized">
        <ShieldAlert size={19} />
        <div>
          <strong>Suspected unauthorized certificate?</strong>
          <p>
            If this certificate appears to use an organization's name, event, logo, signature, or
            identity without authorization, contact the issuing organization or system administrator
            for further verification.
          </p>
        </div>
      </div>
      <button className="try-again" onClick={onClear}>
        Try Another Certificate
      </button>
      <p className="backend-error">{error}</p>
    </section>
  );
}

function ImportPage() {
  const [file, setFile] = useState(null);
  const [key, setKey] = useState("local-dev-import-key");
  const [preview, setPreview] = useState(null);
  const [sourcePackage, setSourcePackage] = useState(null);
  const [actions, setActions] = useState({});
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [page, setPage] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const rowsPerPage = 50;

  const certificateRows = preview?.certificates || [];
  const selectedCount = certificateRows.filter((row) => {
    const action = actions[row.index] || (row.status === "NEW" ? "IMPORT" : "SKIP");
    return action === "IMPORT" || action === "REPLACE";
  }).length;
  const filteredRows = certificateRows.filter((row) => {
    const action = actions[row.index] || (row.status === "NEW" ? "IMPORT" : "SKIP");
    const matchesFilter =
      filter === "ALL" ||
      (filter === "NEW" && row.status === "NEW") ||
      (filter === "CONFLICTS" && ["CONFLICT", "CONFLICT_IN_PACKAGE"].includes(row.status)) ||
      (filter === "DUPLICATES" && row.status === "DUPLICATE_IN_PACKAGE") ||
      (filter === "ALREADY" && row.status === "ALREADY_IMPORTED");
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [
      row.certificateNumber,
      row.verificationToken,
      row.reason,
      row.status,
    ].some((value) => String(value || "").toLowerCase().includes(query));
    return matchesFilter && matchesSearch;
  });
  const pageCount = Math.max(1, Math.ceil(filteredRows.length / rowsPerPage));
  const visibleRows = filteredRows.slice(page * rowsPerPage, (page + 1) * rowsPerPage);

  function setBulkAction(action, predicate = () => true) {
    setActions((current) => {
      const next = { ...current };
      certificateRows.forEach((row) => {
        if (predicate(row)) next[row.index] = action;
      });
      return next;
    });
  }

  function setRowAction(row, action) {
    setActions((current) => {
      const next = { ...current };
      if (action !== "SKIP") {
        certificateRows.forEach((other) => {
          if (
            other.index !== row.index &&
            (other.verificationToken === row.verificationToken ||
              other.certificateNumber === row.certificateNumber)
          ) {
            next[other.index] = "SKIP";
          }
        });
      }
      next[row.index] = action;
      return next;
    });
  }

  async function send(path) {
    if (!file) return setMessage("Choose a version 3 JSON package first.");
    if (!path) {
      const replaceCount = certificateRows.filter(
        (row) => actions[row.index] === "REPLACE"
      ).length;
      if (
        replaceCount > 0 &&
        !window.confirm(`Replace ${replaceCount} existing certificate record${replaceCount === 1 ? "" : "s"}? This updates the current verification record.`)
      ) {
        return;
      }
    }
    setBusy(true);
    setMessage("");
    let text;
    let packageData;
    try {
      text = await file.text();
      packageData = JSON.parse(text);
    } catch (e) {
      setBusy(false);
      return setMessage("The selected file is not valid JSON.");
    }
    try {
      const endpoint = path ? `${API}/admin/import/${path}` : `${API}/admin/import`;
      const requestBody = path
        ? text
        : JSON.stringify({
            package: packageData,
            options: {
              certificateActions: certificateRows.map((row) => ({
                index: row.index,
                verificationToken: row.verificationToken,
                certificateNumber: row.certificateNumber,
                action: actions[row.index] || (row.status === "NEW" ? "IMPORT" : "SKIP"),
              })),
            },
          });
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "x-admin-key": key, "Content-Type": "application/json" },
        body: requestBody,
      });
      let body = {};
      const ct = response.headers.get("content-type");
      if (ct && ct.includes("application/json")) {
        try {
          body = await response.json();
        } catch (e) {
          throw new Error("Invalid JSON response from server.");
        }
      } else {
        await response.text();
        if (response.status === 405)
          throw new Error("405: API method/routing configuration is incorrect.");
        if (response.status === 401)
          throw new Error("401: Admin authentication failed.");
        if (response.status >= 500)
          throw new Error(`${response.status}: Server error while processing the import.`);
        if (!response.ok)
          throw new Error(`HTTP ${response.status}: Unexpected response format.`);
      }
      if (!response.ok) {
        if (response.status === 401) throw new Error("401: Admin authentication failed.");
        if (response.status === 409) throw new Error("409: Import conflicts detected.");
        if (response.status === 400)
          throw new Error(body.message || body.errors?.join(" ") || "400: Validation or signature error.");
        throw new Error(body.message || body.errors?.join(" ") || `HTTP ${response.status}: Request failed.`);
      }
      setPreview(body);
      if (path === "preview") {
        setSourcePackage(packageData);
        setActions(Object.fromEntries(
          (body.certificates || []).map((row) => [
            row.index,
            row.status === "NEW" ? "IMPORT" : "SKIP",
          ])
        ));
        setPage(0);
      } else {
        setSourcePackage(null);
      }
      setMessage(
        path === "preview"
          ? "Package validated. Review the counts before importing."
          : "Import completed successfully."
      );
    } catch (err) {
      setMessage(
        err.name === "TypeError" && err.message === "Failed to fetch"
          ? "Unable to reach the verification server."
          : err.message
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="admin-page">
      {/* Admin Section Tabs */}
      <div className="admin-nav-tabs">
        <span className="admin-nav-tab active">
          <FileUp size={15} /> Import Packages
        </span>
        <Link to="/admin/activity" className="admin-nav-tab">
          <Activity size={15} /> Activity Log (Live DB)
        </Link>
      </div>

      <div className="admin-heading">
        <div className="eyebrow">ADMIN WORKSPACE</div>
        <h1>Import verification data</h1>
        <p>
          Upload a portable version 3 package. Local IDs are ignored; the portal creates its own
          relationships.
        </p>
      </div>
      <section className="import-card">
        <div className="upload-zone">
          <FileUp size={26} />
          <strong>{file ? file.name : "Choose a JSON export"}</strong>
          <span>Signed version 3 packages only · up to 10 MB</span>
          <input
            type="file"
            accept="application/json,.json"
            onChange={(event) => {
              setFile(event.target.files?.[0] || null);
              setPreview(null);
              setSourcePackage(null);
              setActions({});
              setMessage("");
            }}
          />
        </div>
        <label>
          Admin import key
          <input
            value={key}
            onChange={(event) => setKey(event.target.value)}
            type="password"
          />
        </label>
        <div className="button-row">
          <button className="secondary" onClick={() => send("preview")} disabled={busy}>
            <Search size={16} /> Verify &amp; Preview
          </button>
          <button
            onClick={() => send("")}
            disabled={busy || !sourcePackage || !preview || selectedCount === 0}
          >
            <LockKeyhole size={16} /> Commit {selectedCount} selected
          </button>
        </div>
        {preview?.security && (
          <div className="security-ok">
            <CheckCircle2 size={18} />
            <div>
              <strong>Signature verified</strong>
              <span>{preview.security.algorithm} · {preview.security.keyId} · AUTHORIZED EXPORT</span>
            </div>
          </div>
        )}
        {message && <div className="notice">{message}</div>}
      </section>
      {preview?.summary && (
        <section className="summary">
          <div className="import-review-heading">
            <div>
              <div className="eyebrow">IMPORT REVIEW</div>
              <h2>{sourcePackage ? "Resolve records before import" : "Import result"}</h2>
              <p>New records are selected by default. Duplicates and existing matches are skipped unless you choose otherwise.</p>
            </div>
            {sourcePackage && <strong className="selected-count">{selectedCount} selected</strong>}
          </div>
          <div className="summary-grid">
            {Object.entries(preview.summary).map(([label, value]) => (
              <div key={label}>
                <strong>{value}</strong>
                <span>{label.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)}</span>
              </div>
            ))}
          </div>
          {certificateRows.length > 0 && (
            <div className="certificate-review">
              <div className="review-toolbar">
                <label className="review-search">
                  <Search size={16} />
                  <input
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setPage(0);
                    }}
                    placeholder="Search number, token, or issue"
                    aria-label="Search certificates"
                  />
                </label>
                <select
                  value={filter}
                  onChange={(event) => {
                    setFilter(event.target.value);
                    setPage(0);
                  }}
                  aria-label="Filter certificate rows"
                >
                  <option value="ALL">All records</option>
                  <option value="NEW">New</option>
                  <option value="CONFLICTS">Conflicts</option>
                  <option value="DUPLICATES">Package duplicates</option>
                  <option value="ALREADY">Already imported</option>
                </select>
              </div>
              {sourcePackage && (
                <div className="review-actions">
                  <button type="button" className="secondary" onClick={() => setBulkAction("IMPORT", (row) => row.status === "NEW")}>
                    <Check size={15} /> Select new
                  </button>
                  <button type="button" className="secondary" onClick={() => setBulkAction("SKIP")}>
                    <X size={15} /> Deselect all
                  </button>
                  <button type="button" className="secondary" onClick={() => setBulkAction("REPLACE", (row) => row.status === "CONFLICT" && row.databaseStatus === "CONFLICT" && row.replaceable)}>
                    <RefreshCw size={15} /> Replace safe conflicts
                  </button>
                </div>
              )}
              <div className="review-list">
                {visibleRows.map((row) => {
                  const action = actions[row.index] || (row.status === "NEW" ? "IMPORT" : "SKIP");
                  const canImport = row.databaseStatus === "NEW" && [
                    "NEW",
                    "DUPLICATE_IN_PACKAGE",
                    "CONFLICT_IN_PACKAGE",
                  ].includes(row.status);
                  const canReplace = row.databaseStatus === "CONFLICT" && row.replaceable;
                  const selectable = canImport || canReplace;
                  return (
                    <article className="review-row" key={`${row.index}-${row.verificationToken}`}>
                      <div className="review-row-main">
                        <div className="review-row-title">
                          <strong>{row.certificateNumber || "No certificate number"}</strong>
                          <span className={`import-status status-${row.status.toLowerCase().replaceAll("_", "-")}`}>
                            {row.status.replaceAll("_", " ")}
                          </span>
                        </div>
                        <code>{row.verificationToken}</code>
                        <p>{row.reason}</p>
                        {row.existingCertificateNumber && <small>Current certificate number: {row.existingCertificateNumber}</small>}
                        {row.duplicateOf !== undefined && <small>Duplicate of package row {row.duplicateOf + 1}</small>}
                      </div>
                      <label className="review-choice">
                        <span>Resolution</span>
                        {selectable ? (
                          <select
                            value={action}
                            onChange={(event) => setRowAction(row, event.target.value)}
                            aria-label={`Resolution for ${row.certificateNumber}`}
                          >
                            <option value="SKIP">Skip this row</option>
                            {canImport && <option value="IMPORT">Import this row</option>}
                            {canReplace && <option value="REPLACE">Replace existing record</option>}
                          </select>
                        ) : (
                          <span className="fixed-resolution">
                            {row.status === "ALREADY_IMPORTED" ? "Already present · skip" : "Duplicate · skip"}
                          </span>
                        )}
                      </label>
                    </article>
                  );
                })}
                {visibleRows.length === 0 && <div className="review-empty">No certificates match this filter.</div>}
              </div>
              <div className="review-pagination">
                <span>{filteredRows.length ? `${page * rowsPerPage + 1}-${Math.min((page + 1) * rowsPerPage, filteredRows.length)} of ${filteredRows.length}` : "0 records"}</span>
                <div>
                  <button type="button" className="secondary" disabled={page === 0} onClick={() => setPage((current) => Math.max(0, current - 1))}>Previous</button>
                  <span>Page {page + 1} of {pageCount}</span>
                  <button type="button" className="secondary" disabled={page + 1 >= pageCount} onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}>Next</button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  );
}

/* ─────────────────────────────────────────────────────────
   About / Verification Policy Page
───────────────────────────────────────────────────────── */
function AboutPage() {
  const sections = [
    { id: "about", icon: <Shield size={20} />, label: "About CMS" },
    { id: "how-it-works", icon: <Zap size={20} />, label: "How It Works" },
    { id: "authorized-orgs", icon: <Users size={20} />, label: "Authorized Organizations" },
    { id: "what-verified-means", icon: <CheckCircle2 size={20} />, label: "What Verified Means" },
    { id: "unauthorized", icon: <ShieldAlert size={20} />, label: "Unauthorized Certificates" },
    { id: "responsibility", icon: <FileCheck size={20} />, label: "Responsibility" },
    { id: "status-changes", icon: <RefreshCw size={20} />, label: "Status Changes" },
    { id: "privacy", icon: <LockKeyhole size={20} />, label: "Privacy" },
    { id: "support", icon: <Info size={20} />, label: "Support" },
    { id: "legal", icon: <Award size={20} />, label: "Legal & Copyright" },
  ];

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="about-page">
      {/* Hero */}
      <section className="about-hero">
        <div className="about-hero-badge"><Shield size={14} /> Verification Policy</div>
        <h1>CMS Central Verification Portal</h1>
        <p className="about-hero-sub">
          A centralized infrastructure for certificate verification and publication,
          operated by <strong>VS Freedom Solutions</strong>.
        </p>
        <div className="about-hero-notice">
          <CircleAlert size={18} />
          <span>
            <strong>CMS does not issue certificates.</strong> Certificates are issued by the
            respective organizations that submitted them. CMS provides the verification
            infrastructure only.
          </span>
        </div>
      </section>

      <div className="about-layout">
        {/* Sidebar Nav */}
        <aside className="about-sidebar">
          <div className="about-sidebar-inner">
            <div className="about-sidebar-label">On this page</div>
            {sections.map((s) => (
              <button key={s.id} className="about-nav-item" onClick={() => scrollTo(s.id)}>
                <span className="about-nav-icon">{s.icon}</span>
                {s.label}
              </button>
            ))}
          </div>
        </aside>

        {/* Content */}
        <div className="about-content">

          {/* 1 — About */}
          <section id="about" className="about-section">
            <div className="about-section-header">
              <div className="about-section-icon"><Shield size={22} /></div>
              <div>
                <div className="about-section-eyebrow">Who We Are</div>
                <h2>About the CMS Verification Portal</h2>
              </div>
            </div>
            <div className="about-section-body">
              <p>
                The <strong>Certificate Management System (CMS) Central Verification Portal</strong> is
                a centralized verification and publication platform operated by{" "}
                <strong>VS Freedom Solutions</strong>. It serves as a trusted infrastructure channel
                through which authorized organizations can submit certificate records for secure
                online verification and publication.
              </p>
              <p>
                CMS is <strong>not</strong> a certificate-issuing authority, educational institution,
                event organizer, awarding body, or any organization that creates or awards certificates.
                The organizations whose names appear on certificates are the actual issuers and sole
                authorities over those credentials.
              </p>
              <div className="about-highlight-box">
                <div className="about-highlight-icon"><Globe size={18} /></div>
                <div>
                  <strong>Operated by VS Freedom Solutions</strong>
                  <p>VS Freedom Solutions maintains this portal as a service to authorized
                  organizations seeking a secure, standardized, and publicly accessible verification channel.</p>
                </div>
              </div>
            </div>
          </section>

          {/* 2 — How It Works */}
          <section id="how-it-works" className="about-section">
            <div className="about-section-header">
              <div className="about-section-icon blue"><Zap size={22} /></div>
              <div>
                <div className="about-section-eyebrow">The Process</div>
                <h2>How Verification Works</h2>
              </div>
            </div>
            <div className="about-section-body">
              <div className="about-steps">
                <div className="about-step">
                  <div className="about-step-num">01</div>
                  <div>
                    <strong>Organization Submits Records</strong>
                    <p>An authorized organization submits certificate records through an authenticated,
                    secured import channel using a unique organization key.</p>
                  </div>
                </div>
                <div className="about-step">
                  <div className="about-step-num">02</div>
                  <div>
                    <strong>CMS Publishes & Assigns Tokens</strong>
                    <p>CMS stores the records and generates unique, tamper-resistant verification tokens
                    for each certificate entry.</p>
                  </div>
                </div>
                <div className="about-step">
                  <div className="about-step-num">03</div>
                  <div>
                    <strong>Anyone Can Verify</strong>
                    <p>Any member of the public, employer, or institution can enter a certificate number
                    or token on this portal to instantly confirm authenticity.</p>
                  </div>
                </div>
                <div className="about-step">
                  <div className="about-step-num">04</div>
                  <div>
                    <strong>Result is Authoritative</strong>
                    <p>The verification result reflects the exact data submitted by the issuing
                    organization. CMS does not modify, interpret, or supplement this data.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3 — Authorized Organizations */}
          <section id="authorized-orgs" className="about-section">
            <div className="about-section-header">
              <div className="about-section-icon green"><Users size={22} /></div>
              <div>
                <div className="about-section-eyebrow">Access Control</div>
                <h2>Authorized Organizations</h2>
              </div>
            </div>
            <div className="about-section-body">
              <p>
                Only organizations that have entered into a formal agreement with VS Freedom Solutions
                and have been issued a valid organizational access credential are permitted to submit
                certificate records to this portal.
              </p>
              <p>
                Each organization is responsible for the accuracy, completeness, and legitimacy of
                the records they submit. CMS performs technical validation of record format and
                integrity but does not independently verify the underlying certificates.
              </p>
              <div className="about-callout warn">
                <ShieldAlert size={18} />
                <span>Authorized organization certificates carry a digital signature in the
                export file. The presence of a valid signature confirms that the data was
                submitted through an authorized channel.</span>
              </div>
            </div>
          </section>

          {/* 4 — What Verified Means */}
          <section id="what-verified-means" className="about-section">
            <div className="about-section-header">
              <div className="about-section-icon green"><CheckCircle2 size={22} /></div>
              <div>
                <div className="about-section-eyebrow">Verification Scope</div>
                <h2>What a Verified Status Means</h2>
              </div>
            </div>
            <div className="about-section-body">
              <div className="about-verdict-grid">
                <div className="about-verdict verified">
                  <div className="about-verdict-icon"><CheckCircle2 size={20} /></div>
                  <strong>"Verified" means:</strong>
                  <ul>
                    <li>The certificate record exists in the CMS database.</li>
                    <li>It was submitted by an organization authorized to use this portal.</li>
                    <li>The record has not been revoked or flagged at the time of query.</li>
                  </ul>
                </div>
                <div className="about-verdict not-found">
                  <div className="about-verdict-icon"><XCircle size={20} /></div>
                  <strong>"Not Found" means:</strong>
                  <ul>
                    <li>No matching record exists in the CMS database.</li>
                    <li>The certificate may not have been submitted by the issuing organization.</li>
                    <li>The certificate number may be incorrect or the certificate may be fraudulent.</li>
                  </ul>
                </div>
              </div>
              <p className="about-note">
                A verified result does <em>not</em> constitute an endorsement of the certificate holder
                or the issuing organization by VS Freedom Solutions or CMS.
              </p>
            </div>
          </section>

          {/* 5 — Unauthorized Certificates */}
          <section id="unauthorized" className="about-section">
            <div className="about-section-header">
              <div className="about-section-icon red"><ShieldAlert size={22} /></div>
              <div>
                <div className="about-section-eyebrow">Fraud Prevention</div>
                <h2>Unauthorized or Fraudulent Certificates</h2>
              </div>
            </div>
            <div className="about-section-body">
              <p>
                CMS does not recognize, publish, or verify certificates that were not submitted
                through an authorized organizational channel. Any certificate claiming to be
                verifiable through this portal that does not return a verified result should be
                treated with caution.
              </p>
              <p>
                If you suspect a certificate presented to you is fraudulent or has been fabricated,
                please report it through the official support channel listed in the Support section below.
                Do not rely on visual appearance alone — always verify through this portal.
              </p>
              <div className="about-callout danger">
                <CircleAlert size={18} />
                <span>
                  <strong>Caution:</strong> Forged certificates are a serious matter. If a certificate
                  cannot be verified through this portal and the issuer claims it is legitimate,
                  contact the issuing organization directly through verified official channels.
                </span>
              </div>
            </div>
          </section>

          {/* 6 — Responsibility */}
          <section id="responsibility" className="about-section">
            <div className="about-section-header">
              <div className="about-section-icon"><FileCheck size={22} /></div>
              <div>
                <div className="about-section-eyebrow">Liability Scope</div>
                <h2>Responsibility & Disclaimer</h2>
              </div>
            </div>
            <div className="about-section-body">
              <p>
                CMS and VS Freedom Solutions are responsible solely for the technical operation
                of this verification portal — including uptime, data integrity of submitted records,
                and the accuracy of verification responses relative to stored data.
              </p>
              <p>
                CMS and VS Freedom Solutions bear <strong>no responsibility</strong> for:
              </p>
              <ul className="about-list">
                <li>The content, validity, or legitimacy of the certificates submitted by organizations.</li>
                <li>Actions taken by any party based on a verification result.</li>
                <li>Certificates issued outside the CMS platform and not submitted for verification.</li>
                <li>Any loss, damage, or consequence arising from reliance on verification results.</li>
              </ul>
            </div>
          </section>

          {/* 7 — Status Changes */}
          <section id="status-changes" className="about-section">
            <div className="about-section-header">
              <div className="about-section-icon blue"><RefreshCw size={22} /></div>
              <div>
                <div className="about-section-eyebrow">Dynamic Records</div>
                <h2>Status Changes & Revocation</h2>
              </div>
            </div>
            <div className="about-section-body">
              <p>
                Certificate records published on this portal may be updated or revoked by the
                issuing organization at any time. A certificate that is verified today may reflect
                a different status in the future if the issuing organization requests a change.
              </p>
              <p>
                Common reasons for status changes include: administrative correction, revocation
                for academic or disciplinary reasons, expiration of the credential, or legal order.
                CMS processes such requests only when they originate from the authorized
                organizational channel.
              </p>
            </div>
          </section>

          {/* 8 — Privacy */}
          <section id="privacy" className="about-section">
            <div className="about-section-header">
              <div className="about-section-icon"><LockKeyhole size={22} /></div>
              <div>
                <div className="about-section-eyebrow">Data Handling</div>
                <h2>Privacy & Data Policy</h2>
              </div>
            </div>
            <div className="about-section-body">
              <p>
                CMS collects and stores only the certificate data submitted by authorized organizations.
                Verification queries made on this portal are logged for security and audit purposes
                including the certificate number queried, timestamp, and anonymized network information.
              </p>
              <p>
                CMS does not sell, share, or disclose query or certificate data to third parties
                except under the following conditions:
              </p>
              <ul className="about-list">
                <li>When required by a competent legal or regulatory authority through an appropriate
                official and authorized channel, subject to applicable law.</li>
                <li>When necessary to investigate fraud or abuse of this platform.</li>
                <li>When requested by the issuing organization for records they submitted.</li>
              </ul>
              <div className="about-callout info">
                <LockKeyhole size={18} />
                <span>All data in transit is encrypted. Certificate records are stored securely
                and access is restricted to authorized personnel only.</span>
              </div>
            </div>
          </section>

          {/* 9 — Support */}
          <section id="support" className="about-section">
            <div className="about-section-header">
              <div className="about-section-icon blue"><Info size={22} /></div>
              <div>
                <div className="about-section-eyebrow">Get Help</div>
                <h2>Support & Contact</h2>
              </div>
            </div>
            <div className="about-section-body">
              <p>
                For issues related to a specific certificate — including discrepancies, revocation
                requests, or fraudulent certificates — please contact the issuing organization
                directly using their official published contact details.
              </p>
              <p>
                For issues related to the <em>operation of this portal</em> — such as a verified
                certificate not displaying correctly, or to report suspected portal abuse — contact
                VS Freedom Solutions through the official support channel.
              </p>
              <div className="about-highlight-box">
                <div className="about-highlight-icon"><Globe size={18} /></div>
                <div>
                  <strong>VS Freedom Solutions — Portal Support</strong>
                  <p>Operated by VS Freedom Solutions. Queries related to certificate content must
                  be directed to the respective issuing organization.</p>
                  <a href="mailto:vsfreedomsolutions@gmail.com" className="about-email-link">
                    vsfreedomsolutions@gmail.com
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* 10 — Legal & Copyright */}
          <section id="legal" className="about-section">
            <div className="about-section-header">
              <div className="about-section-icon"><Award size={22} /></div>
              <div>
                <div className="about-section-eyebrow">Legal Notice</div>
                <h2>Copyright & Legal</h2>
              </div>
            </div>
            <div className="about-section-body">
              <p>
                The CMS Central Verification Portal, its software, design, branding, and
                operational infrastructure are the intellectual property of{" "}
                <strong>VS Freedom Solutions</strong>. All rights reserved.
              </p>
              <p>
                Unauthorized reproduction, scraping, automated querying beyond reasonable
                personal use, or any attempt to circumvent the access controls of this portal
                is strictly prohibited and may result in legal action.
              </p>
              <p>
                The certificate data published on this portal remains the intellectual property
                and sole responsibility of the respective issuing organizations. CMS acts only
                as a technical intermediary.
              </p>
              <div className="about-legal-badge">
                <span>&#169; {new Date().getFullYear()} VS Freedom Solutions — CMS Central Verification Portal</span>
                <span>All rights reserved.</span>
              </div>
            </div>
          </section>

        </div>{/* /about-content */}
      </div>{/* /about-layout */}

      {/* CTA */}
      <section className="about-cta">
        <div className="about-cta-inner">
          <ShieldCheck size={32} />
          <h2>Ready to verify a certificate?</h2>
          <p>Enter a certificate number or scan a QR code to instantly check authenticity.</p>
          <Link to="/verify" className="nav-cta" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 15, padding: "14px 28px" }}>
            Verify Now <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/verify" element={<VerifyPage />} />
        <Route path="/verify/:verificationToken" element={<VerifyPage />} />
        <Route path="/verify/:verificationToken/certificate" element={<StandaloneCertificateView />} />
        <Route path="/certificate/:verificationToken" element={<StandaloneCertificateView />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/admin/activity" element={<AdminActivityPage />} />
        <Route path="/activity" element={<AdminActivityPage />} />
        <Route path="/admin/import" element={<ImportPage />} />
      </Routes>
    </Shell>
  );
}
