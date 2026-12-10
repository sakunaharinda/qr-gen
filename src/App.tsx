import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import { ArrowDownToLine, ArrowUpRight, Check, CheckCheck, ChevronDown, Copy, ImagePlus, Link2, LoaderCircle, Monitor, Moon, Palette, QrCode, RotateCcw, Shapes, ShieldCheck, Sun, Upload, X } from 'lucide-react';
import { backgrounds, defaults, makeQrSvg, palettes, readLogo, svgToPng, validateUrl } from './qr';
import type { Center, Frame, Logo, LogoBacking, LogoSize, Pattern, QrSettings } from './qr';

type Theme = 'system' | 'light' | 'dark';
type Tab = 'style' | 'colors' | 'logo';
type Choice<T extends string | number> = { value: T; label: string; visual?: ReactNode };

function Choices<T extends string | number>({ label, value, options, onChange, hint, compact = false }: {
  label: string; value: T; options: Choice<T>[]; onChange: (value: T) => void; hint?: string; compact?: boolean;
}) {
  const name = useId();
  return <fieldset className={`choice-field ${compact ? 'compact' : ''}`}>
    <legend>{label}</legend>
    {hint && <p className="field-hint">{hint}</p>}
    <div className="choices" style={{ '--choices': options.length } as React.CSSProperties}>
      {options.map(option => <label key={option.value} className={`choice ${option.visual ? 'with-visual' : ''} ${value === option.value ? 'is-selected' : ''}`}>
        <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} />
        {option.visual && <span className="choice-visual" aria-hidden="true">{option.visual}</span>}
        <span>{option.label}</span>
      </label>)}
    </div>
  </fieldset>;
}

const cells = [[0, 0], [1, 0], [3, 0], [0, 1], [2, 1], [3, 1], [1, 2], [2, 2], [0, 3], [1, 3], [3, 3]];
function PatternSample({ pattern }: { pattern: Pattern }) {
  const radius = { square: 0, rounded: 1.6, dots: 3, 'extra-rounded': 2.6 }[pattern];
  return <svg viewBox="0 0 30 30" className="pattern-sample">{cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x * 8} y={y * 8} width="6" height="6" rx={radius} fill="currentColor" />)}</svg>;
}

function CornerSample({ frame = 'square', center = 'square', outer = true }: { frame?: Frame; center?: Center; outer?: boolean }) {
  const radius = { square: 0, rounded: 5.6, soft: 8 }[frame];
  const innerSize = 10;
  const innerRadius = { square: 0, rounded: 1.25, soft: 2.5 }[center];
  return <svg viewBox="0 0 32 32" className="corner-sample">
    {outer && <rect x="3" y="3" width="26" height="26" rx={radius} stroke="currentColor" strokeWidth="4" fill="none" />}
    <rect x={(32 - innerSize) / 2} y={(32 - innerSize) / 2} width={innerSize} height={innerSize} rx={innerRadius} fill="currentColor" />
  </svg>;
}

function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem('qr-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch { /* System preference remains available without storage. */ }
  return 'system';
}

export default function App() {
  const [url, setUrl] = useState('');
  const [settings, setSettings] = useState<QrSettings>({ ...defaults });
  const [logo, setLogo] = useState<Logo | null>(null);
  const [tab, setTab] = useState<Tab>('style');
  const [dockView, setDockView] = useState<Tab | 'preview'>('preview');
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [busy, setBusy] = useState<'copy' | 'download' | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const uploadVersion = useRef(0);
  const validation = useMemo(() => validateUrl(url), [url]);
  const empty = !url.trim();
  const preview = useMemo(() => {
    try {
      return { svg: makeQrSvg(validation.valid ? validation.url : 'https://example.com/', settings, logo), error: false };
    } catch {
      return { svg: '', error: true };
    }
  }, [validation, settings, logo]);
  const canExport = validation.valid && !preview.error && !uploading;

  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const update = () => {
      const resolved = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme;
      document.documentElement.dataset.theme = resolved;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#1b1719' : '#faf9f6');
    };
    update();
    media.addEventListener('change', update);
    try { localStorage.setItem('qr-theme', theme); } catch { /* Theme still works for this session. */ }
    return () => media.removeEventListener('change', update);
  }, [theme]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), notice.error ? 9000 : 4500);
    return () => clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setDockView(entry.target.id === 'customize' ? tab : 'preview');
      }
    }, { rootMargin: '-120px 0px -45% 0px', threshold: 0 });
    for (const id of ['customize', 'qr-preview']) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [tab]);

  function change<K extends keyof QrSettings>(key: K, value: QrSettings[K]) {
    setSettings(current => ({ ...current, [key]: value }));
    setNotice(null);
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    const version = ++uploadVersion.current;
    setUploading(true);
    setUploadError('');
    try {
      const image = await readLogo(file);
      if (version !== uploadVersion.current) return;
      setLogo(image);
      setSettings(current => ({ ...current, logoSize: current.logoSize === 'none' ? 'medium' : current.logoSize }));
      setNotice(null);
    } catch (error) {
      if (version === uploadVersion.current) setUploadError(error instanceof Error ? error.message : 'Could not read this image. Choose another file');
    } finally {
      if (version === uploadVersion.current) setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  }

  function removeLogo() {
    uploadVersion.current++;
    setLogo(null);
    setUploading(false);
    setUploadError('');
    change('logoSize', 'none');
  }

  async function exportImage(action: 'copy' | 'download') {
    if (!canExport || busy) return;
    setBusy(action);
    setNotice(null);
    try {
      if (action === 'copy') {
        if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
          throw new Error('Image copying is unavailable in this browser. Use Download PNG instead');
        }
        // Pass the promise immediately to preserve Safari's user activation.
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': svgToPng(preview.svg, settings.resolution) })]);
        setNotice({ text: `${settings.resolution.toLocaleString()} px PNG copied to clipboard` });
      } else {
        const blob = await svgToPng(preview.svg, settings.resolution);
        const source = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = source;
        anchor.download = `qr-${validation.valid ? validation.hostname.replace(/[^a-z\d.-]/gi, '-') : 'code'}-${settings.resolution}.png`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(source), 10000);
        setNotice({ text: `${settings.resolution.toLocaleString()} px PNG downloaded` });
      }
    } catch (error) {
      const denied = error instanceof DOMException && error.name === 'NotAllowedError';
      setNotice({ text: denied ? 'Clipboard access was blocked. Allow access in your browser, or use Download PNG' : error instanceof Error ? error.message : 'Could not export your QR code. Please try again', error: true });
    } finally {
      setBusy(null);
    }
  }

  function reset() {
    removeLogo();
    setSettings({ ...defaults });
    setNotice({ text: 'Design reset to defaults' });
  }

  const tabs: { id: Tab; label: string }[] = [{ id: 'style', label: 'Style' }, { id: 'colors', label: 'Colors' }, { id: 'logo', label: 'Logo' }];
  const ThemeIcon = theme === 'system' ? Monitor : theme === 'dark' ? Moon : Sun;

  return <>
    <a href="#editor" className="skip-link">Skip to QR editor</a>
    <header className="site-header container">
      <a className="brand" href="./" aria-label="QR code generator home"><QrCode aria-hidden="true" /><span>QR code generator<span className="brand-period">.</span></span></a>
      <div className="header-actions">
        <a className="portfolio-link" href="https://sakunah.com" target="_blank" rel="noreferrer">By Sakuna<ArrowUpRight aria-hidden="true" /></a>
        <div className="theme-select"><ThemeIcon aria-hidden="true" /><select aria-label="Color theme" value={theme} onChange={event => setTheme(event.target.value as Theme)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select><ChevronDown aria-hidden="true" /></div>
      </div>
    </header>

    <main id="editor" className="container">
      <div className="page-intro">
        <div><h1>A QR code, made yours<span className="heading-period">.</span></h1><p>Your link, your colors, your finishing touch</p></div>
        <span className="privacy-note"><ShieldCheck aria-hidden="true" />Made entirely in your browser</span>
      </div>

      <div className="workspace">
        <div className="destination">
          <div className="section-heading"><label htmlFor="website-url">Where should it take you?</label><span>Website URL</span></div>
          <div className={`url-input ${!empty && !validation.valid ? 'has-error' : ''}`}>
            <Link2 aria-hidden="true" />
            <input id="website-url" type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} placeholder="your-website.com" value={url} maxLength={2001} aria-describedby="url-help" aria-invalid={!empty && !validation.valid} onChange={event => { setUrl(event.target.value); setNotice(null); }} />
            {url && <button className="icon-button" aria-label="Clear website URL" onClick={() => setUrl('')}><X aria-hidden="true" /></button>}
            {canExport && <Check className="url-check" aria-label="Valid website URL" />}
          </div>
          <p id="url-help" className={`input-help ${!empty && !validation.valid ? 'error-text' : ''}`}>{!empty && !validation.valid ? validation.message : 'Paste a link. We’ll add https:// if it’s missing'}</p>
        </div>

        <section id="customize" className="design-editor" aria-label="Customize your QR code">
          <div className="editor-toolbar">
            <div role="tablist" aria-label="Customization categories" className="tabs">
              {tabs.map((item, index) => <button key={item.id} ref={element => { tabRefs.current[index] = element; }} role="tab" id={`tab-${item.id}`} aria-selected={tab === item.id} aria-controls={`panel-${item.id}`} tabIndex={tab === item.id ? 0 : -1} onClick={() => { setTab(item.id); setDockView(item.id); }} onKeyDown={event => {
                let next = index;
                if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
                else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
                else if (event.key === 'Home') next = 0;
                else if (event.key === 'End') next = tabs.length - 1;
                else return;
                event.preventDefault(); setTab(tabs[next].id); setDockView(tabs[next].id); tabRefs.current[next]?.focus();
              }}>{item.label}{item.id === 'logo' && logo && <span className="logo-dot" />}</button>)}
            </div>
            <div className="toolbar-actions"><button className="reset-button" onClick={reset}><RotateCcw aria-hidden="true" /><span>Reset</span></button></div>
          </div>

          <div id="panel-style" role="tabpanel" aria-labelledby="tab-style" hidden={tab !== 'style'} tabIndex={0} className="tab-panel">
            <Choices<Pattern> label="Code pattern" value={settings.pattern} onChange={value => change('pattern', value)} options={[
              { value: 'square', label: 'Square', visual: <PatternSample pattern="square" /> },
              { value: 'rounded', label: 'Rounded', visual: <PatternSample pattern="rounded" /> },
              { value: 'dots', label: 'Dots', visual: <PatternSample pattern="dots" /> },
              { value: 'extra-rounded', label: 'Soft', visual: <PatternSample pattern="extra-rounded" /> },
            ]} />
            <div className="corner-options">
              <Choices<Frame> label="Corner frames" value={settings.frame} onChange={value => change('frame', value)} options={[
                { value: 'square', label: 'Square', visual: <CornerSample /> },
                { value: 'rounded', label: 'Rounded', visual: <CornerSample frame="rounded" /> },
                { value: 'soft', label: 'Soft', visual: <CornerSample frame="soft" /> },
              ]} />
              <Choices<Center> label="Corner centers" value={settings.center} onChange={value => change('center', value)} options={[
                { value: 'square', label: 'Square', visual: <CornerSample outer={false} /> },
                { value: 'rounded', label: 'Rounded', visual: <CornerSample outer={false} center="rounded" /> },
                { value: 'soft', label: 'Soft', visual: <CornerSample outer={false} center="soft" /> },
              ]} />
            </div>
            <Choices<QrSettings['margin']> label="Outer margin" hint="A little breathing room helps scanners find your code" value={settings.margin} onChange={value => change('margin', value)} options={[
              { value: 4, label: 'Standard' }, { value: 6, label: 'Spacious' }, { value: 8, label: 'Extra spacious' },
            ]} compact />
            <p className="defaults-note">Starts with square shapes and a standard margin</p>
          </div>

          <div id="panel-colors" role="tabpanel" aria-labelledby="tab-colors" hidden={tab !== 'colors'} tabIndex={0} className="tab-panel">
            <Choices<QrSettings['palette']> label="Code color" hint="Five deep shades, chosen for contrast" value={settings.palette} onChange={value => change('palette', value)} options={palettes.map(palette => ({ value: palette.id, label: palette.label, visual: <span className="color-swatch" style={{ backgroundColor: palette.color }} /> }))} />
            <Choices<QrSettings['background']> label="Background" value={settings.background} onChange={value => change('background', value)} options={backgrounds.map(background => ({ value: background.id, label: background.label, visual: <span className={`background-swatch ${background.id === 'transparent' ? 'transparency' : ''}`} style={background.color ? { backgroundColor: background.color } : {}} /> }))} />
            <Choices<QrSettings['cornerColor']> label="Corner color" value={settings.cornerColor} onChange={value => change('cornerColor', value)} options={[
              { value: 'match', label: 'Match', visual: <span className="color-swatch" style={{ backgroundColor: palettes.find(palette => palette.id === settings.palette)!.color }}><Link2 /></span> },
              ...palettes.filter(palette => palette.id !== 'charcoal').map(palette => ({ value: palette.id, label: palette.label, visual: <span className="color-swatch" style={{ backgroundColor: palette.color }} /> })),
            ]} />
            {settings.background === 'transparent' && <p className="inline-note"><ShieldCheck aria-hidden="true" />Place transparent codes on a plain, light background</p>}
            <p className="defaults-note">Starts with black on white and matching corners</p>
          </div>

          <div id="panel-logo" role="tabpanel" aria-labelledby="tab-logo" hidden={tab !== 'logo'} tabIndex={0} className="tab-panel">
            <div className="upload-heading"><h2>Your logo, at the center</h2><p>Add a small signature to your QR code</p></div>
            <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" aria-label="Upload logo" className="visually-hidden" tabIndex={-1} onChange={(event: ChangeEvent<HTMLInputElement>) => { void upload(event.target.files?.[0]); }} />
            {!logo ? <button className={`upload-zone ${dragging ? 'is-dragging' : ''}`} disabled={uploading} onClick={() => fileInput.current?.click()} onDragOver={event => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={event => { event.preventDefault(); setDragging(false); void upload(event.dataTransfer.files[0]); }}>
              {uploading ? <LoaderCircle className="loading-icon" aria-hidden="true" /> : <ImagePlus aria-hidden="true" />}
              <strong>{uploading ? 'Reading your image…' : 'Drop your logo here, or browse'}</strong>
              <span>PNG, JPEG, WebP or SVG · up to 5 MB</span>
            </button> : <div className="uploaded-logo">
              <div className="logo-thumb transparency"><img src={logo.dataUrl} alt="Uploaded logo" /></div><div className="logo-file"><strong>{logo.name}</strong><span>{uploading ? 'Reading replacement…' : 'Kept in this tab only'}</span></div>
              <button className="icon-button" aria-label="Replace logo" onClick={() => fileInput.current?.click()} disabled={uploading}><Upload aria-hidden="true" /></button><button className="icon-button" aria-label="Remove logo" onClick={removeLogo}><X aria-hidden="true" /></button>
            </div>}
            {uploadError && <p className="error-text upload-error" role="alert">{uploadError}</p>}
            {logo && <>
              <Choices<LogoSize> label="Logo size" value={settings.logoSize} onChange={value => change('logoSize', value)} options={[
                { value: 'none', label: 'Hidden' }, { value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' },
              ]} compact />
              <Choices<LogoBacking> label="Logo backing" value={settings.logoBacking} onChange={value => change('logoBacking', value)} options={[
                { value: 'square', label: 'White square' }, { value: 'rounded', label: 'White rounded' }, { value: 'none', label: 'None' },
              ]} compact />
              <p className="inline-note"><ShieldCheck aria-hidden="true" />Keep your logo simple and scan-test before printing</p>
            </>}
            <p className="defaults-note">No logo by default · medium size and rounded backing after upload</p>
          </div>
        </section>

        <aside id="qr-preview" className="preview-column" aria-label="QR preview and export">
          <div className="preview-header"><h2>Your QR code</h2><span className="live-label"><span />Live preview</span></div>
          <div className={`preview-stage ${settings.background === 'transparent' ? 'transparency' : ''} ${!empty && !validation.valid || preview.error ? 'invalid-preview' : ''}`}>
            {(!empty && !validation.valid) || preview.error ? <div className="preview-empty"><Link2 aria-hidden="true" /><h3>Let’s get that link right</h3><p>{preview.error ? 'Try a shorter website URL' : 'Fix the website URL to preview your code'}</p></div> : <img className={`qr-image ${empty ? 'is-example' : ''}`} src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(preview.svg)}`} alt={validation.valid ? `QR code for ${validation.url}` : 'Example QR code for example.com — enter your own URL to generate a code'} width="1024" height="1024" />}
          </div>
          <div className="destination-caption"><span>{validation.valid ? validation.hostname : empty ? 'Your next connection starts here' : 'Waiting for a valid link'}</span><span className="preview-status">{validation.valid && !preview.error ? <><Check aria-hidden="true" />Ready to export</> : empty ? 'Example preview' : 'Check URL'}</span></div>
          <div className="export-controls">
            <Choices<QrSettings['resolution']> label="PNG resolution" value={settings.resolution} onChange={value => change('resolution', value)} options={[
              { value: 512, label: '512' }, { value: 1024, label: '1024' }, { value: 2048, label: '2048' }, { value: 4096, label: '4096' },
            ]} compact />
            <div className="resolution-help"><span>{settings.resolution.toLocaleString()} × {settings.resolution.toLocaleString()} px</span><span>{settings.resolution >= 2048 ? 'High resolution' : 'For screens'}</span></div>
            <div className="export-actions">
              <button className="button secondary" disabled={!canExport || busy !== null} onClick={() => { void exportImage('copy'); }}>{busy === 'copy' ? <LoaderCircle className="loading-icon" aria-hidden="true" /> : notice && !notice.error && notice.text.includes('copied') ? <CheckCheck aria-hidden="true" /> : <Copy aria-hidden="true" />}<span>{busy === 'copy' ? 'Copying…' : 'Copy PNG'}</span></button>
              <button className="button primary" disabled={!canExport || busy !== null} onClick={() => { void exportImage('download'); }}>{busy === 'download' ? <LoaderCircle className="loading-icon" aria-hidden="true" /> : <ArrowDownToLine aria-hidden="true" />}<span>{busy === 'download' ? 'Preparing…' : 'Download PNG'}</span></button>
            </div>
            {empty && <p className="export-prompt">Add your website URL to copy or download</p>}
            <div className={`export-notice ${notice?.error ? 'error-text' : ''}`} aria-live="polite" role="status">{notice?.text || '\u00a0'}</div>
          </div>
          <div className="scan-note"><ShieldCheck aria-hidden="true" /><p>High error correction is always on<span>Scan with your phone before sharing or printing</span></p></div>
        </aside>
      </div>
    </main>
    <nav className="mobile-dock" aria-label="QR editor navigation">
      <a href="#customize" aria-label="Style settings" aria-current={dockView === 'style' ? 'location' : undefined} onClick={() => { setTab('style'); setDockView('style'); }}><Shapes aria-hidden="true" /><span>Style</span></a>
      <a href="#customize" aria-label="Color settings" aria-current={dockView === 'colors' ? 'location' : undefined} onClick={() => { setTab('colors'); setDockView('colors'); }}><Palette aria-hidden="true" /><span>Colors</span></a>
      <a href="#customize" aria-label="Logo settings" aria-current={dockView === 'logo' ? 'location' : undefined} onClick={() => { setTab('logo'); setDockView('logo'); }}><ImagePlus aria-hidden="true" /><span>Logo</span></a>
      <a href="#qr-preview" aria-label="QR preview" aria-current={dockView === 'preview' ? 'location' : undefined} onClick={() => setDockView('preview')}><QrCode aria-hidden="true" /><span>Preview</span></a>
    </nav>
    <footer className="site-footer container"><span>A small tool for wherever your link takes you</span><span>Your URL and logo stay in your browser</span></footer>
  </>;
}
