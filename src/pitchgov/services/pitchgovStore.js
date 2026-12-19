import { useState, useEffect } from 'react';
import {
  startupProfile as defaultStartupProfile,
  applicationsList as defaultApplicationsList,
  notificationsList as defaultNotificationsList,
} from '../data/startupData';
import {
  govtProfile as defaultGovtProfile,
  activeGovtChallenges,
  govtApplicationsList as defaultGovtApplicationsList,
} from '../data/governmentData';

const STORAGE_KEYS = {
  SESSION: 'pitchgov_session_v1',
  STARTUPS: 'pitchgov_startups_v1',
  SUBMISSIONS: 'pitchgov_submissions_v1',
  NOTIFICATIONS: 'pitchgov_notifications_v1',
};

const STORE_EVENT = 'pitchgov:store-updated';

// In-memory store for large binary/blob URLs that exceed localStorage limits during the active session
const sessionBlobUrls = new Map();

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function emitStoreChange() {
  window.dispatchEvent(new CustomEvent(STORE_EVENT));
}

function buildInitials(name = 'PG') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function formatFileSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Converts YouTube/Vimeo/Loom links into embeddable iframe URLs where supported.
 * Always validates http/https protocol to prevent unsafe URI schemes.
 */
export function parsePitchVideoInfo(rawUrl) {
  if (!rawUrl) return { isValid: false, href: '', embedUrl: null, provider: 'Link' };
  try {
    const parsed = new URL(rawUrl.trim());
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { isValid: false, href: '', embedUrl: null, provider: 'Link' };
    }
    const host = parsed.hostname.toLowerCase();
    const href = parsed.toString();

    if (host.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) {
        return { isValid: true, href, embedUrl: `https://www.youtube.com/embed/${v}`, provider: 'YouTube' };
      }
      const shortsMatch = parsed.pathname.match(/\/shorts\/([^/?]+)/);
      if (shortsMatch) {
        return { isValid: true, href, embedUrl: `https://www.youtube.com/embed/${shortsMatch[1]}`, provider: 'YouTube' };
      }
    }
    if (host === 'youtu.be') {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0];
      if (id) {
        return { isValid: true, href, embedUrl: `https://www.youtube.com/embed/${id}`, provider: 'YouTube' };
      }
    }
    if (host.includes('vimeo.com')) {
      const idMatch = parsed.pathname.match(/\/(\d+)/);
      if (idMatch) {
        return { isValid: true, href, embedUrl: `https://player.vimeo.com/video/${idMatch[1]}`, provider: 'Vimeo' };
      }
    }
    if (host.includes('loom.com')) {
      const shareMatch = parsed.pathname.match(/\/share\/([a-zA-Z0-9]+)/);
      if (shareMatch) {
        return { isValid: true, href, embedUrl: `https://www.loom.com/embed/${shareMatch[1]}`, provider: 'Loom' };
      }
    }
    if (host.includes('drive.google.com')) {
      return { isValid: true, href, embedUrl: null, provider: 'Google Drive' };
    }
    return { isValid: true, href, embedUrl: null, provider: host.replace(/^www\./, '') };
  } catch {
    return { isValid: false, href: '', embedUrl: null, provider: 'Link' };
  }
}

/**
 * Reads an uploaded PDF File into an AWS-S3-ready attachment descriptor.
 * Persists base64 dataUrl into localStorage for files <= 2MB, and falls back
 * to an in-session ObjectURL for larger PDFs until AWS S3 presigned upload is connected.
 */
export function preparePdfAttachment(file, submissionId) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No PDF file provided.'));
      return;
    }
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      reject(new Error('Please select a valid PDF document (.pdf).'));
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      reject(new Error('PDF exceeds 15 MB limit.'));
      return;
    }

    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const objectUrl = URL.createObjectURL(file);
    sessionBlobUrls.set(submissionId, objectUrl);

    const baseDescriptor = {
      fileName: file.name,
      fileSizeBytes: file.size,
      fileSizeLabel: formatFileSize(file.size),
      mimeType: 'application/pdf',
      s3KeyPlaceholder: `submissions/${submissionId}/${safeFileName}`,
      dataUrl: null,
      hasSessionPreview: true,
    };

    if (file.size <= 2 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({ ...baseDescriptor, dataUrl: reader.result });
      };
      reader.onerror = () => resolve(baseDescriptor);
      reader.readAsDataURL(file);
    } else {
      resolve(baseDescriptor);
    }
  });
}

export function resolvePdfPreviewUrl(pdfDocument, submissionId) {
  if (!pdfDocument) return null;
  if (pdfDocument.dataUrl) return pdfDocument.dataUrl;
  return sessionBlobUrls.get(submissionId) || null;
}

/**
 * Deterministic client-side capability scoring mimicking the planned AWS/pgvector AI engine.
 */
export function computeIdeaMatchScore(startup, targetChallengeId) {
  const challenge = activeGovtChallenges.find((c) => c.id === targetChallengeId);
  const startupTags = (startup?.technologies || []).map((t) => t.toLowerCase());
  const stage = (startup?.stage || '').toLowerCase();

  let techScore = 76;
  let problemScore = 82;
  const stageScore = stage.includes('pilot') || stage.includes('scaling')
    ? 98
    : stage.includes('mvp')
      ? 94
      : stage.includes('prototype')
        ? 85
        : 74;
  const expScore = startup?.dpiitNumber ? 88 : 78;

  if (challenge) {
    const challengeTokens = [
      ...challenge.techTags.join(' ').toLowerCase().split(/[\s+/]+/),
      challenge.sector.toLowerCase(),
    ];
    const hits = startupTags.filter((tag) =>
      challengeTokens.some((tok) => tok.length > 1 && (tag.includes(tok) || tok.includes(tag)))
    ).length;
    techScore = Math.min(97, 75 + hits * 9);
    if ((startup?.sector || '').toLowerCase().includes(challenge.sector.toLowerCase().split(' ')[0])) {
      problemScore = 95;
    }
  }

  const overall = Math.round(problemScore * 0.35 + techScore * 0.3 + stageScore * 0.2 + expScore * 0.15);
  return {
    overallScore: overall,
    fitMetrics: [
      { label: 'Problem Fit', score: problemScore },
      { label: 'Technology Fit', score: techScore },
      { label: 'Stage Fit', score: stageScore },
      { label: 'Compliance & Track Record', score: expScore },
    ],
  };
}

function getSeedStartups() {
  return [
    {
      id: 'startup-ecotech-demo',
      ...defaultStartupProfile,
      founderName: 'Ananya Sharma',
      email: 'founder@ecotech.in',
      phone: '+91 98765 43210',
      entityType: 'Private Limited',
      dpiitNumber: 'DIPP148290',
      cinOrUdyam: 'U72900KA2024PTC184210',
      website: 'https://ecotech-systems.example.in',
      teamSize: '6-15',
      passwordHash: 'demo1234',
      createdAt: '2026-08-01T10:00:00.000Z',
    },
  ];
}

function getSeedSubmissions() {
  const mappedDefaults = defaultGovtApplicationsList.map((app, index) => {
    const startupTimeline = defaultApplicationsList[index];
    return {
      id: app.id,
      startupId: app.startupName === 'EcoTech Solutions' ? 'startup-ecotech-demo' : `seed-${index}`,
      startupName: app.startupName,
      legalName: app.startupName === 'EcoTech Solutions' ? 'EcoTech Systems Pvt Ltd' : app.startupName,
      entityType: 'Private Limited',
      dpiitNumber: app.startupName === 'EcoTech Solutions' ? 'DIPP148290' : 'DIPP119402',
      founderName: app.startupName === 'EcoTech Solutions' ? 'Ananya Sharma' : 'Lead Founder',
      founderEmail: app.startupName === 'EcoTech Solutions' ? 'founder@ecotech.in' : 'team@startup.in',
      location: 'Bengaluru, KA',
      technologies: ['AI/ML', 'Computer Vision', 'IoT Telemetry'],
      challengeId: app.challengeTitle.includes('CROP') ? 'gov-ch-03' : 'gov-ch-01',
      challengeTitle: app.challengeTitle,
      department: startupTimeline?.department || 'Municipal Innovation Department',
      ideaTitle: app.challengeTitle,
      executiveSummary: app.evaluationNotes,
      matchScore: app.matchScore,
      requestedGrant: app.requestedGrant,
      pilotDuration: '6 Months',
      stage: app.stage,
      submittedDate: app.submittedDate,
      lastUpdate: app.submittedDate,
      statusBadge: app.statusBadge,
      badgeType: app.badgeType,
      evaluationNotes: app.evaluationNotes,
      pdfDocument: {
        fileName: `${app.startupName.replace(/\s+/g, '_')}_Proposal.pdf`,
        fileSizeLabel: '1.4 MB',
        mimeType: 'application/pdf',
        s3KeyPlaceholder: `submissions/${app.id}/proposal.pdf`,
        dataUrl: null,
      },
      pitchVideoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      isUserSubmitted: false,
      currentStageIndex: startupTimeline?.currentStageIndex ?? 2,
      stages: startupTimeline?.stages || [
        { name: 'Submitted', date: app.submittedDate, status: 'completed' },
        { name: 'AI Screening', date: app.submittedDate, status: 'completed' },
        { name: 'Government Review', date: app.submittedDate, status: 'active' },
        { name: 'Shortlisted', date: 'Pending', status: 'upcoming' },
        { name: 'Selected', date: 'Pending', status: 'upcoming' },
        { name: 'Funded', date: 'Pending', status: 'upcoming' },
      ],
      nextStep: startupTimeline?.nextStep || 'Pending departmental panel evaluation',
    };
  });
  return mappedDefaults;
}

export function getStoreSnapshot() {
  const session = readJson(STORAGE_KEYS.SESSION, null);
  const startups = readJson(STORAGE_KEYS.STARTUPS, getSeedStartups());
  const submissions = readJson(STORAGE_KEYS.SUBMISSIONS, getSeedSubmissions());
  const notifications = readJson(STORAGE_KEYS.NOTIFICATIONS, defaultNotificationsList);
  return { session, startups, submissions, notifications };
}

export function loginAsStartup({ email, password }) {
  const { startups } = getStoreSnapshot();
  const normalized = String(email || '').trim().toLowerCase();
  const found = startups.find((s) => s.email.toLowerCase() === normalized);
  if (!found) {
    throw new Error('No startup builder account found for that email. Please create an account first.');
  }
  if (password && found.passwordHash && found.passwordHash !== password) {
    throw new Error('Incorrect password. Please try again or sign in with the demo account.');
  }
  const session = {
    isAuthenticated: true,
    role: 'startup',
    userId: found.id,
    displayName: found.name,
    founderName: found.founderName,
    email: found.email,
  };
  writeJson(STORAGE_KEYS.SESSION, session);
  emitStoreChange();
  return { session, startup: found };
}

export function loginAsDemoStartup() {
  const startups = readJson(STORAGE_KEYS.STARTUPS, getSeedStartups());
  if (!window.localStorage.getItem(STORAGE_KEYS.STARTUPS)) {
    writeJson(STORAGE_KEYS.STARTUPS, startups);
  }
  const demo = startups[0];
  const session = {
    isAuthenticated: true,
    role: 'startup',
    userId: demo.id,
    displayName: demo.name,
    founderName: demo.founderName,
    email: demo.email,
  };
  writeJson(STORAGE_KEYS.SESSION, session);
  emitStoreChange();
  return session;
}

export function loginAsGovernment({ email, department, officerName }) {
  const session = {
    isAuthenticated: true,
    role: 'government',
    userId: 'gov-officer-01',
    displayName: department || defaultGovtProfile.department,
    officerName: officerName?.trim() || defaultGovtProfile.officerName,
    email: email?.trim() || 'rajesh.kumar@mohua.gov.in',
  };
  writeJson(STORAGE_KEYS.SESSION, session);
  emitStoreChange();
  return session;
}

export function switchActivePortalSession(targetRole) {
  const { session, startups } = getStoreSnapshot();
  if (!session) return null;
  if (targetRole === 'government') {
    return loginAsGovernment({
      email: session.email,
      department: defaultGovtProfile.department,
      officerName: defaultGovtProfile.officerName,
    });
  }
  const matchingStartup = startups.find((s) => s.id === session.userId) || startups[0];
  const next = {
    isAuthenticated: true,
    role: 'startup',
    userId: matchingStartup.id,
    displayName: matchingStartup.name,
    founderName: matchingStartup.founderName,
    email: matchingStartup.email,
  };
  writeJson(STORAGE_KEYS.SESSION, next);
  emitStoreChange();
  return next;
}

export function logoutSession() {
  window.localStorage.removeItem(STORAGE_KEYS.SESSION);
  emitStoreChange();
}

/**
 * Registers a new Startup Builder account (and optionally submits their initial Idea PDF + Pitch Video).
 * Structured for future AWS Cognito + API Gateway + DynamoDB + S3 integration.
 */
export function registerStartupAccount(payload) {
  const { startups } = getStoreSnapshot();
  const normalizedEmail = String(payload.email || '').trim().toLowerCase();
  if (startups.some((s) => s.email.toLowerCase() === normalizedEmail)) {
    throw new Error('An account with this work email already exists. Please sign in instead.');
  }

  const startupId = `startup-${Date.now()}`;
  const newStartup = {
    id: startupId,
    name: payload.brandName.trim(),
    legalName: payload.legalName.trim(),
    entityType: payload.entityType,
    dpiitNumber: payload.dpiitNumber?.trim() || 'Pending DPIIT Verification',
    cinOrUdyam: payload.cinOrUdyam?.trim() || 'N/A',
    sector: payload.sector,
    stage: payload.stage,
    founded: payload.founded || '2025',
    location: payload.location.trim(),
    teamSize: payload.teamSize || '1-5',
    website: payload.website?.trim() || '',
    technologies: payload.technologies.length ? payload.technologies : ['AI/ML', 'Web Platform'],
    avatarInitials: buildInitials(payload.brandName),
    tagline: payload.tagline.trim(),
    founderName: payload.founderName.trim(),
    email: normalizedEmail,
    phone: payload.phone.trim(),
    passwordHash: payload.password,
    createdAt: new Date().toISOString(),
  };

  writeJson(STORAGE_KEYS.STARTUPS, [newStartup, ...startups]);

  const session = {
    isAuthenticated: true,
    role: 'startup',
    userId: startupId,
    displayName: newStartup.name,
    founderName: newStartup.founderName,
    email: newStartup.email,
  };
  writeJson(STORAGE_KEYS.SESSION, session);

  let createdSubmission = null;
  if (payload.initialSubmission) {
    createdSubmission = submitIdeaToGovernment({
      ...payload.initialSubmission,
      startupOverride: newStartup,
    });
  }

  emitStoreChange();
  return { session, startup: newStartup, submission: createdSubmission };
}

/**
 * Sends a Startup's Idea PDF & Pitch Video Link directly to the Government Proposal Review Queue.
 */
export function submitIdeaToGovernment({
  submissionId: providedId,
  targetChallengeId,
  customChallengeTitle,
  ideaTitle,
  executiveSummary,
  requestedGrant,
  pilotDuration,
  pdfDocument,
  pitchVideoUrl,
  prototypeUrl,
  startupOverride,
}) {
  const { session, startups, submissions, notifications } = getStoreSnapshot();
  const activeStartup =
    startupOverride ||
    startups.find((s) => s.id === session?.userId) ||
    startups[0];

  const challenge = activeGovtChallenges.find((c) => c.id === targetChallengeId);
  const resolvedChallengeTitle = challenge
    ? challenge.title
    : customChallengeTitle?.trim() || 'OPEN INNOVATION CIVIC PROPOSAL';
  const resolvedDepartment = challenge
    ? challenge.department
    : 'Inter-Departmental Innovation Cell';

  const id = providedId || `gov-sub-${Date.now()}`;
  const todayLabel = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
  const shortDay = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
  const aiAnalysis = computeIdeaMatchScore(activeStartup, targetChallengeId);

  const newSubmission = {
    id,
    startupId: activeStartup.id,
    startupName: activeStartup.name,
    legalName: activeStartup.legalName,
    entityType: activeStartup.entityType || 'Registered Startup',
    dpiitNumber: activeStartup.dpiitNumber || 'DPIIT-Verified',
    founderName: activeStartup.founderName || 'Founder',
    founderEmail: activeStartup.email || 'founder@startup.in',
    location: activeStartup.location || 'India',
    technologies: activeStartup.technologies || [],
    challengeId: targetChallengeId || 'open-innovation',
    challengeTitle: resolvedChallengeTitle,
    department: resolvedDepartment,
    ideaTitle: ideaTitle.trim(),
    executiveSummary: executiveSummary.trim(),
    matchScore: aiAnalysis.overallScore,
    fitMetrics: aiAnalysis.fitMetrics,
    requestedGrant: requestedGrant.trim() || '₹25 Lakhs',
    pilotDuration: pilotDuration || '6 Months',
    stage: activeStartup.stage || 'MVP',
    submittedDate: todayLabel,
    lastUpdate: todayLabel,
    statusBadge: 'Government Review',
    badgeType: 'in-progress',
    evaluationNotes: `New startup pitch received with PDF (${pdfDocument?.fileName || 'Attached'}) and Pitch Video. Ready for departmental panel inspection.`,
    pdfDocument,
    pitchVideoUrl: pitchVideoUrl.trim(),
    prototypeUrl: prototypeUrl?.trim() || '',
    isUserSubmitted: true,
    currentStageIndex: 2,
    stages: [
      { name: 'Submitted', date: shortDay, status: 'completed' },
      { name: 'AI Screening', date: shortDay, status: 'completed' },
      { name: 'Government Review', date: shortDay, status: 'active' },
      { name: 'Shortlisted', date: 'Pending', status: 'upcoming' },
      { name: 'Selected', date: 'Pending', status: 'upcoming' },
      { name: 'Funded', date: 'Pending', status: 'upcoming' },
    ],
    nextStep: `Submitted to ${resolvedDepartment} — Awaiting officer review of PDF & pitch video`,
  };

  const saved = writeJson(STORAGE_KEYS.SUBMISSIONS, [newSubmission, ...submissions]);
  if (!saved && pdfDocument?.dataUrl) {
    // Retry without base64 payload if localStorage quota is tight; sessionBlobUrls retains preview for current tab
    writeJson(STORAGE_KEYS.SUBMISSIONS, [
      { ...newSubmission, pdfDocument: { ...pdfDocument, dataUrl: null } },
      ...submissions,
    ]);
  }

  const newNotif = {
    id: `notif-${Date.now()}`,
    title: 'Idea Dispatched to Government Portal',
    message: `"${newSubmission.ideaTitle}" (${newSubmission.matchScore}% AI match) sent to ${resolvedDepartment} with PDF & pitch video.`,
    time: 'Just now',
    read: false,
    type: 'status',
  };
  writeJson(STORAGE_KEYS.NOTIFICATIONS, [newNotif, ...notifications]);
  emitStoreChange();
  return newSubmission;
}

export function updateSubmissionStatus(submissionId, nextStatus) {
  const { submissions, notifications } = getStoreSnapshot();
  const stageMap = {
    'Government Review': { idx: 2, badgeType: 'in-progress', nextStep: 'Under active review by Government panel' },
    Shortlisted: { idx: 3, badgeType: 'success', nextStep: 'Shortlisted! Panel pitch presentation scheduled' },
    Selected: { idx: 4, badgeType: 'success', nextStep: 'Selected for pilot deployment — awaiting grant release' },
    Funded: { idx: 5, badgeType: 'success', nextStep: 'Pilot grant approved and disbursement initiated' },
    'Revision Requested': { idx: 2, badgeType: 'warning', nextStep: 'Department requested updated PDF/budget clarification' },
  };
  const cfg = stageMap[nextStatus] || stageMap['Government Review'];
  const shortDay = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' });

  let updatedTitle = '';
  const updated = submissions.map((sub) => {
    if (sub.id !== submissionId) return sub;
    updatedTitle = sub.ideaTitle || sub.challengeTitle;
    const updatedStages = sub.stages.map((stg, idx) => {
      if (idx < cfg.idx) return { ...stg, status: 'completed', date: stg.date === 'Pending' ? shortDay : stg.date };
      if (idx === cfg.idx) return { ...stg, status: 'active', date: shortDay };
      return { ...stg, status: 'upcoming', date: 'Pending' };
    });
    return {
      ...sub,
      statusBadge: nextStatus,
      badgeType: cfg.badgeType,
      currentStageIndex: cfg.idx,
      stages: updatedStages,
      nextStep: cfg.nextStep,
      lastUpdate: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
    };
  });

  writeJson(STORAGE_KEYS.SUBMISSIONS, updated);
  if (updatedTitle) {
    writeJson(STORAGE_KEYS.NOTIFICATIONS, [
      {
        id: `notif-${Date.now()}`,
        title: `Government Decision: ${nextStatus}`,
        message: `"${updatedTitle}" moved to ${nextStatus}.`,
        time: 'Just now',
        read: false,
        type: 'status',
      },
      ...notifications,
    ]);
  }
  emitStoreChange();
}

export function usePitchgovStore() {
  const [snapshot, setSnapshot] = useState(() => getStoreSnapshot());

  useEffect(() => {
    const sync = () => setSnapshot(getStoreSnapshot());
    window.addEventListener(STORE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(STORE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const activeStartup =
    snapshot.startups.find((s) => s.id === snapshot.session?.userId) || snapshot.startups[0];

  return {
    ...snapshot,
    activeStartup,
    activeGovtProfile:
      snapshot.session?.role === 'government'
        ? {
            ...defaultGovtProfile,
            department: snapshot.session.displayName || defaultGovtProfile.department,
            officerName: snapshot.session.officerName || defaultGovtProfile.officerName,
          }
        : defaultGovtProfile,
  };
}
