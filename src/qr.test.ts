import { describe, expect, it } from 'vitest';
import { defaults, makeQrSvg, validateUrl } from './qr';

describe('URL destinations', () => {
  it('normalizes scheme-less URLs and preserves query strings and fragments', () => {
    expect(validateUrl(' example.com/path?q=hello#details ')).toMatchObject({ valid: true, url: 'https://example.com/path?q=hello#details' });
    expect(validateUrl('http://example.com')).toMatchObject({ valid: true, url: 'http://example.com/' });
  });
  it.each(['', 'hello', 'example .com', 'javascript:alert(1)', 'ftp://example.com', 'https://', 'https://name:password@example.com'])('rejects invalid or non-website destinations: %s', value => {
    expect(validateUrl(value).valid).toBe(false);
  });
  it('accepts international destinations and rejects excessive encoded content', () => {
    expect(validateUrl('https://例え.jp/作品')).toMatchObject({ valid: true, hostname: 'xn--r8jz45g.jp' });
    expect(validateUrl(`https://example.com/${'a'.repeat(1300)}`).valid).toBe(false);
  });
});

describe('QR output', () => {
  it('keeps transparent backgrounds transparent and exports no UI theme color', () => {
    const svg = makeQrSvg('https://example.com/', { ...defaults, background: 'transparent' });
    expect(svg).not.toContain('fill="#ffffff"');
    expect(svg).not.toContain('var(');
  });
  it('keeps all URL data out of SVG markup', () => {
    const svg = makeQrSvg('https://example.com/?q=<script>alert(1)</script>', defaults);
    expect(svg).not.toContain('<script>');
    expect(svg).not.toContain('example.com');
  });
});
