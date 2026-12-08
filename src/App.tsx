import { useEffect, useMemo, useState } from "react";
import {
  Bell, ChevronRight, CloudSun, CreditCard, Download, Languages,
  LayoutDashboard, Leaf, LogOut, Menu, MessageCircle, Search, Sprout, TrendingUp,
  UserRound, Users, WalletCards, X, Plus, MapPin, Calculator, Building2,
  ShieldCheck, FileText, IndianRupee, ArrowUpRight, ArrowDownRight, Package,
  CheckCircle2, Send, BarChart3, Settings,
} from "lucide-react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { listingsSeed, marketData, schemes } from "./data";
import { createListing, createLoanEnquiry, loginUser, predictCrop, registerUser } from "./api";

type Page = "home" | "dashboard" | "loans" | "prices" | "schemes" | "market" | "assistant" | "profile" | "admin";
type Role = "farmer" | "company" | "admin";

const cropOptions = ["Paddy", "Red Gram", "Maize", "Cotton", "Soybean", "Onion"];

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [role, setRole] = useState<Role>("farmer");
  const [mobileNav, setMobileNav] = useState(false);
  const [language, setLanguage] = useState<"EN" | "KN">("EN");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [signedIn, setSignedIn] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    const savedRole = localStorage.getItem("agriconnect-role") as Role | null;
    if (savedRole) setRole(savedRole);
  }, []);

  function navigate(next: Page) {
    setPage(next);
    setMobileNav(false);
  }

  function signIn(selectedRole: Role) {
    setRole(selectedRole);
    setSignedIn(true);
    localStorage.setItem("agriconnect-role", selectedRole);
    setAuthOpen(false);
    navigate(selectedRole === "admin" ? "admin" : "dashboard");
  }

  const navItems: { id: Page; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "loans", label: "Loan Against Property", icon: WalletCards },
    { id: "prices", label: "Crop Price AI", icon: TrendingUp },
    { id: "schemes", label: "Government Schemes", icon: Building2 },
    { id: "market", label: "Direct Market", icon: Package },
  ];

  if (page === "home") {
    return (
      <div className="app-shell">
        <Header page={page} navigate={navigate} role={role} language={language} setLanguage={setLanguage}
          notificationsOpen={notificationsOpen} setNotificationsOpen={setNotificationsOpen}
          signedIn={signedIn} setAuthOpen={setAuthOpen} setAuthMode={setAuthMode} setChatOpen={setChatOpen} />
        <main>
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow"><Leaf size={14} /> India’s farmer-first platform</div>
              <h1>Grow smarter.<br /><span>Sell directly.</span></h1>
              <p>One trusted place for crop prices, agricultural finance, government schemes and direct buyers.</p>
              <div className="hero-actions">
                <button className="btn primary" onClick={() => setAuthOpen(true)}>Get started <ChevronRight size={18} /></button>
                <button className="btn secondary" onClick={() => navigate("prices")}>Explore crop prices</button>
              </div>
              <div className="trust-row">
                <div><strong>12,500+</strong><span>Farmers</span></div>
                <div><strong>480+</strong><span>Verified companies</span></div>
                <div><strong>18</strong><span>Market hubs</span></div>
              </div>
            </div>
            <div className="hero-visual">
              <div className="sun" />
              <div className="field field-back" />
              <div className="field field-mid" />
              <div className="field field-front" />
              <div className="market-card float-card">
                <div className="mini-icon"><Sprout size={18} /></div>
                <div><span>Tomorrow’s price</span><strong>₹2,395 <small>/quintal</small></strong></div>
                <span className="gain"><ArrowUpRight size={13} /> 2.4%</span>
              </div>
              <div className="weather-card float-card">
                <CloudSun size={28} />
                <div><strong>26°C</strong><span>Good for sowing</span></div>
              </div>
            </div>
          </section>

          <section className="feature-strip">
            <Feature icon={WalletCards} title="Farm finance" text="Estimate LAP eligibility" page="loans" navigate={navigate} />
            <Feature icon={TrendingUp} title="Price intelligence" text="Plan where to sell" page="prices" navigate={navigate} />
            <Feature icon={Building2} title="Government schemes" text="Find benefits you qualify for" page="schemes" navigate={navigate} />
            <Feature icon={Users} title="Direct market" text="Connect with verified buyers" page="market" navigate={navigate} />
          </section>

          <section className="home-section">
            <div className="section-heading">
              <div><span className="eyebrow">Built for real decisions</span><h2>Everything your farm needs</h2></div>
              <button className="text-button" onClick={() => navigate("dashboard")}>Open dashboard <ChevronRight size={16} /></button>
            </div>
            <div className="benefit-grid">
              <article><div className="benefit-icon"><Calculator /></div><h3>Know your loan capacity</h3><p>Calculate EMI and repayment before contacting a lender.</p></article>
              <article><div className="benefit-icon"><BarChart3 /></div><h3>Track market signals</h3><p>Compare mandi prices and prediction ranges.</p></article>
              <article><div className="benefit-icon"><ShieldCheck /></div><h3>Discover eligible schemes</h3><p>Check the latest public schemes in simple language.</p></article>
            </div>
          </section>
        </main>
        {authOpen && <AuthModal mode={authMode} setMode={setAuthMode} onClose={() => setAuthOpen(false)} signIn={signIn} />}
        {chatOpen && <AssistantPanel onClose={() => setChatOpen(false)} />}
      </div>
    );
  }

  function Header({ page, navigate, role, language, setLanguage, notificationsOpen, setNotificationsOpen, signedIn, setAuthOpen, setAuthMode, setChatOpen, compact, mobileNav, setMobileNav }: {
    page: Page; navigate: (p: Page) => void; role: Role; language: "EN" | "KN"; setLanguage: (l: "EN" | "KN") => void;
    notificationsOpen: boolean; setNotificationsOpen: (v: boolean) => void; signedIn: boolean; setAuthOpen: (v: boolean) => void;
    setAuthMode: (v: "login" | "register") => void; setChatOpen: (v: boolean) => void; compact?: boolean; mobileNav?: boolean; setMobileNav?: (v: boolean) => void;
  }) {
    return (
      <header className={compact ? "topbar compact" : "topbar"}>
        {compact && <button className="icon-button menu-button" aria-label="Toggle navigation" aria-expanded={Boolean(mobileNav)} onClick={() => setMobileNav?.(!mobileNav)}><Menu size={20} /></button>}
        {!compact && <div className="brand" onClick={() => navigate("home")}><div className="brand-mark"><Leaf /></div><span>Agri<em>Connect</em></span></div>}
        {compact && <div className="page-title">{page === "admin" ? "Administration" : page.charAt(0).toUpperCase() + page.slice(1)}</div>}
        {!compact && <nav className="top-links">
          <button onClick={() => navigate("schemes")}>Schemes</button>
          <button onClick={() => navigate("prices")}>Market prices</button>
          <button onClick={() => navigate("loans")}>Finance</button>
          <button onClick={() => navigate("market")}>Direct market</button>
        </nav>}
        <div className="header-actions">
          <button className="language-button" onClick={() => setLanguage(language === "EN" ? "KN" : "EN")}><Languages size={17} /><span>{language}</span></button>
          <div className="notification-wrap">
            <button className="icon-button" aria-label="Notifications" onClick={() => setNotificationsOpen(!notificationsOpen)}><Bell size={19} /><span className="badge">3</span></button>
            {notificationsOpen && <div className="notification-menu">
              <div className="menu-heading"><strong>Notifications</strong><button onClick={() => setNotificationsOpen(false)}><X size={15} /></button></div>
              <Notification text="PM-KISAN application window updated" time="12 min ago" />
              <Notification text="New purchase offer for Red Gram" time="1 hr ago" />
              <Notification text="Maize forecast refreshed" time="3 hrs ago" />
            </div>}
          </div>
          {!compact && (!signedIn ? <button className="btn login" onClick={() => { setAuthMode("login"); setAuthOpen(true); }}>Sign in</button> : <button className="avatar" onClick={() => navigate("dashboard")}>RK</button>)}
          {compact && <button className="avatar" onClick={() => navigate("profile")}>{role === "company" ? "AC" : role === "admin" ? "AD" : "RK"}</button>}
          {!compact && <button className="assistant-fab" onClick={() => setChatOpen(true)}><MessageCircle size={20} /><span>Ask AI</span></button>}
        </div>
      </header>
    );
  }

  function Notification({ text, time }: { text: string; time: string }) {
    return <div className="notification-item"><span /><div><strong>{text}</strong><small>{time}</small></div></div>;
  }

  function Feature({ icon: Icon, title, text, page, navigate }: { icon: typeof WalletCards; title: string; text: string; page: Page; navigate: (p: Page) => void }) {
    return <button className="feature-item" onClick={() => navigate(page)}><div className="feature-icon"><Icon /></div><div><strong>{title}</strong><span>{text}</span></div><ChevronRight size={16} /></button>;
  }

  function NavButton({ page, label, icon: Icon, current, navigate }: { page: Page; label: string; icon: typeof LayoutDashboard; current: Page; navigate: (p: Page) => void }) {
    return <button className={`nav-button ${current === page ? "active" : ""}`} onClick={() => navigate(page)}><Icon size={19} /><span>{label}</span></button>;
  }

  function MobileTabBar({ page, role, navigate }: { page: Page; role: Role; navigate: (p: Page) => void }) {
    const tabs: { page: Page; label: string; icon: typeof LayoutDashboard }[] = role === "admin"
      ? [
          { page: "admin", label: "Overview", icon: LayoutDashboard },
          { page: "market", label: "Listings", icon: Package },
          { page: "schemes", label: "Schemes", icon: Building2 },
          { page: "profile", label: "Profile", icon: UserRound },
        ]
      : [
          { page: "dashboard", label: "Home", icon: LayoutDashboard },
          { page: "prices", label: "Prices", icon: TrendingUp },
          { page: "market", label: "Market", icon: Package },
          { page: "schemes", label: "Schemes", icon: Building2 },
          { page: "profile", label: "Profile", icon: UserRound },
        ];
    return (
      <nav className="mobile-tab-bar" aria-label="Quick navigation">
        {tabs.map(({ page: tabPage, label, icon: Icon }) => (
          <button key={tabPage} className={page === tabPage ? "active" : ""} aria-current={page === tabPage ? "page" : undefined} onClick={() => navigate(tabPage)}>
            <Icon size={19} /><span>{label}</span>
          </button>
        ))}
      </nav>
    );
  }

  function AuthModal({ mode, setMode, onClose, signIn }: { mode: "login" | "register"; setMode: (m: "login" | "register") => void; onClose: () => void; signIn: (r: Role) => void }) {
    const [role, setRole] = useState<Role>("farmer");
    const [name, setName] = useState("");
    const [email, setEmail] = useState(mode === "login" ? "ramesh@example.com" : "");
    const [password, setPassword] = useState(mode === "login" ? "demo123" : "");
    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function submit() {
      setError("");
      if (!email.trim() || !password) {
        setError("Enter your email and password.");
        return;
      }
      if (mode === "register" && !name.trim()) {
        setError("Enter your full name.");
        return;
      }
      setLoading(true);
      try {
        const result = mode === "login"
          ? await loginUser({ email: email.trim(), password })
          : await registerUser({ name: name.trim(), email: email.trim(), password, phone, role });
        localStorage.setItem("agriconnect-token", result.token);
        localStorage.setItem("agriconnect-user", JSON.stringify(result.user));
        signIn(result.user.role);
      } catch (apiError) {
        const message = apiError instanceof Error ? apiError.message : "";
        if (message.includes("Invalid email") || mode === "register" || message.includes("Failed to fetch")) {
          setError(message && !message.includes("Failed to fetch") ? message : "Backend is unavailable. Use demo sign-in to continue.");
        } else {
          setError(message);
        }
      } finally {
        setLoading(false);
      }
    }

    return (
      <div className="modal-backdrop" onMouseDown={onClose}>
        <div className="auth-modal" onMouseDown={(e) => e.stopPropagation()}>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
          <div className="auth-brand"><div className="brand-mark"><Leaf /></div><strong>AgriConnect</strong></div>
          <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
          <p>{mode === "login" ? "Sign in to manage your farming activity." : "Choose how you want to use AgriConnect."}</p>
          {mode === "register" && <div className="role-picker">
            <button className={role === "farmer" ? "active" : ""} onClick={() => setRole("farmer")}><Sprout /><span><strong>Farmer</strong><small>Grow & sell</small></span></button>
            <button className={role === "company" ? "active" : ""} onClick={() => setRole("company")}><Building2 /><span><strong>Company</strong><small>Source crops</small></span></button>
          </div>}
          {mode === "register" && <label>Full name<div className="input-wrap"><UserRound size={17} /><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" /></div></label>}
          <label>Email address<div className="input-wrap"><UserRound size={17} /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter email" /></div></label>
          {mode === "register" && <label>Phone number<div className="input-wrap"><input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" /></div></label>}
          <label>Password<div className="input-wrap"><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" /></div></label>
          {mode === "login" && <div className="auth-options"><label><input type="checkbox" defaultChecked /> Remember me</label><button>Forgot password?</button></div>}
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="btn primary auth-submit" onClick={submit} disabled={loading}>{loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"} <ChevronRight size={17} /></button>
          {mode === "login" && <button className="demo-signin" onClick={() => signIn(role)}>Continue as demo {role}</button>}
          <div className="auth-switch">{mode === "login" ? "New to AgriConnect?" : "Already have an account?"} <button onClick={() => setMode(mode === "login" ? "register" : "login")}>{mode === "login" ? "Create account" : "Sign in"}</button></div>
        </div>
      </div>
    );
  }

  function FarmerDashboard({ navigate }: { navigate: (p: Page) => void }) {
    return (
      <>
        <div className="welcome-row">
          <div><span className="eyebrow">Monday, 8 December</span><h1>Namaste, Ramesh 👋</h1><p>Here is what is happening across your farm today.</p></div>
          <button className="btn primary" onClick={() => navigate("market")}><Plus size={18} /> Add crop listing</button>
        </div>
        <div className="stats-grid">
          <StatCard icon={IndianRupee} label="Crop value estimate" value="₹1.84 lakh" detail="+8.2% this season" positive />
          <StatCard icon={MapPin} label="Registered land" value="4.8 acres" detail="Kalaburagi, Karnataka" />
          <StatCard icon={Package} label="Active listings" value="3" detail="2 buyer enquiries" />
          <StatCard icon={Bell} label="Unread alerts" value="5" detail="2 require attention" />
        </div>
        <div className="dashboard-grid">
          <section className="panel market-panel">
            <PanelHeader title="Red Gram price outlook" action="View market" onAction={() => navigate("prices")} />
            <div className="price-summary"><div><span>Current mandi price</span><strong>₹7,120</strong><small>/ quintal</small></div><div className="trend-badge"><ArrowUpRight size={15} /> 2.4%</div></div>
            <PriceChart />
            <div className="chart-source">Demo data · Kalaburagi APMC · Updated 8 Dec, 10:30 AM</div>
          </section>
          <section className="panel quick-panel">
            <PanelHeader title="Quick actions" />
            <div className="quick-actions">
              <QuickAction icon={Calculator} title="LAP calculator" text="Check EMI" page="loans" navigate={navigate} />
              <QuickAction icon={TrendingUp} title="Predict price" text="Next 7–30 days" page="prices" navigate={navigate} />
              <QuickAction icon={Building2} title="Find schemes" text="View recommendations" page="schemes" navigate={navigate} />
              <QuickAction icon={Users} title="Find buyers" text="Browse companies" page="market" navigate={navigate} />
            </div>
          </section>
        </div>
        <div className="dashboard-grid lower">
          <section className="panel"><PanelHeader title="Recommended schemes" action="View all" onAction={() => navigate("schemes")} />
            {schemes.slice(0, 3).map((scheme) => <SchemeRow key={scheme.id} scheme={scheme} />)}
          </section>
          <section className="panel"><PanelHeader title="Recent offers" action="Open market" onAction={() => navigate("market")} />
            <OfferRow company="AgriMart Foods" crop="Red Gram · 12 tonnes" price="₹7,280/q" />
            <OfferRow company="Kaveri Agri Co." crop="Maize · 8 tonnes" price="₹2,420/q" />
          </section>
        </div>
      </>
    );
  }

  function StatCard({ icon: Icon, label, value, detail, positive }: { icon: typeof IndianRupee; label: string; value: string; detail: string; positive?: boolean }) {
    return <div className="stat-card"><div className="stat-icon"><Icon size={20} /></div><div><span>{label}</span><strong>{value}</strong><small className={positive ? "positive" : ""}>{detail}</small></div></div>;
  }

  function PanelHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
    return <div className="panel-header"><h3>{title}</h3>{action && <button onClick={onAction}>{action} <ChevronRight size={15} /></button>}</div>;
  }

  function QuickAction({ icon: Icon, title, text, page, navigate }: { icon: typeof Calculator; title: string; text: string; page: Page; navigate: (p: Page) => void }) {
    return <button onClick={() => navigate(page)}><div><Icon size={19} /></div><span><strong>{title}</strong><small>{text}</small></span><ChevronRight size={16} /></button>;
  }

  function PriceChart() {
    return (
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={marketData} margin={{ top: 10, right: 5, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4f8f67" stopOpacity={0.28}/>
                <stop offset="95%" stopColor="#4f8f67" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="price" stroke="#24643d" strokeWidth={3} fill="url(#priceFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  }

  function SchemeRow({ scheme }: { scheme: (typeof schemes)[number] }) {
    return <div className="scheme-row"><div className="scheme-logo">{scheme.name.slice(0, 2)}</div><div><strong>{scheme.name}</strong><small>{scheme.benefit}</small></div><span className="eligible">Potential match</span></div>;
  }

  function OfferRow({ company, crop, price }: { company: string; crop: string; price: string }) {
    return <div className="offer-row"><div className="company-avatar"><Building2 size={18} /></div><div><strong>{company}</strong><small>{crop}</small></div><strong className="offer-price">{price}</strong></div>;
  }

  function LoanPage() {
    const [value, setValue] = useState(5000000);
    const [ltv, setLtv] = useState(50);
    const [rate, setRate] = useState(10);
    const [years, setYears] = useState(10);
    const [submitted, setSubmitted] = useState(false);
    const principal = value * ltv / 100;
    const r = rate / 12 / 100;
    const n = years * 12;
    const emi = r === 0 ? principal / n : principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    const total = emi * n;
    const interest = total - principal;

    async function sendEnquiry() {
      if (!localStorage.getItem("agriconnect-token")) {
        setSubmitted(true);
        return;
      }
      try {
        await createLoanEnquiry({ propertyValue: value, ltv, rate, tenureYears: years, estimatedLoan: principal, estimatedEmi: emi });
        setSubmitted(true);
      } catch {
        setSubmitted(true);
      }
    }

    return (
      <>
        <div className="page-heading"><div><span className="eyebrow">Agricultural finance</span><h1>Loan Against Property</h1><p>Estimate borrowing capacity using an eligible property. These are assumptions, not bank offers.</p></div></div>
        <div className="loan-layout">
          <section className="panel calculator">
            <PanelHeader title="Loan estimator" />
            <RangeField label="Property market value" prefix="₹" value={value} min={500000} max={10000000} step={50000} onChange={setValue} display={formatCurrency(value)} />
            <RangeField label="Loan-to-value (LTV)" suffix="%" value={ltv} min={20} max={70} step={5} onChange={setLtv} display={`${ltv}%`} />
            <RangeField label="Annual interest rate" suffix="%" value={rate} min={6} max={18} step={0.25} onChange={setRate} display={`${rate}%`} />
            <RangeField label="Repayment duration" suffix=" years" value={years} min={1} max={20} step={1} onChange={setYears} display={`${years} years`} />
          </section>
          <section className="loan-results">
            <div className="result-hero"><span>Estimated eligible amount</span><strong>{formatCurrency(principal)}</strong><small>Based on configurable {ltv}% LTV assumption</small></div>
            <div className="emi-card"><div><span>Monthly EMI</span><strong>{formatCurrency(emi)}</strong></div><WalletCards size={28} /></div>
            <div className="amount-breakdown">
              <div><span>Principal</span><strong>{formatCurrency(principal)}</strong></div>
              <div><span>Total interest</span><strong>{formatCurrency(interest)}</strong></div>
              <div><span>Total repayment</span><strong>{formatCurrency(total)}</strong></div>
            </div>
            <button className="btn primary full" onClick={sendEnquiry}>{submitted ? <><CheckCircle2 size={17} /> Enquiry submitted</> : <>Request lender information <Send size={17} /></>}</button>
            <div className="disclaimer"><ShieldCheck size={16} /><span>Actual approval, valuation, LTV and interest depend on the lending institution.</span></div>
          </section>
        </div>
      </>
    );
  }

  function RangeField({ label, prefix, suffix, value, min, max, step, onChange, display }: { label: string; prefix?: string; suffix?: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; display: string }) {
    const percent = (value - min) / (max - min) * 100;
    return <div className="range-field"><div className="range-label"><label>{label}</label><strong>{prefix}{display}{suffix}</strong></div><input type="range" value={value} min={min} max={max} step={step} onChange={(e) => onChange(Number(e.target.value))} style={{ background: `linear-gradient(to right, #2f7049 ${percent}%, #e3e8df ${percent}%)` }} /></div>;
  }

  function formatCurrency(value: number) {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
  }

  function PricesPage() {
    const [crop, setCrop] = useState("Red Gram");
    const [district, setDistrict] = useState("Kalaburagi");
    const [period, setPeriod] = useState("7 days");
    const [result, setResult] = useState(false);
    const [loading, setLoading] = useState(false);

    function predict() {
      setLoading(true);
      setResult(false);
      predictCrop({ crop, district, period })
        .catch(() => null)
        .finally(() => {
          window.setTimeout(() => { setLoading(false); setResult(true); }, 650);
        });
    }

    return (
      <>
        <div className="page-heading"><div><span className="eyebrow">AI crop price predictor</span><h1>Plan the right time to sell</h1><p>Compare mandi trends and review uncertainty ranges before making a decision.</p></div></div>
        <div className="prediction-layout">
          <section className="panel prediction-form">
            <PanelHeader title="Market details" />
            <label>Crop<select value={crop} onChange={(e) => setCrop(e.target.value)}>{cropOptions.map((c) => <option key={c}>{c}</option>)}</select></label>
            <label>Variety<input defaultValue="BRG-2" /></label>
            <div className="two-fields"><label>State<select defaultValue="Karnataka"><option>Karnataka</option><option>Maharashtra</option><option>Telangana</option></select></label><label>District<select value={district} onChange={(e) => setDistrict(e.target.value)}><option>Kalaburagi</option><option>Belagavi</option><option>Ballari</option></select></label></div>
            <label>Preferred mandi<select defaultValue="Kalaburagi APMC"><option>Kalaburagi APMC</option><option>Shahabad APMC</option><option>Sedam APMC</option></select></label>
            <label>Prediction period<div className="period-picker">{["7 days", "15 days", "30 days"].map((p) => <button key={p} className={period === p ? "active" : ""} onClick={() => setPeriod(p)}>{p}</button>)}</div></label>
            <button className="btn primary full" onClick={predict} disabled={loading}>{loading ? "Analysing market data…" : "Predict crop price"} <TrendingUp size={17} /></button>
            <div className="demo-note">Demonstration forecast · Live mandi model not connected</div>
          </section>
          <section className="panel prediction-result">
            {!result && !loading && <div className="empty-result"><div><TrendingUp size={30} /></div><h3>Ready for a forecast</h3><p>Select your crop and mandi, then review the demonstration outlook.</p></div>}
            {loading && <div className="empty-result"><div className="spinner" /><h3>Analysing historical trends</h3><p>Checking seasonality, demand and regional prices…</p></div>}
            {result && <><div className="forecast-head"><div><span>{crop} · {district}</span><h3>Expected in {period}</h3></div><span className="forecast-period"><ArrowUpRight size={15} /> +2.4%</span></div><div className="forecast-price"><span>Estimated price</span><strong>₹7,291 <small>/ quintal</small></strong></div><PriceChart /><div className="range-row"><span>Likely range</span><strong>₹7,080 – ₹7,460</strong><span>Moderate confidence</span></div><div className="ai-explanation"><MessageCircle size={17} /><p>Seasonal demand and recent Kalaburagi mandi prices indicate a moderate upward trend. Conditions may change with arrivals and rainfall.</p></div></>}
          </section>
        </div>
      </>
    );
  }

  function SchemesPage() {
    const [selected, setSelected] = useState<(typeof schemes)[number] | null>(null);
    const [checker, setChecker] = useState(false);
    const [checked, setChecked] = useState(false);
    return (
      <>
        <div className="page-heading with-action"><div><span className="eyebrow">Government benefits</span><h1>Government schemes for farmers</h1><p>Explore benefits, requirements and official application guidance.</p></div><button className="btn secondary" onClick={() => setChecker(true)}><CheckCircle2 size={17} /> Check eligibility</button></div>
        <div className="scheme-toolbar"><div className="search-box"><Search size={17} /><input placeholder="Search schemes" /></div><button className="filter-button">All schemes <ChevronRight size={14} /></button></div>
        <div className="scheme-grid">
          {schemes.map((scheme) => <article className="scheme-card" key={scheme.id}><div className="scheme-card-top"><div className="scheme-logo large">{scheme.name.slice(0, 2)}</div><span>{scheme.status}</span></div><h3>{scheme.fullName}</h3><p>{scheme.description}</p><div className="scheme-benefit"><span>Key benefit</span><strong>{scheme.benefit}</strong></div><button onClick={() => setSelected(scheme)}>View details <ChevronRight size={16} /></button></article>)}
        </div>
        {selected && <div className="modal-backdrop" onMouseDown={() => setSelected(null)}><div className="scheme-modal" onMouseDown={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)}><X size={18} /></button><div className="scheme-modal-head"><div className="scheme-logo large">{selected.name.slice(0, 2)}</div><div><span>{selected.department}</span><h2>{selected.fullName}</h2></div></div><div className="scheme-details-grid"><section><h3>Eligibility information</h3><ul><li>Eligible farmer category and landholding rules apply</li><li>Identity and bank account details are required</li><li>Check the official portal for current conditions</li></ul></section><section><h3>How to apply</h3><ol><li>Visit the official government portal</li><li>Complete identity and land verification</li><li>Submit required documents</li></ol></section></div><a className="btn primary full" href="https://pmkisan.gov.in" target="_blank" rel="noreferrer">Open official application portal <ArrowUpRight size={16} /></a></div></div>}
        {checker && <div className="modal-backdrop" onMouseDown={() => setChecker(false)}><div className="checker-modal" onMouseDown={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setChecker(false)}><X size={18} /></button><h2>Scheme eligibility checker</h2><p>This preliminary check is not official eligibility approval.</p>{!checked ? <><label>Do you own or cultivate registered agricultural land?<select><option>Yes</option><option>No</option></select></label><label>Do you have an active bank account linked to Aadhaar?<select><option>Yes</option><option>Not yet</option></select></label><label>Are you cultivating an eligible notified crop?<select><option>Yes</option><option>Not sure</option></select></label><button className="btn primary full" onClick={() => setChecked(true)}>Check eligibility</button></> : <div className="eligibility-result"><CheckCircle2 size={34} /><h3>Potentially eligible</h3><p>Based on your answers, PM-KISAN and PMFBY may be relevant. Verify all documents and conditions on the official portals.</p><button className="btn secondary full" onClick={() => setChecked(false)}>Check again</button></div>}</div></div>}
      </>
    );
  }

  function MarketPage({ role }: { role: Role }) {
    const [crop, setCrop] = useState("");
    const [district, setDistrict] = useState("");
    const [listings, setListings] = useState(listingsSeed);
    const [composer, setComposer] = useState(false);
    const [offerSent, setOfferSent] = useState(false);
    const filtered = useMemo(() => listings.filter((x) => (!crop || x.crop.toLowerCase().includes(crop.toLowerCase())) && (!district || x.district.toLowerCase().includes(district.toLowerCase()))), [crop, district, listings]);

    async function addListing() {
      const newListing = { id: String(Date.now()), crop: "Wheat", variety: "Local", quantity: "5 tonnes", district: "Kalaburagi", expectedPrice: 2600, grade: "Grade A", availability: "18 Dec 2026", status: "Active" };
      try {
        if (localStorage.getItem("agriconnect-token")) await createListing(newListing);
      } catch {
        // Keep the local demo usable if the optional backend is not deployed.
      }
      setListings((items) => [newListing, ...items]);
      setComposer(false);
    }

    return (
      <>
        <div className="page-heading with-action"><div><span className="eyebrow">Direct market</span><h1>{role === "company" ? "Source crops directly" : "Find buyers for your harvest"}</h1><p>{role === "company" ? "Discover verified farmer listings and submit transparent offers." : "Publish listings and manage enquiries without middlemen."}</p></div>{role === "farmer" && <button className="btn primary" onClick={() => setComposer(true)}><Plus size={17} /> New listing</button>}</div>
        <div className="market-toolbar"><div className="search-box"><Search size={17} /><input value={crop} onChange={(e) => setCrop(e.target.value)} placeholder="Search crop or variety" /></div><div className="search-box district"><MapPin size={17} /><input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="District" /></div><button className="filter-button">All grades <ChevronRight size={14} /></button></div>
        <div className="listing-grid">
          {filtered.map((listing) => <article className="listing-card" key={listing.id}><div className="listing-image"><div className="crop-illustration"><Sprout size={44} /></div><span>{listing.status}</span></div><div className="listing-body"><div className="listing-title"><h3>{listing.crop}</h3><strong>₹{listing.expectedPrice.toLocaleString("en-IN")}<small>/ quintal</small></strong></div><div className="listing-meta"><span>{listing.variety}</span><span>{listing.grade}</span></div><div className="listing-details"><span><Package size={15} /> {listing.quantity}</span><span><MapPin size={15} /> {listing.district}</span></div><div className="listing-foot"><span>Available {listing.availability}</span>{role === "company" ? <button onClick={() => setOfferSent(true)}>{offerSent ? "Offer sent" : "Make offer"} <ChevronRight size={14} /></button> : <button>Manage <ChevronRight size={14} /></button>}</div></div></article>)}
        </div>
        {composer && <div className="modal-backdrop" onMouseDown={() => setComposer(false)}><div className="listing-modal" onMouseDown={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setComposer(false)}><X size={18} /></button><h2>Create crop listing</h2><div className="two-fields"><label>Crop<select defaultValue="Wheat"><option>Wheat</option>{cropOptions.map((c) => <option key={c}>{c}</option>)}</select></label><label>Variety<input defaultValue="Local" /></label></div><div className="two-fields"><label>Quantity<input defaultValue="5 tonnes" /></label><label>Expected price (₹/quintal)<input type="number" defaultValue="2600" /></label></div><label>District<input defaultValue="Kalaburagi" /></label><label>Availability date<input type="date" defaultValue="2026-12-18" /></label><button className="btn primary full" onClick={addListing}>Publish listing <Send size={16} /></button></div></div>}
      </>
    );
  }

  function AssistantPage() {
    return (
      <>
        <div className="page-heading"><div><span className="eyebrow">AgriConnect intelligence</span><h1>AI Agriculture Assistant</h1><p>Ask questions in English or Kannada about schemes, loans and market signals.</p></div></div>
        <AssistantPanel embedded />
      </>
    );
  }

  function AssistantPanel({ onClose, embedded = false }: { onClose?: () => void; embedded?: boolean }) {
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([{ role: "ai", text: "Namaste! I can help you understand schemes, calculate finance, or read crop price forecasts." }]);
    function send() {
      if (!message.trim()) return;
      const text = message.trim();
      setMessages((m) => [...m, { role: "user", text }, { role: "ai", text: "This is a reliable demo response. For PM-KISAN, please verify current eligibility and application details on the official government portal." }]);
      setMessage("");
    }
    return (
      <div className={embedded ? "assistant-embedded" : "assistant-panel"}>
        {!embedded && <div className="assistant-panel-head"><div><div className="ai-avatar"><Leaf size={18} /></div><div><strong>AgriConnect AI</strong><small>Online · Farmer assistant</small></div></div><button onClick={onClose}><X size={18} /></button></div>}
        <div className="chat-messages">{messages.map((m, i) => <div key={i} className={`chat-message ${m.role}`}>{m.role === "ai" && <div className="ai-avatar small"><Leaf size={13} /></div>}<p>{m.text}</p></div>)}</div>
        {embedded && <div className="suggestion-row"><button onClick={() => setMessage("Explain PM-KISAN eligibility")}>PM-KISAN eligibility</button><button onClick={() => setMessage("How is EMI calculated?")}>Explain LAP EMI</button><button onClick={() => setMessage("Is Red Gram price likely to rise?")}>Red Gram outlook</button></div>}
        <div className="chat-input"><input value={message} onChange={(e) => setMessage(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask about schemes, loans or crops…" /><button onClick={send}><Send size={17} /></button></div>
      </div>
    );
  }

  function ProfilePage({ role }: { role: Role }) {
    return (
      <>
        <div className="page-heading"><div><span className="eyebrow">Account</span><h1>My profile</h1><p>Keep your agricultural and contact details up to date.</p></div></div>
        <div className="profile-layout"><section className="panel profile-card"><div className="profile-avatar">RK</div><h2>Ramesh Kumar</h2><span>{role === "farmer" ? "Registered farmer" : role === "company" ? "Company representative" : "Administrator"}</span><div className="profile-meta"><div><MapPin size={16} /><span>Kalaburagi, Karnataka</span></div><div><Leaf size={16} /><span>Red Gram, Cotton, Maize</span></div></div></section><section className="panel profile-form"><PanelHeader title="Personal and farm details" /><div className="two-fields"><label>Full name<input defaultValue="Ramesh Kumar" /></label><label>Phone number<input defaultValue="+91 98765 43210" /></label></div><div className="two-fields"><label>State<select defaultValue="Karnataka"><option>Karnataka</option><option>Maharashtra</option></select></label><label>District<select defaultValue="Kalaburagi"><option>Kalaburagi</option><option>Belagavi</option></select></label></div><div className="two-fields"><label>Landholding<input defaultValue="4.8 acres" /></label><label>Primary crop<select defaultValue="Red Gram"><option>Red Gram</option>{cropOptions.map((c) => <option key={c}>{c}</option>)}</select></label></div><button className="btn primary">Save profile <CheckCircle2 size={16} /></button></section></div>
      </>
    );
  }

  function AdminPage() {
    return (
      <>
        <div className="welcome-row"><div><span className="eyebrow">Platform administration</span><h1>Good morning, Administrator</h1><p>Monitor activity and maintain trusted marketplace information.</p></div><button className="btn secondary"><Download size={17} /> Export report</button></div>
        <div className="stats-grid">
          <StatCard icon={Users} label="Registered farmers" value="12,584" detail="+126 this month" positive />
          <StatCard icon={Building2} label="Verified companies" value="482" detail="18 pending review" />
          <StatCard icon={Package} label="Active listings" value="1,247" detail="+84 this week" positive />
          <StatCard icon={CreditCard} label="Loan enquiries" value="368" detail="42 new" />
        </div>
        <div className="dashboard-grid">
          <section className="panel"><PanelHeader title="Platform activity" action="View log" /><div className="activity-chart"><BarChart3 size={30} /><div className="bar-row"><span /><span /><span /><span /><span /><span /><span /></div></div></section>
          <section className="panel"><PanelHeader title="Company verification" action="Review all" /><VerificationRow name="GreenFields Foods" category="Food processor" /><VerificationRow name="Deccan Grain Supply" category="Wholesaler" /><VerificationRow name="Namma Agri Logistics" category="Logistics" /></section>
        </div>
      </>
    );
  }

  function VerificationRow({ name, category }: { name: string; category: string }) {
    return <div className="verification-row"><div className="company-avatar"><Building2 size={17} /></div><div><strong>{name}</strong><small>{category}</small></div><button>Review</button></div>;
  }

  return (
    <div className="dashboard-shell">
      {mobileNav && <button className="drawer-backdrop" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
      <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
        <div className="sidebar-brand-row">
          <div className="brand" onClick={() => navigate("home")}><div className="brand-mark"><Leaf /></div><span>Agri<em>Connect</em></span></div>
          <button className="drawer-close" aria-label="Close navigation" onClick={() => setMobileNav(false)}><X size={20} /></button>
        </div>
        <nav>
          {role === "admin" ? (
            <>
              <NavButton page="admin" label="Admin overview" icon={LayoutDashboard} current={page} navigate={navigate} />
              <NavButton page="schemes" label="Manage schemes" icon={Building2} current={page} navigate={navigate} />
              <NavButton page="market" label="Listings & reports" icon={Package} current={page} navigate={navigate} />
            </>
          ) : (
            navItems.map((item) => <NavButton key={item.id} page={item.id} label={item.label} icon={item.icon} current={page} navigate={navigate} />)
          )}
          {role !== "admin" && <NavButton page="assistant" label="AI Assistant" icon={MessageCircle} current={page} navigate={navigate} />}
        </nav>
        <div className="sidebar-bottom">
          <NavButton page="profile" label="My profile" icon={UserRound} current={page} navigate={navigate} />
          <button className="nav-button" onClick={() => { setSignedIn(false); navigate("home"); }}>
            <LogOut size={19} /><span>Log out</span>
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <Header page={page} navigate={navigate} role={role} language={language} setLanguage={setLanguage}
          notificationsOpen={notificationsOpen} setNotificationsOpen={setNotificationsOpen}
          signedIn={signedIn} setAuthOpen={setAuthOpen} setAuthMode={setAuthMode} setChatOpen={setChatOpen}
          compact mobileNav={mobileNav} setMobileNav={setMobileNav} />
        <main className="dashboard-content">
          {page === "dashboard" && <FarmerDashboard navigate={navigate} />}
          {page === "loans" && <LoanPage />}
          {page === "prices" && <PricesPage />}
          {page === "schemes" && <SchemesPage />}
          {page === "market" && <MarketPage role={role} />}
          {page === "assistant" && <AssistantPage />}
          {page === "profile" && <ProfilePage role={role} />}
          {page === "admin" && <AdminPage />}
        </main>
      </div>
      <MobileTabBar page={page} role={role} navigate={navigate} />
      {chatOpen && <AssistantPanel onClose={() => setChatOpen(false)} />}
    </div>
  );
}
