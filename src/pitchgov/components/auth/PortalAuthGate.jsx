import React, { useState, useId } from 'react';
import {
  Rocket,
  Building2,
  ArrowLeft,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  UserPlus,
  LogIn,
  Sparkles,
  Plus,
} from 'lucide-react';
import PitchgovLogo from '../ui/PitchgovLogo';
import IdeaPitchFields from '../ui/IdeaPitchFields';
import {
  loginAsStartup,
  loginAsDemoStartup,
  loginAsGovernment,
  registerStartupAccount,
  preparePdfAttachment,
  parsePitchVideoInfo,
} from '../../services/pitchgovStore';
import '../sections/IdeaSubmissionSection.css';
import './PortalAuthGate.css';

const TECH_OPTIONS = [
  'AI/ML',
  'Computer Vision',
  'IoT Sensors',
  'LoRaWAN Mesh',
  'Cloud / AWS',
  'Edge AI',
  'Data Analytics',
  'Mobile App',
  'Blockchain / Audit',
  'Robotics / Drones',
];

const STAGE_OPTIONS = [
  'Idea / Concept',
  'Prototype',
  'MVP Ready',
  'Pilot Ready',
  'Revenue / Scaling',
];

const GOV_DEPARTMENTS = [
  'Ministry of Urban Development',
  'Municipal Innovation Department',
  'Jal Jeevan Mission Cell',
  'Dept of Agriculture & Farmers Welfare',
  'National Health Authority',
  'Ministry of Electronics & IT (MeitY)',
];

export default function PortalAuthGate({
  initialRole = 'startup',
  initialMode = 'register',
  existingSession = null,
  onResumeSession,
  onBackToLanding,
  onAuthenticated,
}) {
  const uid = useId();
  const [role, setRole] = useState(initialRole); // 'startup' | 'government'
  const [startupMode, setStartupMode] = useState(initialMode); // 'login' | 'register'
  const [error, setError] = useState('');

  // Startup Sign-In State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);

  // Government Sign-In State
  const [govDepartment, setGovDepartment] = useState(GOV_DEPARTMENTS[0]);
  const [govOfficerName, setGovOfficerName] = useState('');
  const [govEmail, setGovEmail] = useState('');
  const [govPassword, setGovPassword] = useState('');
  const [showGovPw, setShowGovPw] = useState(false);

  // Startup Registration State
  const [reg, setReg] = useState({
    founderName: '',
    email: '',
    phone: '',
    password: '',
    brandName: '',
    legalName: '',
    entityType: 'Private Limited',
    dpiitNumber: '',
    cinOrUdyam: '',
    founded: '2025',
    location: '',
    website: '',
    sector: 'Environment & Smart Waste',
    stage: 'MVP Ready',
    teamSize: '1-5',
    tagline: '',
  });
  const [showRegPw, setShowRegPw] = useState(false);
  const [selectedTech, setSelectedTech] = useState(['AI/ML', 'Cloud / AWS']);
  const [customTech, setCustomTech] = useState('');

  // Initial Idea PDF + Pitch Video during Startup Registration
  const [includeInitialIdea, setIncludeInitialIdea] = useState(true);
  const [ideaValues, setIdeaValues] = useState({
    targetChallengeId: 'gov-ch-01',
    customChallengeTitle: '',
    ideaTitle: '',
    requestedGrant: '₹25 Lakhs',
    pilotDuration: '6 Months',
    executiveSummary: '',
    pitchVideoUrl: '',
    prototypeUrl: '',
  });
  const [pdfDocument, setPdfDocument] = useState(null);
  const [pendingSubmissionId] = useState(() => `gov-sub-${Date.now()}`);

  const handleRegField = (key) => (e) => {
    setError('');
    setReg((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const toggleTechTag = (tag) => {
    setSelectedTech((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const addCustomTechTag = () => {
    const cleaned = customTech.trim();
    if (!cleaned) return;
    if (!selectedTech.includes(cleaned)) {
      setSelectedTech((prev) => [...prev, cleaned]);
    }
    setCustomTech('');
  };

  const handleSelectPdf = async (file) => {
    setError('');
    try {
      const prepared = await preparePdfAttachment(file, pendingSubmissionId);
      setPdfDocument(prepared);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStartupLoginSubmit = (e) => {
    e.preventDefault();
    setError('');
    try {
      loginAsStartup({ email: loginEmail, password: loginPassword });
      onAuthenticated('startup');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDemoStartupLogin = () => {
    setError('');
    loginAsDemoStartup();
    onAuthenticated('startup');
  };

  const handleGovLoginSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!govEmail.trim() || !govOfficerName.trim()) {
      setError('Please enter your Officer Name and official email address.');
      return;
    }
    loginAsGovernment({
      email: govEmail,
      department: govDepartment,
      officerName: govOfficerName,
    });
    onAuthenticated('government');
  };

  const handleDemoGovLogin = () => {
    setError('');
    loginAsGovernment({
      email: 'rajesh.kumar@mohua.gov.in',
      department: 'Ministry of Urban Development',
      officerName: 'Dr. Rajesh Kumar',
    });
    onAuthenticated('government');
  };

  const handleStartupRegisterSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (includeInitialIdea) {
      if (!pdfDocument) {
        setError('Please upload your Idea Proposal / Pitch Deck PDF before submitting to Government.');
        return;
      }
      const videoInfo = parsePitchVideoInfo(ideaValues.pitchVideoUrl);
      if (!videoInfo.isValid) {
        setError('Please enter a valid http/https Pitching Video Link (YouTube, Loom, Vimeo, or Drive).');
        return;
      }
    }

    try {
      registerStartupAccount({
        ...reg,
        technologies: selectedTech,
        initialSubmission: includeInitialIdea
          ? {
              submissionId: pendingSubmissionId,
              ...ideaValues,
              pdfDocument,
            }
          : null,
      });
      onAuthenticated('startup');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="pitchgov-app">
      <div className="auth-gate-page">
        {/* Top Bar */}
        <header className="auth-gate-topbar">
          <PitchgovLogo size="medium" showTagline />
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            {existingSession && onResumeSession && (
              <button
                type="button"
                className="btn-primary"
                onClick={onResumeSession}
                style={{ padding: '0.6rem 1.1rem', fontSize: '0.84rem' }}
              >
                <span>Resume ({existingSession.displayName})</span>
              </button>
            )}
            {onBackToLanding && (
              <button
                type="button"
                className="btn-secondary"
                onClick={onBackToLanding}
                style={{ padding: '0.6rem 1.2rem', fontSize: '0.88rem' }}
              >
                <ArrowLeft size={16} />
                <span>Back to Landing</span>
              </button>
            )}
          </div>
        </header>

        <main className="auth-gate-container">
          <div className="auth-header-block">
            <span className="badge-pill badge-purple" style={{ alignSelf: 'flex-start' }}>
              <ShieldCheck size={14} />
              <span>DUAL-PORTAL ACCESS &amp; STARTUP ONBOARDING</span>
            </span>
            <h1 className="auth-title">
              Choose your PitchGov workspace.
            </h1>
            <p className="auth-subtitle">
              Sign in as a <strong>Startup Builder</strong> or <strong>Government Official</strong>, or create a full Startup account with your entity credentials, Idea PDF, and Pitching Video sent directly to government evaluators.
            </p>
          </div>

          {/* Two Login Type Options */}
          <div className="role-selector-grid" role="tablist" aria-label="Account Role">
            <button
              type="button"
              role="tab"
              aria-selected={role === 'startup'}
              className={`role-card-btn ${role === 'startup' ? 'active' : ''}`}
              onClick={() => {
                setRole('startup');
                setError('');
              }}
            >
              <div className="role-card-icon">
                <Rocket size={22} />
              </div>
              <div>
                <div className="role-card-title">Startup Builder Portal</div>
                <div className="role-card-desc">
                  Create your startup account, upload Idea PDFs, attach pitching video links, and track 6-stage government evaluations.
                </div>
              </div>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={role === 'government'}
              className={`role-card-btn ${role === 'government' ? 'active' : ''}`}
              onClick={() => {
                setRole('government');
                setError('');
              }}
            >
              <div className="role-card-icon">
                <Building2 size={22} />
              </div>
              <div>
                <div className="role-card-title">Government Official Portal</div>
                <div className="role-card-desc">
                  Command center for ministries &amp; smart city cells to review startup PDFs, watch founder pitch videos, and approve pilot grants.
                </div>
              </div>
            </button>
          </div>

          {error && (
            <div className="idea-error-banner" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          {/* ==================== STARTUP BUILDER FLOW ==================== */}
          {role === 'startup' && (
            <section className="auth-surface-card" aria-label="Startup Builder Authentication">
              <div className="auth-mode-tabs">
                <button
                  type="button"
                  className={`auth-mode-tab ${startupMode === 'login' ? 'active' : ''}`}
                  onClick={() => {
                    setStartupMode('login');
                    setError('');
                  }}
                >
                  Sign In as Startup Builder
                </button>
                <button
                  type="button"
                  className={`auth-mode-tab ${startupMode === 'register' ? 'active' : ''}`}
                  onClick={() => {
                    setStartupMode('register');
                    setError('');
                  }}
                >
                  Create Startup Account
                </button>
              </div>

              {startupMode === 'login' ? (
                <div>
                  <form method="POST" onSubmit={handleStartupLoginSubmit} aria-labelledby={`${uid}-st-login-h`}>
                    <h2 id={`${uid}-st-login-h`} style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '0.35rem' }}>
                      Startup Builder Sign In
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
                      Access your matched government tenders, submit new idea PDFs, and monitor live review stages.
                    </p>

                    <div className="idea-form-grid">
                      <div className="pg-field">
                        <label className="pg-label" htmlFor={`${uid}-login-email`}>
                          Work Email Address <span className="pg-req-mark" aria-hidden="true">*</span>
                        </label>
                        <input
                          id={`${uid}-login-email`}
                          name="email"
                          type="email"
                          autoComplete="username"
                          spellCheck="false"
                          autoCapitalize="none"
                          autoCorrect="off"
                          className="pg-input"
                          placeholder="founder@yourstartup.in"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          required
                        />
                      </div>

                      <div className="pg-field">
                        <label className="pg-label" htmlFor={`${uid}-login-pw`}>
                          Password <span className="pg-req-mark" aria-hidden="true">*</span>
                        </label>
                        <div className="password-input-wrap">
                          <input
                            id={`${uid}-login-pw`}
                            name="password"
                            type={showLoginPw ? 'text' : 'password'}
                            autoComplete="current-password"
                            className="pg-input"
                            style={{ paddingRight: '4.8rem' }}
                            placeholder="Enter your password"
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            required
                          />
                          <button
                            type="button"
                            className="password-toggle-btn"
                            aria-pressed={showLoginPw}
                            aria-label={showLoginPw ? 'Hide password' : 'Show password'}
                            onClick={() => setShowLoginPw((v) => !v)}
                          >
                            {showLoginPw ? <EyeOff size={15} /> : <Eye size={15} />}
                            <span>{showLoginPw ? 'Hide' : 'Show'}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="idea-submit-footer">
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setStartupMode('register')}
                      >
                        <UserPlus size={16} />
                        <span>New here? Create Startup Account</span>
                      </button>

                      <button type="submit" className="btn-primary">
                        <LogIn size={16} />
                        <span>Sign In to Startup Dashboard</span>
                      </button>
                    </div>
                  </form>

                  <div className="demo-callout-bar">
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-body)' }}>
                      <strong>Testing / Evaluator Demo:</strong> Jump directly into the pre-populated <strong>EcoTech</strong> startup workspace (`founder@ecotech.in`).
                    </div>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={handleDemoStartupLogin}
                      style={{ padding: '0.6rem 1.15rem', fontSize: '0.85rem' }}
                    >
                      <Sparkles size={15} color="var(--purple-deep)" />
                      <span>Continue as Demo Startup</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* ==================== CREATE STARTUP ACCOUNT PAGE ==================== */
                <form method="POST" onSubmit={handleStartupRegisterSubmit} aria-labelledby={`${uid}-reg-h`}>
                  <h2 id={`${uid}-reg-h`} style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.35rem' }}>
                    Create Startup Builder Account
                  </h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1.75rem' }}>
                    Complete your founder credentials, statutory startup registration details, and optionally attach your first Idea PDF + Pitching Video straight to the Government portal.
                  </p>

                  {/* 1. Founder & Account Credentials */}
                  <fieldset className="pg-fieldset">
                    <legend className="pg-legend">01 // Founder &amp; Account Credentials</legend>
                    <div className="idea-form-grid">
                      <div className="pg-field">
                        <label className="pg-label" htmlFor={`${uid}-founder-name`}>
                          Founder / Authorized Rep Full Name <span className="pg-req-mark" aria-hidden="true">*</span>
                        </label>
                        <input
                          id={`${uid}-founder-name`}
                          name="founderName"
                          type="text"
                          autoComplete="name"
                          className="pg-input"
                          placeholder="e.g., Parnavo Goswami"
                          value={reg.founderName}
                          onChange={handleRegField('founderName')}
                          required
                        />
                      </div>

                      <div className="pg-field">
                        <label className="pg-label" htmlFor={`${uid}-reg-email`}>
                          Official Work Email <span className="pg-req-mark" aria-hidden="true">*</span>
                        </label>
                        <input
                          id={`${uid}-reg-email`}
                          name="email"
                          type="email"
                          autoComplete="username"
                          spellCheck="false"
                          autoCapitalize="none"
                          autoCorrect="off"
                          className="pg-input"
                          placeholder="founder@startup.in"
                          value={reg.email}
                          onChange={handleRegField('email')}
                          required
                        />
                      </div>

                      <div className="pg-field">
                        <label className="pg-label" htmlFor={`${uid}-reg-phone`}>
                          Mobile Number <span className="pg-req-mark" aria-hidden="true">*</span>
                        </label>
                        <input
                          id={`${uid}-reg-phone`}
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          className="pg-input"
                          placeholder="+91 98765 43210"
                          value={reg.phone}
                          onChange={handleRegField('phone')}
                          required
                        />
                      </div>

                      <div className="pg-field">
                        <label className="pg-label" htmlFor={`${uid}-reg-pw`}>
                          Create Password <span className="pg-req-mark" aria-hidden="true">*</span>
                        </label>
                        <span id={`${uid}-pw-hint`} className="pg-hint">
                          Minimum 8 characters (AWS Cognito-ready).
                        </span>
                        <div className="password-input-wrap">
                          <input
                            id={`${uid}-reg-pw`}
                            name="new-password"
                            type={showRegPw ? 'text' : 'password'}
                            autoComplete="new-password"
                            minLength={8}
                            aria-describedby={`${uid}-pw-hint`}
                            className="pg-input"
                            style={{ paddingRight: '4.8rem' }}
                            placeholder="At least 8 characters"
                            value={reg.password}
                            onChange={handleRegField('password')}
                            required
                          />
                          <button
                            type="button"
                            className="password-toggle-btn"
                            aria-pressed={showRegPw}
                            aria-label={showRegPw ? 'Hide password' : 'Show password'}
                            onClick={() => setShowRegPw((v) => !v)}
                          >
                            {showRegPw ? <EyeOff size={15} /> : <Eye size={15} />}
                            <span>{showRegPw ? 'Hide' : 'Show'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </fieldset>

                  {/* 2. Startup Entity & Compliance Details */}
                  <fieldset className="pg-fieldset">
                    <legend className="pg-legend">02 // Startup Entity &amp; Compliance Registration</legend>
                    <div className="idea-form-grid">
                      <div className="pg-field">
                        <label className="pg-label" htmlFor={`${uid}-brand`}>
                          Startup Brand / Display Name <span className="pg-req-mark" aria-hidden="true">*</span>
                        </label>
                        <input
                          id={`${uid}-brand`}
                          name="brandName"
                          type="text"
                          autoComplete="organization"
                          className="pg-input"
                          placeholder="e.g., AquaMesh"
                          value={reg.brandName}
                          onChange={handleRegField('brandName')}
                          required
                        />
                      </div>

                      <div className="pg-field">
                        <label className="pg-label" htmlFor={`${uid}-legal`}>
                          Registered Legal Entity Name <span className="pg-req-mark" aria-hidden="true">*</span>
                        </label>
                        <input
                          id={`${uid}-legal`}
                          name="legalName"
                          type="text"
                          className="pg-input"
                          placeholder="e.g., AquaMesh Telemetry Pvt Ltd"
                          value={reg.legalName}
                          onChange={handleRegField('legalName')}
                          required
                        />
                      </div>

                      <div className="pg-field">
                        <label className="pg-label" htmlFor={`${uid}-entity-type`}>
                          Incorporation / Entity Type <span className="pg-req-mark" aria-hidden="true">*</span>
                        </label>
                        <select
                          id={`${uid}-entity-type`}
                          name="entityType"
                          className="pg-select"
                          value={reg.entityType}
                          onChange={handleRegField('entityType')}
                          required
                        >
                          <option value="Private Limited">Private Limited Company (Pvt Ltd)</option>
                          <option value="LLP">Limited Liability Partnership (LLP)</option>
                          <option value="One Person Company (OPC)">One Person Company (OPC)</option>
                          <option value="Partnership">Registered Partnership Firm</option>
                          <option value="Early-Stage Team (Pre-Incorporation)">Early-Stage Builder Team (Pre-Incorporation)</option>
                        </select>
                      </div>

                      <div className="pg-field">
                        <label className="pg-label" htmlFor={`${uid}-dpiit`}>
                          DPIIT / Startup India Recognition No.
                        </label>
                        <input
                          id={`${uid}-dpiit`}
                          name="dpiitNumber"
                          type="text"
                          spellCheck="false"
                          autoCapitalize="characters"
                          className="pg-input"
                          placeholder="e.g., DIPP148290 (if registered)"
                          value={reg.dpiitNumber}
                          onChange={handleRegField('dpiitNumber')}
                        />
                      </div>

                      <div className="pg-field">
                        <label className="pg-label" htmlFor={`${uid}-cin`}>
                          CIN / LLPIN / Udyam MSME Registration No.
                        </label>
                        <input
                          id={`${uid}-cin`}
                          name="cinOrUdyam"
                          type="text"
                          spellCheck="false"
                          autoCapitalize="characters"
                          className="pg-input"
                          placeholder="e.g., U72900KA2025PTC000123 or UDYAM-..."
                          value={reg.cinOrUdyam}
                          onChange={handleRegField('cinOrUdyam')}
                        />
                      </div>

                      <div className="pg-field">
                        <label className="pg-label" htmlFor={`${uid}-location`}>
                          Headquarters (City &amp; State) <span className="pg-req-mark" aria-hidden="true">*</span>
                        </label>
                        <input
                          id={`${uid}-location`}
                          name="location"
                          type="text"
                          className="pg-input"
                          placeholder="e.g., Bengaluru, Karnataka"
                          value={reg.location}
                          onChange={handleRegField('location')}
                          required
                        />
                      </div>

                      <div className="pg-field">
                        <label className="pg-label" htmlFor={`${uid}-founded`}>
                          Year Founded
                        </label>
                        <input
                          id={`${uid}-founded`}
                          name="founded"
                          type="text"
                          inputMode="numeric"
                          pattern="\d{4}"
                          className="pg-input"
                          placeholder="2025"
                          value={reg.founded}
                          onChange={handleRegField('founded')}
                        />
                      </div>

                      <div className="pg-field">
                        <label className="pg-label" htmlFor={`${uid}-website`}>
                          Website or LinkedIn Company URL
                        </label>
                        <input
                          id={`${uid}-website`}
                          name="website"
                          type="url"
                          inputMode="url"
                          spellCheck="false"
                          autoCapitalize="none"
                          autoCorrect="off"
                          className="pg-input"
                          placeholder="https://yourstartup.in"
                          value={reg.website}
                          onChange={handleRegField('website')}
                        />
                      </div>
                    </div>
                  </fieldset>

                  {/* 3. Capabilities & Readiness */}
                  <fieldset className="pg-fieldset">
                    <legend className="pg-legend">03 // Domain, Stage &amp; Technical Capabilities</legend>
                    <div className="idea-form-grid">
                      <div className="pg-field">
                        <label className="pg-label" htmlFor={`${uid}-sector`}>
                          Primary Public Sector Domain <span className="pg-req-mark" aria-hidden="true">*</span>
                        </label>
                        <select
                          id={`${uid}-sector`}
                          name="sector"
                          className="pg-select"
                          value={reg.sector}
                          onChange={handleRegField('sector')}
                          required
                        >
                          <option value="Environment & Smart Waste">Environment &amp; Smart Waste</option>
                          <option value="Water & Sanitation">Water &amp; Sanitation (Jal Jeevan)</option>
                          <option value="AgriTech">AgriTech &amp; Rural Welfare</option>
                          <option value="Healthcare GovTech">Healthcare GovTech (ABDM/NHA)</option>
                          <option value="Clean Energy & Mobility">Clean Energy &amp; Urban Mobility</option>
                          <option value="Civic AI & Digital Governance">Civic AI &amp; Digital Governance</option>
                        </select>
                      </div>

                      <div className="pg-field">
                        <label className="pg-label" htmlFor={`${uid}-team`}>
                          Team Size
                        </label>
                        <select
                          id={`${uid}-team`}
                          name="teamSize"
                          className="pg-select"
                          value={reg.teamSize}
                          onChange={handleRegField('teamSize')}
                        >
                          <option value="1-5">1–5 Builders</option>
                          <option value="6-15">6–15 Team Members</option>
                          <option value="16-50">16–50 Team Members</option>
                          <option value="50+">50+ Scale-up</option>
                        </select>
                      </div>

                      <div className="pg-field pg-field-full">
                        <span className="pg-label">
                          Current Product / TRL Stage <span className="pg-req-mark" aria-hidden="true">*</span>
                        </span>
                        <div className="stage-radio-group" role="radiogroup" aria-label="Startup readiness stage">
                          {STAGE_OPTIONS.map((stg) => (
                            <label key={stg} className="stage-radio-pill">
                              <input
                                type="radio"
                                name="stage"
                                value={stg}
                                checked={reg.stage === stg}
                                onChange={handleRegField('stage')}
                              />
                              <span>{stg}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="pg-field pg-field-full">
                        <span className="pg-label">
                          Core Technologies &amp; Capabilities (used for AI Tender Matching)
                        </span>
                        <div className="tech-tags-selector">
                          {TECH_OPTIONS.map((tag) => (
                            <button
                              key={tag}
                              type="button"
                              className={`tech-chip-btn ${selectedTech.includes(tag) ? 'selected' : ''}`}
                              onClick={() => toggleTechTag(tag)}
                            >
                              {tag}
                            </button>
                          ))}
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                          <input
                            type="text"
                            className="pg-input"
                            style={{ maxWidth: '300px', minHeight: '42px' }}
                            placeholder="Add custom skill (e.g., PyTorch, GIS)"
                            value={customTech}
                            onChange={(e) => setCustomTech(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addCustomTechTag();
                              }
                            }}
                          />
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={addCustomTechTag}
                            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                          >
                            <Plus size={15} />
                            <span>Add Tag</span>
                          </button>
                        </div>
                      </div>

                      <div className="pg-field pg-field-full">
                        <label className="pg-label" htmlFor={`${uid}-tagline`}>
                          One-Line Startup Pitch / Value Proposition <span className="pg-req-mark" aria-hidden="true">*</span>
                        </label>
                        <input
                          id={`${uid}-tagline`}
                          name="tagline"
                          type="text"
                          className="pg-input"
                          placeholder="e.g., Low-power LoRaWAN water quality sensors with predictive contamination alerts for rural grids."
                          value={reg.tagline}
                          onChange={handleRegField('tagline')}
                          required
                        />
                      </div>
                    </div>
                  </fieldset>

                  {/* 4. Initial Idea Submission (PDF + Pitching Video Link) */}
                  <fieldset className="pg-fieldset">
                    <legend className="pg-legend">04 // Idea Submission (PDF + Pitching Video to Government)</legend>
                    <label className="checkbox-attach-row" style={{ marginBottom: includeInitialIdea ? '1.25rem' : 0 }}>
                      <input
                        type="checkbox"
                        checked={includeInitialIdea}
                        onChange={(e) => setIncludeInitialIdea(e.target.checked)}
                      />
                      <span>
                        Attach and send our Idea Proposal PDF &amp; Pitching Video Link to the Government Portal right now
                      </span>
                    </label>

                    {includeInitialIdea && (
                      <IdeaPitchFields
                        values={ideaValues}
                        onChange={setIdeaValues}
                        pdfDocument={pdfDocument}
                        onSelectPdfFile={handleSelectPdf}
                        onClearPdf={() => setPdfDocument(null)}
                        required={includeInitialIdea}
                      />
                    )}
                  </fieldset>

                  <div className="idea-submit-footer">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setStartupMode('login')}
                    >
                      Already registered? Sign In
                    </button>

                    <button type="submit" className="btn-primary">
                      <UserPlus size={17} />
                      <span>
                        {includeInitialIdea
                          ? 'Create Startup Account & Send Pitch to Government'
                          : 'Create Startup Account'}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}

          {/* ==================== GOVERNMENT OFFICIAL LOGIN ==================== */}
          {role === 'government' && (
            <section className="auth-surface-card" aria-label="Government Official Login">
              <form method="POST" onSubmit={handleGovLoginSubmit} aria-labelledby={`${uid}-gov-h`}>
                <h2 id={`${uid}-gov-h`} style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.35rem' }}>
                  Government Official Sign In
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
                  Sign in with your Ministry or Municipal department credentials to inspect startup registration dossiers, review Idea PDFs, watch founder pitch videos, and shortlist pilots.
                </p>

                <div className="idea-form-grid">
                  <div className="pg-field">
                    <label className="pg-label" htmlFor={`${uid}-gov-dept`}>
                      Ministry / Department / Innovation Cell <span className="pg-req-mark" aria-hidden="true">*</span>
                    </label>
                    <select
                      id={`${uid}-gov-dept`}
                      name="department"
                      className="pg-select"
                      value={govDepartment}
                      onChange={(e) => setGovDepartment(e.target.value)}
                      required
                    >
                      {GOV_DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>

                  <div className="pg-field">
                    <label className="pg-label" htmlFor={`${uid}-gov-officer`}>
                      Authorized Officer Name <span className="pg-req-mark" aria-hidden="true">*</span>
                    </label>
                    <input
                      id={`${uid}-gov-officer`}
                      name="officerName"
                      type="text"
                      autoComplete="name"
                      className="pg-input"
                      placeholder="e.g., Dr. Rajesh Kumar"
                      value={govOfficerName}
                      onChange={(e) => setGovOfficerName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="pg-field">
                    <label className="pg-label" htmlFor={`${uid}-gov-email`}>
                      Official Department Email (.gov.in / .nic.in) <span className="pg-req-mark" aria-hidden="true">*</span>
                    </label>
                    <input
                      id={`${uid}-gov-email`}
                      name="email"
                      type="email"
                      autoComplete="username"
                      spellCheck="false"
                      autoCapitalize="none"
                      autoCorrect="off"
                      className="pg-input"
                      placeholder="officer@mohua.gov.in"
                      value={govEmail}
                      onChange={(e) => setGovEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="pg-field">
                    <label className="pg-label" htmlFor={`${uid}-gov-pw`}>
                      Portal Access Passcode <span className="pg-req-mark" aria-hidden="true">*</span>
                    </label>
                    <div className="password-input-wrap">
                      <input
                        id={`${uid}-gov-pw`}
                        name="password"
                        type={showGovPw ? 'text' : 'password'}
                        autoComplete="current-password"
                        className="pg-input"
                        style={{ paddingRight: '4.8rem' }}
                        placeholder="Enter department passcode"
                        value={govPassword}
                        onChange={(e) => setGovPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        aria-pressed={showGovPw}
                        aria-label={showGovPw ? 'Hide passcode' : 'Show passcode'}
                        onClick={() => setShowGovPw((v) => !v)}
                      >
                        {showGovPw ? <EyeOff size={15} /> : <Eye size={15} />}
                        <span>{showGovPw ? 'Hide' : 'Show'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="idea-submit-footer">
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    Note: Government accounts are provisioned by Ministry Nodal Officers (AWS Cognito RBAC).
                  </span>
                  <button type="submit" className="btn-primary">
                    <ShieldCheck size={17} />
                    <span>Sign In to Government Command Center</span>
                  </button>
                </div>
              </form>

              <div className="demo-callout-bar">
                <div style={{ fontSize: '0.88rem', color: 'var(--text-body)' }}>
                  <strong>Evaluator Quick Access:</strong> Open the <strong>Ministry of Urban Development</strong> portal immediately to inspect submitted startup PDFs &amp; pitch videos.
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleDemoGovLogin}
                  style={{ padding: '0.6rem 1.15rem', fontSize: '0.85rem' }}
                >
                  <Building2 size={15} color="var(--purple-deep)" />
                  <span>Enter Demo Government Portal</span>
                </button>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
