import React, { useState, useId } from 'react';
import { Send, CheckCircle2, AlertCircle, Building2, FileCheck2 } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';
import IdeaPitchFields from '../ui/IdeaPitchFields';
import {
  submitIdeaToGovernment,
  preparePdfAttachment,
  parsePitchVideoInfo,
} from '../../services/pitchgovStore';
import './IdeaSubmissionSection.css';

const INITIAL_FORM = {
  targetChallengeId: 'gov-ch-01',
  customChallengeTitle: '',
  ideaTitle: '',
  requestedGrant: '₹25 Lakhs',
  pilotDuration: '6 Months',
  executiveSummary: '',
  pitchVideoUrl: '',
  prototypeUrl: '',
};

export default function IdeaSubmissionSection({ activeStartup, onSwitchToGovernment }) {
  const uid = useId();
  const [values, setValues] = useState(INITIAL_FORM);
  const [pdfDocument, setPdfDocument] = useState(null);
  const [draftSubmissionId, setDraftSubmissionId] = useState(() => `gov-sub-${Date.now()}`);
  const [error, setError] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState(null);

  const handleSelectPdf = async (file) => {
    setError('');
    try {
      const prepared = await preparePdfAttachment(file, draftSubmissionId);
      setPdfDocument(prepared);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLastSubmitted(null);

    if (!pdfDocument) {
      setError('Please upload your Idea Proposal / Pitch Deck PDF before sending to Government.');
      return;
    }

    const videoInfo = parsePitchVideoInfo(values.pitchVideoUrl);
    if (!videoInfo.isValid) {
      setError('Please enter a valid Pitching Video link (http/https URL from YouTube, Loom, Vimeo, or Drive).');
      return;
    }

    const created = submitIdeaToGovernment({
      submissionId: draftSubmissionId,
      ...values,
      pdfDocument,
    });

    setLastSubmitted(created);
    setValues(INITIAL_FORM);
    setPdfDocument(null);
    setDraftSubmissionId(`gov-sub-${Date.now()}`);
  };

  return (
    <section id="submit-idea-section" className="idea-submit-section">
      <SectionHeading
        badge="SUBMIT IDEA // PDF + PITCHING VIDEO"
        title="Send an idea pitch to Government."
        subtitle={`Submit a structured PDF proposal and founder pitching video directly from ${activeStartup?.name || 'your startup'} to the Government evaluation queue.`}
      />

      <div className="idea-submit-shell">
        {lastSubmitted && (
          <div className="idea-success-banner" role="status" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 800, fontSize: '1.05rem' }}>
              <CheckCircle2 size={20} />
              <span>
                Idea Dispatched to {lastSubmitted.department} ({lastSubmitted.matchScore}% AI Match)
              </span>
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-body)' }}>
              <strong>{lastSubmitted.ideaTitle}</strong> — attached PDF (<strong>{lastSubmitted.pdfDocument?.fileName}</strong>) and Pitching Video are now live in both your Application Timeline and the Government Command Center.
            </div>
            {onSwitchToGovernment && (
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={onSwitchToGovernment}
                  style={{ padding: '0.6rem 1.2rem', fontSize: '0.85rem' }}
                >
                  <Building2 size={15} />
                  <span>Inspect in Government Portal</span>
                </button>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="idea-error-banner" role="alert" style={{ marginBottom: '1.25rem' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form method="POST" onSubmit={handleSubmit} aria-labelledby={`${uid}-submit-title`}>
          <div id={`${uid}-submit-title`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <FileCheck2 size={20} color="var(--purple-deep)" />
              <span style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-dark)' }}>
                Submitting as: {activeStartup?.legalName || activeStartup?.name}
              </span>
            </div>
            <span className="badge-pill badge-purple">
              {activeStartup?.dpiitNumber || 'DPIIT Verified'} • {activeStartup?.stage || 'MVP'}
            </span>
          </div>

          <IdeaPitchFields
            values={values}
            onChange={(next) => {
              setError('');
              setValues(next);
            }}
            pdfDocument={pdfDocument}
            onSelectPdfFile={handleSelectPdf}
            onClearPdf={() => setPdfDocument(null)}
            required
          />

          <div className="idea-submit-footer">
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Dispatches PDF metadata + Pitching Video URL into the Government Review Queue (ready for AWS S3 + API Gateway).
            </span>
            <button type="submit" className="btn-primary">
              <Send size={16} />
              <span>Send Idea &amp; Pitch Video to Government</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
