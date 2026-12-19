import React from 'react';
import {
  X,
  Sparkles,
  FileText,
  Download,
  Video,
  ExternalLink,
  CheckCircle2,
  Building2,
  Award,
  AlertTriangle,
} from 'lucide-react';
import {
  parsePitchVideoInfo,
  resolvePdfPreviewUrl,
  updateSubmissionStatus,
} from '../../services/pitchgovStore';
import '../ui/OpportunityModal.css';

const DECISION_ACTIONS = [
  { status: 'Shortlisted', label: 'Shortlist for Panel', variant: 'btn-primary' },
  { status: 'Selected', label: 'Select for Pilot', variant: 'btn-secondary' },
  { status: 'Funded', label: 'Approve & Fund Pilot', variant: 'btn-primary' },
  { status: 'Revision Requested', label: 'Request Revision', variant: 'btn-secondary' },
];

export default function GovSubmissionReviewModal({ submission, onClose }) {
  if (!submission) return null;

  const pdfPreviewUrl = resolvePdfPreviewUrl(submission.pdfDocument, submission.id);
  const videoInfo = parsePitchVideoInfo(submission.pitchVideoUrl);

  const handleDecision = (nextStatus) => {
    updateSubmissionStatus(submission.id, nextStatus);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-drawer" onClick={(e) => e.stopPropagation()} data-lenis-prevent="true">
        <button className="modal-close-btn" onClick={onClose} aria-label="Close review dossier">
          <X size={18} />
        </button>

        <div className="modal-dept-category">
          <span className="modal-category-tag">GOVERNMENT EVALUATION DOSSIER</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>•</span>
          <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            {submission.department || 'Innovation Department'}
          </span>
        </div>

        <h2 className="modal-title">{submission.ideaTitle || submission.challengeTitle}</h2>

        {/* AI Match Banner */}
        <div className="modal-match-hero-banner">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 700, color: 'var(--purple-deep)' }}>
              <Sparkles size={14} />
              <span>AI COMPATIBILITY ASSESSMENT</span>
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-dark)' }}>
              {submission.matchScore}% Match • {submission.startupName}
            </div>
          </div>
          <span className={`gov-status-pill ${submission.badgeType || 'in-progress'}`}>
            {submission.statusBadge}
          </span>
        </div>

        {/* Startup Registration Summary */}
        <div className="modal-section-block">
          <div className="modal-section-title">STARTUP REGISTRATION METADATA</div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '1rem',
            backgroundColor: '#fffdf5',
            padding: '1.15rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-light)',
          }}>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>LEGAL ENTITY</div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-dark)' }}>
                {submission.legalName || submission.startupName}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {submission.entityType || 'Registered Startup'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>DPIIT / STAGE</div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-dark)' }}>
                {submission.dpiitNumber || 'Verified'} • {submission.stage}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {submission.location || 'India'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>REQUESTED GRANT</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--purple-deep)' }}>
                {submission.requestedGrant}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>FOUNDER CONTACT</div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-dark)' }}>
                {submission.founderName || 'Authorized Rep'}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', wordBreak: 'break-all' }}>
                {submission.founderEmail || 'team@startup.in'}
              </div>
            </div>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="modal-section-block">
          <div className="modal-section-title">PROPOSAL OVERVIEW &amp; TARGET CHALLENGE</div>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--purple-deep)', marginBottom: '0.35rem' }}>
            Target: {submission.challengeTitle}
          </div>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-body)', lineHeight: 1.6 }}>
            {submission.executiveSummary || submission.evaluationNotes}
          </p>
        </div>

        {/* Submitted PDF Proposal Section */}
        <div className="modal-section-block">
          <div className="modal-section-title">SUBMITTED IDEA PDF DOCUMENT</div>
          <div style={{
            border: '1px solid var(--border-strong)',
            borderRadius: 'var(--radius-lg)',
            padding: '1rem 1.15rem',
            backgroundColor: '#fffdf5',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <FileText size={20} color="var(--purple-deep)" />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-dark)' }}>
                    {submission.pdfDocument?.fileName || 'Startup_Proposal.pdf'}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {submission.pdfDocument?.fileSizeLabel || 'PDF'} • AWS S3 Key: {submission.pdfDocument?.s3KeyPlaceholder || 'pending'}
                  </div>
                </div>
              </div>
              {pdfPreviewUrl ? (
                <a
                  href={pdfPreviewUrl}
                  download={submission.pdfDocument?.fileName || 'proposal.pdf'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                  style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
                >
                  <Download size={14} />
                  <span>Open / Download PDF</span>
                </a>
              ) : (
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Sample Seed Record (Upload a PDF via Startup Portal to preview inline)
                </span>
              )}
            </div>

            {pdfPreviewUrl && (
              <iframe
                src={pdfPreviewUrl}
                title="Submitted Startup Proposal PDF"
                style={{
                  width: '100%',
                  height: '320px',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: '#ffffff',
                }}
              />
            )}
          </div>
        </div>

        {/* Dedicated Pitching Video Section */}
        <div className="modal-section-block">
          <div className="modal-section-title">FOUNDER PITCHING VIDEO</div>
          {videoInfo.isValid ? (
            <div style={{
              border: '1px solid var(--border-strong)',
              borderRadius: 'var(--radius-lg)',
              padding: '1rem',
              backgroundColor: '#fffdf5',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.85rem',
            }}>
              {videoInfo.embedUrl && (
                <iframe
                  src={videoInfo.embedUrl}
                  title="Startup Pitching Video"
                  style={{
                    width: '100%',
                    aspectRatio: '16 / 9',
                    border: 'none',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: '#1a1a2e',
                  }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-dark)', fontWeight: 600 }}>
                  <Video size={16} color="var(--purple-deep)" />
                  <span>{videoInfo.provider} Pitch Link</span>
                </div>
                <a
                  href={videoInfo.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                  style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
                >
                  <span>Watch in New Tab</span>
                  <ExternalLink size={14} />
                </a>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              No pitch video link attached to this submission.
            </div>
          )}
        </div>

        {/* Evaluator Decision Actions */}
        <div style={{ marginTop: 'auto', paddingTop: '1.25rem', borderTop: '1px solid var(--border-light)' }}>
          <div className="modal-section-title">DEPARTMENTAL PANEL ACTION</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.75rem' }}>
            {DECISION_ACTIONS.map((act) => (
              <button
                key={act.status}
                type="button"
                className={act.variant}
                style={{ justifyContent: 'center', padding: '0.72rem 0.9rem', fontSize: '0.85rem' }}
                onClick={() => handleDecision(act.status)}
              >
                {act.status === 'Funded' ? <Award size={15} /> : act.status === 'Revision Requested' ? <AlertTriangle size={15} /> : <CheckCircle2 size={15} />}
                <span>{act.label}</span>
              </button>
            ))}
          </div>
          {submission.prototypeUrl && (
            <div style={{ marginTop: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem' }}>
              <Building2 size={14} color="var(--purple-deep)" />
              <span>Prototype URL: </span>
              <a href={submission.prototypeUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--purple-deep)', fontWeight: 700 }}>
                {submission.prototypeUrl}
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
