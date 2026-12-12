import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  accessoryOptions, brackets, fabrics, finials, finishes, fullnessOptions, getColour, getFabric, getHeading, getMount, hangingOptions, headings,
  lengthOptions, lightInfo, linings, mounts, operations, panelOptions, privacyInfo, tiebackOptions, trackProfiles,
} from '../catalogue/catalogue';
import type { AccessoryId, ColourId } from '../catalogue/types';
import { Choices } from '../components/Choices';
import { DesignSummary } from '../components/DesignSummary';
import { ArrowLeft, ArrowRight, Download } from '../components/Icons';
import { IssueList } from '../components/IssuePanel';
import { Notice, Plate, usePageTitle } from '../components/ui';
import { activeLayers, checkCompatibility, errorsOf, layerLabel, optionStatus, validHanging, type Issue } from '../domain/compatibility';
import type { DesignPatch, LayerKey } from '../domain/config';
import { exportDesignJson, shortSummary, type StepId } from '../domain/summary';
import { CurtainScene } from '../illustrations/CurtainScene';
import { FabricSwatch, HeadingDiagram, MountDiagram } from '../illustrations/Diagrams';
import { useDesign } from '../state/DesignContext';

type Step = StepId | 'review';

const STEPS: { id: Step; label: string; fields: string[] }[] = [
  { id: 'heading', label: 'Heading', fields: ['main.heading', 'sheer.heading'] },
  { id: 'fabric', label: 'Fabric & colour', fields: ['main.fabricId', 'main.colourId', 'sheer.fabricId', 'sheer.colourId'] },
  { id: 'mount', label: 'Hardware', fields: ['mount', 'main.hanging', 'sheer.hanging', 'main.trackProfile', 'sheer.trackProfile', 'finish', 'bracket', 'finial', 'operation'] },
  { id: 'lining', label: 'Lining & size', fields: ['main.lining', 'sheer.lining', 'panels'] },
  { id: 'finishing', label: 'Finishing', fields: ['accessories'] },
  { id: 'review', label: 'Review', fields: [] },
];

const issuesForStep = (issues: Issue[], step: Step) =>
  step === 'review' ? issues : issues.filter((i) => i.fields.some((f) => STEPS.find((s) => s.id === step)!.fields.includes(f)) || (i.fields.length === 0 && step === 'finishing'));

function download(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function StudioPage() {
  usePageTitle('Design Studio');
  const design = useDesign();
  const { config, update, applyFix, notes, resetDesign, measurements } = design;
  const [params, setParams] = useSearchParams();
  const stepParam = params.get('step') as Step | null;
  const step: Step = STEPS.some((s) => s.id === stepParam) ? stepParam! : 'heading';
  const stepIndex = STEPS.findIndex((s) => s.id === step);
  const [layer, setLayer] = useState<LayerKey>('main');
  const [collapsed, setCollapsed] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  const issues = useMemo(() => checkCompatibility(config), [config]);
  const errors = errorsOf(issues);
  const editingLayer: LayerKey = config.mount === 'double-track' ? layer : 'main';
  const L = config[editingLayer];
  const mount = getMount(config.mount);

  const goTo = (s: Step) => {
    const next = new URLSearchParams(params);
    next.set('step', s);
    setParams(next);
  };

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    panelRef.current?.focus({ preventScroll: true });
    if (window.innerWidth >= 1000) window.scrollTo({ top: 0, behavior: 'smooth' });
    else panelRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [step]);

  const layerPatch = (p: Partial<typeof L>): DesignPatch => (editingLayer === 'main' ? { main: p } : { sheer: p });
  const status = (field: string, patch: DesignPatch) => optionStatus(config, field, patch);
  const lf = (k: string) => `${editingLayer}.${k}`;

  const layerSwitch = config.mount === 'double-track' && (step === 'heading' || step === 'fabric' || step === 'lining') && (
    <div className="layer-switch" role="group" aria-label="Layer to edit">
      {(['main', 'sheer'] as LayerKey[]).map((k) => (
        <button key={k} type="button" aria-pressed={editingLayer === k} onClick={() => setLayer(k)}>
          {layerLabel(config, k)}
        </button>
      ))}
    </div>
  );

  const stepIssues = issuesForStep(issues, step);

  return (
    <div className="wrap">
      <div className="studio__head">
        <h1>Design Studio</h1>
        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn--ghost btn--small"
            onClick={() => {
              if (window.confirm('Reset your curtain design to the starting point? Photos and contact details are not affected.')) {
                resetDesign();
                goTo('heading');
              }
            }}
          >
            Reset design
          </button>
        </div>
      </div>

      <nav aria-label="Design steps">
        <ol className="stepper">
          {STEPS.map((s, i) => {
            const hasError = issuesForStep(errors, s.id).length > 0 && s.id !== 'review';
            return (
              <li key={s.id}>
                <button type="button" aria-current={s.id === step ? 'step' : undefined} onClick={() => goTo(s.id)}>
                  <span className="num">{i + 1}.</span> {s.label}
                  {hasError && <><span className="dot" aria-hidden="true" /><span className="visually-hidden"> (needs a change)</span></>}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="studio">
        <div className={`studio__preview${collapsed ? ' is-collapsed' : ''}`}>
          <figure className="preview-figure">
            <Plate tag="Concept preview · not your room">
              <CurtainScene config={config} title="Live concept preview of your curtain design" />
            </Plate>
            <figcaption>
              <div className="preview-bar">
                <span className="preview-bar__summary" aria-live="polite">{shortSummary(config)}</span>
                <button type="button" className="link-btn small studio-collapse" onClick={() => setCollapsed((c) => !c)} aria-expanded={!collapsed}>
                  {collapsed ? 'Show preview' : 'Hide preview'}
                </button>
              </div>
            </figcaption>
          </figure>
          <div className="opening-control">
            <label htmlFor="opening">Opening</label>
            <input
              id="opening"
              type="range"
              min={0}
              max={100}
              step={1}
              value={config.opening}
              aria-valuetext={`${config.opening}% open`}
              onChange={(e) => update({ opening: Number(e.target.value), presetId: config.presetId })}
            />
            <output htmlFor="opening" className="num">{config.opening}%</output>
          </div>
          <p className="concept-note">
            A stylised concept drawing that responds to your choices. It is not an exact rendering, and it does not show your room; photos you upload do not change it.
            {config.mount === 'double-track' && ' The sheer layer is shown drawn.'}
          </p>
        </div>

        <div className="step-panel" ref={panelRef} tabIndex={-1} aria-labelledby="step-title" style={{ outline: 'none' }}>
          <div aria-live="polite" className={notes.length ? '' : 'visually-hidden'}>
            {notes.length > 0 && <Notice tone="info">{notes.map((n) => <p key={n}>{n}</p>)}</Notice>}
          </div>

          {step === 'heading' && (
            <>
              <h2 id="step-title">Choose a heading</h2>
              <p>The heading is how the top of the curtain is made. It shapes the folds below and decides which hardware it can hang from.</p>
              {layerSwitch}
              <Choices
                legend={`${layerLabel(config, editingLayer)} heading`}
                name="heading"
                value={L.heading}
                onChange={(heading) => update(layerPatch({ heading }))}
                status={(id) => status(lf('heading'), layerPatch({ heading: id }))}
                items={headings.map((h) => ({ id: h.id, name: h.name, description: h.summary, visual: <HeadingDiagram heading={h.id} hex={getColour(L.colourId).hex} shade={getColour(L.colourId).shade} /> }))}
              />
              <Notice tone="info">
                <p><strong>{getHeading(L.heading).name}.</strong> {getHeading(L.heading).description}</p>
                <p className="small">Mounting: {getHeading(L.heading).mounting}</p>
              </Notice>
            </>
          )}

          {step === 'fabric' && (
            <>
              <h2 id="step-title">Fabric and colour</h2>
              <p>Each fabric has its own colours, light filtration and privacy. Swatches are illustrations; colours on screen are approximate.</p>
              {layerSwitch}
              <Choices
                legend={`${layerLabel(config, editingLayer)} fabric`}
                name="fabric"
                variant="compact"
                value={L.fabricId}
                onChange={(fabricId) => update(layerPatch({ fabricId }))}
                status={(id) => status(lf('fabricId'), layerPatch({ fabricId: id }))}
                items={fabrics.map((f) => ({
                  id: f.id,
                  name: f.name,
                  description: lightInfo[f.light].name,
                  visual: <FabricSwatch fabricId={f.id} colourId={f.colours.includes(L.colourId) ? L.colourId : undefined} className="choice-swatch" label="" />,
                }))}
              />
              <fieldset className="group">
                <legend>
                  Colour <span>{getColour(L.colourId).name}</span>
                </legend>
                <div className="colour-choices">
                  {[...new Set([...getFabric(L.fabricId).colours, L.colourId])].map((c: ColourId) => {
                    const offered = getFabric(L.fabricId).colours.includes(c);
                    return (
                      <label key={c} className="colour-choice">
                        <input type="radio" name="colour" checked={L.colourId === c} onChange={() => update(layerPatch({ colourId: c }))} aria-label={`${getColour(c).name}${offered ? '' : ' (not offered in this fabric)'}`} />
                        <i style={{ ['--sw' as string]: getColour(c).hex, opacity: offered ? 1 : 0.4 }} />
                        <span>{getColour(c).name}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <dl className="meter" style={{ marginTop: 'var(--space-5)' }}>
                <dt>Light</dt>
                <dd>{lightInfo[getFabric(L.fabricId).light].name}: {lightInfo[getFabric(L.fabricId).light].description}</dd>
                <dt>Privacy</dt>
                <dd>{privacyInfo[getFabric(L.fabricId).privacy]}</dd>
                <dt>Character</dt>
                <dd>{getFabric(L.fabricId).description}</dd>
              </dl>
            </>
          )}

          {step === 'mount' && (
            <>
              <h2 id="step-title">Hardware</h2>
              <p>How the curtains hang: a pole or a track, its finish and fixings, and whether it is motorised.</p>
              <Choices
                legend="Mounting system"
                name="mount"
                value={config.mount}
                onChange={(m) => update({ mount: m, bracket: getMount(m).brackets.includes(config.bracket) ? config.bracket : getMount(m).brackets[0]! })}
                status={(id) => status('mount', { mount: id, bracket: getMount(id).brackets.includes(config.bracket) ? config.bracket : getMount(id).brackets[0]! })}
                items={mounts.map((m) => ({ id: m.id, name: m.name, description: m.summary, visual: <MountDiagram mount={m.id} /> }))}
              />
              {activeLayers(config).map((k) => {
                const valid = validHanging(config[k].heading, config.mount);
                return (
                  <div key={k}>
                    <Choices
                      legend={`${layerLabel(config, k)}: hanging`}
                      hint={valid.length === 0 ? 'Resolve the heading and mount first.' : undefined}
                      name={`hanging-${k}`}
                      variant="compact"
                      value={config[k].hanging}
                      onChange={(hanging) => update(k === 'main' ? { main: { hanging } } : { sheer: { hanging } })}
                      status={(id) => status(`${k}.hanging`, k === 'main' ? { main: { hanging: id } } : { sheer: { hanging: id } })}
                      items={hangingOptions.filter((h) => mount.hanging.includes(h.id)).map((h) => ({ id: h.id, name: h.name, description: h.description }))}
                    />
                    {mount.kind === 'track' && (
                      <Choices
                        legend={`${layerLabel(config, k)}: track profile`}
                        name={`profile-${k}`}
                        variant="compact"
                        value={config[k].trackProfile}
                        onChange={(trackProfile) => update(k === 'main' ? { main: { trackProfile } } : { sheer: { trackProfile } })}
                        status={(id) => status(`${k}.trackProfile`, k === 'main' ? { main: { trackProfile: id } } : { sheer: { trackProfile: id } })}
                        items={trackProfiles.map((t) => ({ id: t.id, name: t.name, description: t.description }))}
                      />
                    )}
                  </div>
                );
              })}
              <Choices
                legend="Finish"
                name="finish"
                variant="compact"
                value={config.finish}
                onChange={(finish) => update({ finish })}
                status={(id) => status('finish', { finish: id })}
                items={finishes.map((f) => ({ id: f.id, name: f.name, description: f.description, visual: <i aria-hidden="true" style={{ display: 'block', height: 10, background: f.hex, border: '1px solid var(--line)', marginBottom: '.5rem' }} /> }))}
              />
              <Choices legend="Fixing" name="bracket" variant="compact" value={config.bracket} onChange={(bracket) => update({ bracket })} status={(id) => status('bracket', { bracket: id })} items={brackets.map((b) => ({ ...b }))} />
              {mount.kind === 'pole' && (
                <Choices legend="Finials" name="finial" variant="compact" value={config.finial} onChange={(finial) => update({ finial })} status={(id) => status('finial', { finial: id })} items={finials.filter((f) => f.id !== 'none' || config.finial === 'none').map((f) => ({ ...f }))} />
              )}
              <Choices legend="Operation" name="operation" variant="compact" value={config.operation} onChange={(operation) => update({ operation })} status={(id) => status('operation', { operation: id })} items={operations.map((o) => ({ ...o }))} />
            </>
          )}

          {step === 'lining' && (
            <>
              <h2 id="step-title">Lining, panels and size</h2>
              <p>Lining changes how much light passes, how the curtain hangs and how it insulates. Exact performance depends on the room and fitting.</p>
              {layerSwitch}
              <Choices
                legend={`${layerLabel(config, editingLayer)} lining`}
                name="lining"
                variant="compact"
                value={L.lining}
                onChange={(lining) => update(layerPatch({ lining }))}
                status={(id) => status(lf('lining'), layerPatch({ lining: id }))}
                items={linings.map((l) => ({ ...l }))}
              />
              <Choices legend="Panels" name="panels" variant="compact" value={config.panels} onChange={(panels) => update({ panels })} status={(id) => status('panels', { panels: id })} items={panelOptions.map((p) => ({ ...p }))} />
              <Choices legend="Length" name="length" variant="compact" value={config.length} onChange={(length) => update({ length })} items={lengthOptions.map((p) => ({ ...p }))} />
              <Choices legend="Fullness" name="fullness" variant="compact" hint="Fullness ratios are confirmed with you for your hardware and fabric." value={config.fullness} onChange={(fullness) => update({ fullness })} items={fullnessOptions.map((p) => ({ ...p }))} />
            </>
          )}

          {step === 'finishing' && (
            <>
              <h2 id="step-title">Finishing touches</h2>
              <p>Tiebacks and details. All optional.</p>
              <Choices legend="Tiebacks" name="tieback" variant="compact" value={config.tieback} onChange={(tieback) => update({ tieback })} items={tiebackOptions.map((t) => ({ ...t }))} />
              <fieldset className="group">
                <legend>Accessories <span>Choose any</span></legend>
                <div className="choices choices--list">
                  {accessoryOptions.map((a) => {
                    const on = config.accessories.includes(a.id);
                    const next = (on ? config.accessories.filter((x) => x !== a.id) : [...config.accessories, a.id]) as AccessoryId[];
                    const s = on ? { available: true } : optionStatus(config, 'accessories', { accessories: next });
                    return (
                      <label key={a.id} className="check-row">
                        <input type="checkbox" checked={on} onChange={() => update({ accessories: next })} aria-describedby={s.available ? undefined : `acc-${a.id}`} />
                        <span>
                          {a.name}
                          <small>{a.description}</small>
                          {!s.available && <small id={`acc-${a.id}`} style={{ color: 'var(--warn)' }}>{s.reason}</small>}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </>
          )}

          {step === 'review' && (
            <>
              <h2 id="step-title">Review your design</h2>
              <p>Check each part of your curtain system. Use Edit to change any section.</p>
              {errors.length === 0 ? (
                <Notice tone="success" role="status"><p><strong>Everything fits together.</strong> Your design passes the studio’s sample compatibility checks.</p></Notice>
              ) : (
                <Notice tone="error" role="status"><p><strong>{errors.length === 1 ? 'One thing needs' : `${errors.length} things need`} a change before you can submit.</strong> Each is listed below with a suggested fix.</p></Notice>
              )}
              <div style={{ marginTop: 'var(--space-5)' }}>
                <DesignSummary config={config} onEdit={(s) => goTo(s)} />
              </div>
            </>
          )}

          {stepIssues.length > 0 && (
            <div style={{ marginTop: 'var(--space-6)' }}>
              <IssueList issues={stepIssues} onFix={applyFix} />
            </div>
          )}

          {step !== 'review' && errors.length > 0 && stepIssues.length === 0 && (
            <p className="small muted" style={{ marginTop: 'var(--space-5)' }}>
              {errors.length === 1 ? 'One other section needs' : `${errors.length} items in other sections need`} attention; they’re marked in the steps above.
            </p>
          )}

          <div className="step-nav">
            {stepIndex > 0 ? (
              <button type="button" className="btn btn--ghost" onClick={() => goTo(STEPS[stepIndex - 1]!.id)}>
                <ArrowLeft /> {STEPS[stepIndex - 1]!.label}
              </button>
            ) : <span />}
            {step !== 'review' ? (
              <button type="button" className="btn" onClick={() => goTo(STEPS[stepIndex + 1]!.id)}>
                {STEPS[stepIndex + 1]!.label} <ArrowRight />
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn--ghost" onClick={() => download('curtain-design.json', exportDesignJson(config, measurements))}>
                  <Download width={18} /> Download configuration
                </button>
                {errors.length === 0 ? (
                  <Link to="/submit" className="btn btn--sage">Continue to upload and measure <ArrowRight /></Link>
                ) : (
                  <button type="button" className="btn btn--sage" aria-disabled="true" aria-describedby="submit-blocked" onClick={() => document.querySelector<HTMLButtonElement>('.issue-list button')?.focus()}>
                    Continue to upload and measure <ArrowRight />
                  </button>
                )}
              </div>
            )}
          </div>
          {step === 'review' && errors.length > 0 && <p id="submit-blocked" className="small muted" style={{ marginTop: 'var(--space-3)' }}>Resolve the items above to continue.</p>}
        </div>
      </div>
    </div>
  );
}
