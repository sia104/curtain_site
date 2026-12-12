import { useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Link } from 'react-router-dom';
import { Segmented } from '../components/Choices';
import { DesignSummary } from '../components/DesignSummary';
import { ArrowRight, Camera, Download, Lock, Upload } from '../components/Icons';
import { IssueList } from '../components/IssuePanel';
import { FieldError, Notice, Plate, usePageTitle } from '../components/ui';
import { checkCompatibility, errorsOf } from '../domain/compatibility';
import { validateContact, type ContactInput } from '../domain/contact';
import { isRequired, measurementFields, referenceOptions, validateMeasurements, type MeasurementField } from '../domain/measurements';
import { createMockSubmissionService, SubmissionValidationError, validateSubmission, type SubmissionProblem, type SubmissionReceipt } from '../domain/submission';
import { exportDesignJson } from '../domain/summary';
import { fromMm, toMm, type Unit } from '../domain/units';
import { ACCEPT_ATTR, formatBytes, MAX_FILE_BYTES, MAX_FILES, type UploadRejection } from '../domain/uploads';
import { CurtainScene } from '../illustrations/CurtainScene';
import { useDesign } from '../state/DesignContext';

const service = createMockSubmissionService();

const SECTION_ID: Record<SubmissionProblem['section'], string> = { design: 'sec-design', photos: 'sec-photos', measurements: 'sec-measure', contact: 'sec-contact' };

export function SubmitPage() {
  usePageTitle('Submit your design');
  const d = useDesign();
  const { config, measurements, contact, photos, setMeasurements, setContact, addPhotos, removePhoto, replacePhoto, applyFix, resetEverything } = d;
  const [attempted, setAttempted] = useState(false);
  const [problems, setProblems] = useState<SubmissionProblem[]>([]);
  const [rejections, setRejections] = useState<UploadRejection[]>([]);
  const [sending, setSending] = useState(false);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const replacing = useRef<string | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  const designErrors = useMemo(() => errorsOf(checkCompatibility(config)), [config]);
  const m = useMemo(() => validateMeasurements(measurements), [measurements]);
  const contactErrors = useMemo(() => validateContact(contact), [contact]);
  const showErr = attempted;

  if (receipt) {
    return (
      <div className="wrap">
        <section className="confirmation page-enter" aria-labelledby="done-title">
          <Notice tone="demo" role="status">
            <p><strong>Demonstration only. Nothing has been sent.</strong> No photos, measurements or contact details left this device, and no one at the studio has received this design.</p>
          </Notice>
          <h1 id="done-title" tabIndex={-1} ref={(el) => el?.focus()}>Your design is ready to send, once the studio is live.</h1>
          <p className="lede">In the finished service, this is where we would confirm receipt and explain when to expect your personalised visualisation.</p>
          <dl className="contact-list" style={{ marginTop: 'var(--space-6)' }}>
            <dt>Demo reference</dt><dd className="ref-code num">{receipt.reference}</dd>
            <dt>Photos attached</dt><dd>{receipt.photoCount} (kept on this device only)</dd>
            <dt>Status</dt><dd>Not sent: demonstration mode</dd>
          </dl>
          <div className="hero__actions">
            <button type="button" className="btn btn--ghost" onClick={() => download(exportDesignJson(config, measurements))}><Download width={18} /> Download configuration (no personal data)</button>
            <button type="button" className="btn" onClick={() => { resetEverything(); setReceipt(null); setAttempted(false); }}>Clear everything and start again</button>
          </div>
          <p style={{ marginTop: 'var(--space-5)' }}><Link to="/studio?step=review" className="text-link">Back to the Design Studio</Link></p>
        </section>
      </div>
    );
  }

  const onFiles = (list: FileList | File[] | null) => {
    if (!list) return;
    setRejections(addPhotos(Array.from(list)));
  };

  const setValue = (field: MeasurementField, value: string) => setMeasurements({ ...measurements, values: { ...measurements.values, [field]: value } });
  const setUnit = (unit: Unit) => {
    // Convert any valid entries so the physical size stays the same.
    const values = { ...measurements.values };
    for (const f of measurementFields) {
      const mm = m.mm[f.id];
      if (mm !== undefined && !m.errors[f.id]) values[f.id] = String(fromMm(mm, unit));
    }
    setMeasurements({ ...measurements, unit, values });
  };
  const setC = <K extends keyof ContactInput>(k: K, v: ContactInput[K]) => setContact({ ...contact, [k]: v });

  const submit = async () => {
    setAttempted(true);
    const payload = { config, measurements, contact, photos: photos.map((p) => p.file) };
    const found = validateSubmission(payload);
    setProblems(found);
    if (found.length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setSending(true);
    try {
      setReceipt(await service.submit(payload));
    } catch (e) {
      if (e instanceof SubmissionValidationError) setProblems(e.problems);
    } finally {
      setSending(false);
    }
  };

  const unit = measurements.unit;
  const err = (k: keyof typeof contactErrors) => (showErr ? contactErrors[k] : undefined);

  return (
    <div className="wrap">
      <header className="page-head page-enter">
        <h1>Submit your design</h1>
        <p className="lede">Add photos of your window, the measurements you have and how to reach you. We then prepare a personalised visualisation and quote.</p>
      </header>

      <Notice tone="demo">
        <p><strong>This is a demonstration.</strong> Photos and details stay in this browser tab and are cleared when you close it. Nothing is uploaded or sent, and the final step shows a demo confirmation only.</p>
      </Notice>

      <div className="submit-layout" style={{ marginTop: 'var(--space-7)' }}>
        <form noValidate onSubmit={(e) => { e.preventDefault(); void submit(); }} aria-label="Submit your design">
          {attempted && problems.length > 0 && (
            <div ref={summaryRef} tabIndex={-1} role="alert" className="notice notice--error" style={{ marginBottom: 'var(--space-6)', display: 'block' }}>
              <p><strong>{problems.length === 1 ? 'One thing to fix' : `${problems.length} things to fix`} before submitting:</strong></p>
              <ul style={{ margin: 'var(--space-2) 0 0', paddingLeft: '1.2rem' }}>
                {problems.map((p, i) => (
                  <li key={i}><a href={`#${SECTION_ID[p.section]}`}>{p.message}</a></li>
                ))}
              </ul>
            </div>
          )}

          <section className="form-section" id="sec-design" aria-labelledby="h-design">
            <div className="form-section__head">
              <span className="n">i.</span>
              <h2 id="h-design">Your curtain system</h2>
              <p>From the Design Studio. <Link to="/studio?step=review">Edit in the studio</Link></p>
            </div>
            {designErrors.length > 0 && <div style={{ marginBottom: 'var(--space-5)' }}><IssueList issues={designErrors} onFix={applyFix} /></div>}
            <DesignSummary config={config} editHref={(s) => `/studio?step=${s}`} />
          </section>

          <section className="form-section" id="sec-photos" aria-labelledby="h-photos">
            <div className="form-section__head">
              <span className="n">ii.</span>
              <h2 id="h-photos">Photos of your window</h2>
              <p>One straight-on photo of the whole wall, plus close-ups of the top corners, help most. JPEG, PNG or WebP, up to {MAX_FILES} photos of {formatBytes(MAX_FILE_BYTES)} each.</p>
            </div>
            <div
              className={`dropzone${dragOver ? ' is-over' : ''}`}
              onDragOver={(e: DragEvent) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e: DragEvent) => { e.preventDefault(); setDragOver(false); onFiles(e.dataTransfer.files); }}
            >
              <Camera />
              <p><strong>Take or choose photos</strong></p>
              <p className="small muted">On a phone you can use the camera directly.</p>
              <input ref={fileInput} id="photo-input" type="file" accept={ACCEPT_ATTR} multiple className="visually-hidden" onChange={(e: ChangeEvent<HTMLInputElement>) => { onFiles(e.target.files); e.target.value = ''; }} aria-describedby="photo-count" />
              <button type="button" className="btn btn--sage" onClick={() => fileInput.current?.click()} disabled={photos.length >= MAX_FILES}>
                <Upload width={18} /> Add photos
              </button>
              <p id="photo-count" className="small muted" aria-live="polite">{photos.length} of {MAX_FILES} added</p>
            </div>
            <input ref={replaceInput} type="file" accept={ACCEPT_ATTR} className="visually-hidden" tabIndex={-1} aria-hidden="true" onChange={(e) => {
              const f = e.target.files?.[0];
              if (f && replacing.current) setRejections(replacePhoto(replacing.current, f));
              replacing.current = null;
              e.target.value = '';
            }} />
            {rejections.length > 0 && (
              <div style={{ marginTop: 'var(--space-4)' }} role="alert">
                <Notice tone="error">
                  {rejections.map((r, i) => <p key={i}><strong>{r.name}:</strong> {r.reason}</p>)}
                </Notice>
              </div>
            )}
            {photos.length > 0 ? (
              <ul className="photo-grid" aria-label="Added photos">
                {photos.map((p, i) => (
                  <li key={p.id}>
                    <img src={p.url} alt={`Your photo ${i + 1}: ${p.file.name}`} width={300} height={225} />
                    <div className="photo-meta">
                      <span className="photo-name">{p.file.name}</span>
                      <span className="muted">{formatBytes(p.file.size)}</span>
                      <div className="photo-actions">
                        <button type="button" className="link-btn small" onClick={() => { replacing.current = p.id; replaceInput.current?.click(); }}>Replace<span className="visually-hidden"> photo {i + 1}</span></button>
                        <button type="button" className="link-btn small" onClick={() => removePhoto(p.id)}>Remove<span className="visually-hidden"> photo {i + 1}</span></button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="small muted" style={{ marginTop: 'var(--space-3)' }}>No photos yet. Your photos will not change the concept preview; they are for the studio’s personalised visualisation.</p>
            )}
          </section>

          <section className="form-section" id="sec-measure" aria-labelledby="h-measure">
            <div className="form-section__head">
              <span className="n">iii.</span>
              <h2 id="h-measure">Measurements</h2>
              <p>Use a steel tape and measure in several places. See the <Link to="/measuring">Measuring Guide</Link>. These figures help us prepare your visualisation; final dimensions are confirmed before anything is made.</p>
            </div>
            <label className="check-row" style={{ marginBottom: 'var(--space-5)' }}>
              <input type="checkbox" checked={measurements.needsConsultation} onChange={(e) => setMeasurements({ ...measurements, needsConsultation: e.target.checked })} />
              <span>I’d like help measuring<small>Measurements and photos become optional and we’ll arrange to confirm them with you. Please don’t guess.</small></span>
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-5)', flexWrap: 'wrap' }}>
              <span className="label" style={{ fontWeight: 600, fontSize: '.9rem' }} id="unit-label">Units</span>
              <Segmented legend="Units" name="unit" value={unit} onChange={setUnit} items={[{ id: 'cm', name: 'cm' }, { id: 'mm', name: 'mm' }]} />
            </div>
            <div className="form-grid">
              {measurementFields.map((f) => {
                const required = isRequired(f.id, measurements);
                const e = showErr || measurements.values[f.id] ? m.errors[f.id] : undefined;
                return (
                  <div className="field" key={f.id}>
                    <label htmlFor={`m-${f.id}`}>{f.label}<span className="req">{required ? 'Required' : 'Optional'}</span></label>
                    <div className="input-unit">
                      <input id={`m-${f.id}`} className="input num" inputMode="decimal" autoComplete="off" value={measurements.values[f.id]} onChange={(ev) => setValue(f.id, ev.target.value)} aria-invalid={e ? true : undefined} aria-describedby={`m-${f.id}-hint${e ? ` m-${f.id}-err` : ''}`} aria-required={required} />
                      <span aria-hidden="true">{unit}</span>
                    </div>
                    <span className="hint" id={`m-${f.id}-hint`}>{f.hint}{m.mm[f.id] !== undefined && !m.errors[f.id] && unit === 'cm' ? ` (${toMm(Number(measurements.values[f.id].replace(',', '.')), 'cm').toLocaleString('en-GB')} mm)` : ''}</span>
                    <FieldError id={`m-${f.id}-err`} message={e} />
                  </div>
                );
              })}
              <div className="field">
                <label htmlFor="m-ref">Hanging from<span className="req">{measurements.needsConsultation ? 'Optional' : 'Required'}</span></label>
                <select id="m-ref" className="select" value={measurements.reference} onChange={(e) => setMeasurements({ ...measurements, reference: e.target.value as typeof measurements.reference })} aria-invalid={showErr && m.errors.reference ? true : undefined} aria-describedby={showErr && m.errors.reference ? 'm-ref-err' : 'm-ref-hint'}>
                  <option value="">Choose…</option>
                  {referenceOptions.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                </select>
                <span className="hint" id="m-ref-hint">The point you measured the drop from.</span>
                <FieldError id="m-ref-err" message={showErr ? m.errors.reference : undefined} />
              </div>
            </div>
            {m.warnings.length > 0 && (
              <div style={{ marginTop: 'var(--space-4)' }}><Notice tone="warn" role="status">{m.warnings.map((w) => <p key={w}>{w}</p>)}</Notice></div>
            )}
            <div className="field" style={{ marginTop: 'var(--space-5)' }}>
              <label htmlFor="m-notes">Anything else about the window<span className="req">Optional</span></label>
              <textarea id="m-notes" className="textarea" value={measurements.notes} onChange={(e) => setMeasurements({ ...measurements, notes: e.target.value })} placeholder="Radiator below the sill, sloping ceiling, bay window…" />
            </div>
          </section>

          <section className="form-section" id="sec-contact" aria-labelledby="h-contact">
            <div className="form-section__head">
              <span className="n">iv.</span>
              <h2 id="h-contact">Your details</h2>
              <p>How we would send your visualisation. In this demo, details are held in memory only and never stored or sent.</p>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="c-name">Name<span className="req">Required</span></label>
                <input id="c-name" className="input" autoComplete="name" value={contact.name} onChange={(e) => setC('name', e.target.value)} aria-invalid={err('name') ? true : undefined} aria-describedby={err('name') ? 'c-name-err' : undefined} aria-required="true" />
                <FieldError id="c-name-err" message={err('name')} />
              </div>
              <div className="field">
                <label htmlFor="c-email">Email<span className="req">Required</span></label>
                <input id="c-email" className="input" type="email" autoComplete="email" inputMode="email" value={contact.email} onChange={(e) => setC('email', e.target.value)} aria-invalid={err('email') ? true : undefined} aria-describedby={err('email') ? 'c-email-err' : undefined} aria-required="true" />
                <FieldError id="c-email-err" message={err('email')} />
              </div>
              <div className="field">
                <label htmlFor="c-phone">Phone<span className="req">{contact.preferred === 'phone' ? 'Required' : 'Optional'}</span></label>
                <input id="c-phone" className="input" type="tel" autoComplete="tel" value={contact.phone} onChange={(e) => setC('phone', e.target.value)} aria-invalid={err('phone') ? true : undefined} aria-describedby={err('phone') ? 'c-phone-err' : undefined} />
                <FieldError id="c-phone-err" message={err('phone')} />
              </div>
              <div className="field">
                <label htmlFor="c-postcode">Postcode<span className="req">Optional</span></label>
                <input id="c-postcode" className="input" autoComplete="postal-code" value={contact.postcode} onChange={(e) => setC('postcode', e.target.value)} />
                <span className="hint">Helps us plan a measuring visit if you need one.</span>
              </div>
            </div>
            <fieldset className="field" style={{ marginTop: 'var(--space-5)' }}>
              <legend className="label" style={{ fontWeight: 600, fontSize: '.9rem', marginBottom: '.35rem' }}>Preferred contact</legend>
              <Segmented legend="Preferred contact" name="preferred" value={contact.preferred} onChange={(v) => setC('preferred', v)} items={[{ id: 'email', name: 'Email' }, { id: 'phone', name: 'Phone' }]} />
            </fieldset>
            <div className="field" style={{ marginTop: 'var(--space-5)' }}>
              <label htmlFor="c-msg">Message<span className="req">Optional</span></label>
              <textarea id="c-msg" className="textarea" value={contact.message} onChange={(e) => setC('message', e.target.value)} />
            </div>
            <label className="check-row" style={{ marginTop: 'var(--space-5)' }}>
              <input type="checkbox" checked={contact.acknowledged} onChange={(e) => setC('acknowledged', e.target.checked)} aria-invalid={err('acknowledged') ? true : undefined} aria-describedby={err('acknowledged') ? 'c-ack-err' : undefined} />
              <span>I understand this is a demonstration and nothing will be sent<small>Required</small></span>
            </label>
            <FieldError id="c-ack-err" message={err('acknowledged')} />
          </section>

          <div className="step-nav">
            <Link to="/studio?step=review" className="btn btn--ghost">Back to the studio</Link>
            <button type="submit" className="btn btn--sage" disabled={sending} aria-describedby="submit-note">
              {sending ? 'Preparing demo confirmation…' : <>Submit design (demo) <ArrowRight /></>}
            </button>
          </div>
          <p id="submit-note" className="small muted" style={{ marginTop: 'var(--space-3)', textAlign: 'right', marginLeft: 'auto' }}>
            <Lock width={14} height={14} style={{ display: 'inline', verticalAlign: '-2px' }} /> Demo: nothing is uploaded or sent.
          </p>
        </form>

        <aside className="submit-aside" aria-label="Your design at a glance">
          <Plate tag="Concept preview">
            <CurtainScene config={config} decorative />
          </Plate>
          <ul className="promise-list" style={{ marginTop: 'var(--space-4)' }}>
            <ChecklistItem ok={designErrors.length === 0} label="Design" detail={designErrors.length ? `${designErrors.length} to resolve` : 'Compatible'} />
            <ChecklistItem ok={photos.length > 0 || measurements.needsConsultation} label="Photos" detail={photos.length ? `${photos.length} added` : measurements.needsConsultation ? 'Help requested' : 'None yet'} />
            <ChecklistItem ok={m.valid} label="Measurements" detail={measurements.needsConsultation ? 'Help requested' : m.valid ? 'Complete' : 'Incomplete'} />
            <ChecklistItem ok={Object.keys(contactErrors).length === 0} label="Details" detail={Object.keys(contactErrors).length === 0 ? 'Complete' : 'Incomplete'} />
          </ul>
        </aside>
      </div>
    </div>
  );
}

function ChecklistItem({ ok, label, detail }: { ok: boolean; label: string; detail: string }) {
  return (
    <li>
      <span aria-hidden="true" style={{ width: 14, height: 14, marginTop: 5, borderRadius: '50%', border: `1.5px solid ${ok ? 'var(--sage)' : 'var(--line-strong)'}`, background: ok ? 'var(--sage)' : 'transparent' }} />
      <div><strong>{label}</strong><span className="muted small">{detail}<span className="visually-hidden">{ok ? ', done' : ', not done'}</span></span></div>
    </li>
  );
}

function download(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'curtain-design.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
