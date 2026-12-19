import React, { useId } from 'react';
import { FileUp, FileText, Video, ExternalLink, CheckCircle2, X } from 'lucide-react';
import { activeGovtChallenges } from '../../data/governmentData';
import { parsePitchVideoInfo } from '../../services/pitchgovStore';

/**
 * Reusable Idea Proposal + PDF Upload + Dedicated Pitching Video Link fields.
 * Shared cleanly between the Startup Registration page and the Startup Dashboard submission section.
 */
export default function IdeaPitchFields({
  values,
  onChange,
  pdfDocument,
  onSelectPdfFile,
  onClearPdf,
  required = true,
}) {
  const uid = useId();
  const videoInfo = parsePitchVideoInfo(values.pitchVideoUrl);

  const handleField = (key) => (e) => {
    onChange({ ...values, [key]: e.target.value });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Challenge & Idea Core Info */}
      <div className="idea-form-grid">
        <div className="pg-field pg-field-full">
          <label className="pg-label" htmlFor={`${uid}-challenge`}>
            Target Government Challenge / Ministry <span className="pg-req-mark" aria-hidden="true">*</span>
          </label>
          <span id={`${uid}-challenge-hint`} className="pg-hint">
            Your PDF pitch and pitching video will be routed directly to the selected department&apos;s evaluation queue.
          </span>
          <select
            id={`${uid}-challenge`}
            name="targetChallengeId"
            className="pg-select"
            value={values.targetChallengeId}
            onChange={handleField('targetChallengeId')}
            aria-describedby={`${uid}-challenge-hint`}
            required={required}
          >
            {activeGovtChallenges.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.title} — {ch.department} ({ch.budget})
              </option>
            ))}
            <option value="open-innovation">
              OPEN INNOVATION — General Civic Proposal (Inter-Departmental Cell)
            </option>
          </select>
        </div>

        {values.targetChallengeId === 'open-innovation' && (
          <div className="pg-field pg-field-full">
            <label className="pg-label" htmlFor={`${uid}-custom-ch`}>
              Target Ministry / Civic Domain <span className="pg-req-mark" aria-hidden="true">*</span>
            </label>
            <input
              id={`${uid}-custom-ch`}
              name="customChallengeTitle"
              type="text"
              className="pg-input"
              placeholder="e.g., Smart Traffic Signal Telemetry — Ministry of Road Transport"
              value={values.customChallengeTitle}
              onChange={handleField('customChallengeTitle')}
              required={required}
            />
          </div>
        )}

        <div className="pg-field pg-field-full">
          <label className="pg-label" htmlFor={`${uid}-idea-title`}>
            Idea / Solution Title <span className="pg-req-mark" aria-hidden="true">*</span>
          </label>
          <input
            id={`${uid}-idea-title`}
            name="ideaTitle"
            type="text"
            className="pg-input"
            placeholder="e.g., Solar LoRaWAN Mesh for Ward-Level Smart Waste Routing"
            value={values.ideaTitle}
            onChange={handleField('ideaTitle')}
            required={required}
          />
        </div>

        <div className="pg-field">
          <label className="pg-label" htmlFor={`${uid}-grant`}>
            Requested Pilot Grant <span className="pg-req-mark" aria-hidden="true">*</span>
          </label>
          <input
            id={`${uid}-grant`}
            name="requestedGrant"
            type="text"
            className="pg-input"
            placeholder="e.g., ₹25 Lakhs"
            value={values.requestedGrant}
            onChange={handleField('requestedGrant')}
            required={required}
          />
        </div>

        <div className="pg-field">
          <label className="pg-label" htmlFor={`${uid}-duration`}>
            Proposed Pilot Timeline
          </label>
          <select
            id={`${uid}-duration`}
            name="pilotDuration"
            className="pg-select"
            value={values.pilotDuration}
            onChange={handleField('pilotDuration')}
          >
            <option value="3 Months">3 Months (Rapid Proof of Concept)</option>
            <option value="6 Months">6 Months (Municipal Pilot Deployment)</option>
            <option value="9 Months">9 Months (Multi-Ward Scale Test)</option>
            <option value="12 Months">12 Months (Full Departmental Rollout)</option>
          </select>
        </div>

        <div className="pg-field pg-field-full">
          <label className="pg-label" htmlFor={`${uid}-summary`}>
            Executive Idea Summary (Problem, Tech &amp; Measurable Impact) <span className="pg-req-mark" aria-hidden="true">*</span>
          </label>
          <textarea
            id={`${uid}-summary`}
            name="executiveSummary"
            className="pg-textarea"
            placeholder="Summarize what public-sector problem you solve, your technical architecture, hardware/software readiness, and expected citizen outcomes."
            value={values.executiveSummary}
            onChange={handleField('executiveSummary')}
            required={required}
          />
        </div>
      </div>

      {/* Idea Submission via PDF Upload */}
      <div className="pg-field">
        <label className="pg-label" htmlFor={`${uid}-pdf-upload`}>
          Idea Proposal / Pitch Deck (PDF) <span className="pg-req-mark" aria-hidden="true">*</span>
        </label>
        <span id={`${uid}-pdf-hint`} className="pg-hint">
          Upload your detailed technical proposal or pitch deck in PDF format (up to 15 MB; stored locally now, S3 presigned upload on AWS).
        </span>
        <div className={`pdf-dropzone ${pdfDocument ? 'has-file' : ''}`}>
          <input
            id={`${uid}-pdf-upload`}
            name="ideaPdf"
            type="file"
            accept="application/pdf,.pdf"
            aria-describedby={`${uid}-pdf-hint`}
            className="pdf-file-input"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onSelectPdfFile(file);
            }}
          />
          {pdfDocument ? (
            <>
              <CheckCircle2 size={28} color="var(--status-success)" />
              <div className="pdf-file-pill">
                <FileText size={16} color="var(--purple-deep)" />
                <span>{pdfDocument.fileName}</span>
                <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                  ({pdfDocument.fileSizeLabel})
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onClearPdf();
                  }}
                  aria-label="Remove uploaded PDF"
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--purple-deep)',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  <X size={15} />
                </button>
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Click or drop another PDF to replace
              </span>
            </>
          ) : (
            <>
              <FileUp size={30} color="var(--purple-deep)" />
              <div style={{ fontWeight: 700, color: 'var(--text-dark)' }}>
                Click to select or drop your Idea Proposal PDF here
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Required format: .pdf — sent directly to the Government evaluator dossier
              </div>
            </>
          )}
        </div>
      </div>

      {/* Dedicated Pitching Video Link Section */}
      <div className="pitch-video-card">
        <div className="pitch-video-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Video size={20} color="var(--purple-deep)" />
            <div>
              <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-dark)' }}>
                Pitching Video Link (Sent to Government Panel)
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Attach a 2–5 minute founder pitch or live product walkthrough for government evaluators.
              </div>
            </div>
          </div>
          <span className="pitch-video-badge">
            {videoInfo.isValid ? `${videoInfo.provider.toUpperCase()} READY` : 'VIDEO SECTION'}
          </span>
        </div>

        <div className="idea-form-grid">
          <div className="pg-field">
            <label className="pg-label" htmlFor={`${uid}-pitch-video`}>
              Pitching Video URL <span className="pg-req-mark" aria-hidden="true">*</span>
            </label>
            <span id={`${uid}-video-hint`} className="pg-hint">
              Paste a public or unlisted YouTube, Loom, Vimeo, or Google Drive link.
            </span>
            <input
              id={`${uid}-pitch-video`}
              name="pitchVideoUrl"
              type="url"
              inputMode="url"
              spellCheck="false"
              autoCapitalize="none"
              autoCorrect="off"
              className="pg-input"
              placeholder="https://www.youtube.com/watch?v=..."
              value={values.pitchVideoUrl}
              onChange={handleField('pitchVideoUrl')}
              aria-describedby={`${uid}-video-hint`}
              required={required}
            />
          </div>

          <div className="pg-field">
            <label className="pg-label" htmlFor={`${uid}-proto-url`}>
              Live Demo / GitHub Prototype URL (Optional)
            </label>
            <span id={`${uid}-proto-hint`} className="pg-hint">
              Optional sandbox or repository link for technical due diligence.
            </span>
            <input
              id={`${uid}-proto-url`}
              name="prototypeUrl"
              type="url"
              inputMode="url"
              spellCheck="false"
              autoCapitalize="none"
              autoCorrect="off"
              className="pg-input"
              placeholder="https://demo.yourstartup.in"
              value={values.prototypeUrl}
              onChange={handleField('prototypeUrl')}
              aria-describedby={`${uid}-proto-hint`}
            />
          </div>
        </div>

        {videoInfo.isValid && (
          videoInfo.embedUrl ? (
            <div className="pitch-video-preview-box">
              <iframe
                className="pitch-video-iframe"
                src={videoInfo.embedUrl}
                title="Founder Pitch Video Preview"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="pitch-video-link-bar">
              <span style={{ fontWeight: 600, color: 'var(--text-dark)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {videoInfo.provider} Video Attached: {videoInfo.href}
              </span>
              <a
                href={videoInfo.href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
                style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem', flexShrink: 0 }}
              >
                <span>Test Link</span>
                <ExternalLink size={14} />
              </a>
            </div>
          )
        )}
      </div>
    </div>
  );
}
