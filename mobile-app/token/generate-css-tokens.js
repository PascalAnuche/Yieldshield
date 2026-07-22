const fs = require('fs').promises;
const path = require('path');

const files = {
  colors: 'agridag-colors.json',
  typography: 'agridag-typography.json',
  shadows: 'agridag-shadows.json',
};

const outputFile = 'tokens.css';

function kebabCase(value) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .replace(/[^a-zA-Z0-9-]/g, '')
    .toLowerCase();
}

function normalizeFontFamily(value) {
  const parts = value.split(',').map((part) => {
    const trimmed = part.trim();
    if (/\s/.test(trimmed) && !/^['"].*['"]$/.test(trimmed)) {
      return `"${trimmed}"`;
    }
    return trimmed;
  });
  return parts.join(', ');
}

function formatCssValue(value) {
  if (typeof value === 'number') {
    return `${value}`;
  }
  return String(value).trim();
}

function buildColorVariables(colors) {
  const lines = [];
  lines.push('  /* Color primitives */');
  for (const [scaleName, scaleValue] of Object.entries(colors)) {
    if (scaleName === 'surface') {
      continue;
    }

    if (typeof scaleValue === 'object' && scaleValue !== null) {
      for (const [shade, tokenData] of Object.entries(scaleValue)) {
        if (!tokenData || typeof tokenData !== 'object') continue;
        const hex = tokenData.hex;
        if (typeof hex !== 'string') continue;
        lines.push(`  --color-${kebabCase(scaleName)}-${kebabCase(shade)}: ${formatCssValue(hex)};`);
      }
    }
  }

  lines.push('');
  lines.push('  /* Color roles (UI should use these roles only) */');
  if (colors.surface && typeof colors.surface === 'object') {
    for (const [roleName, roleToken] of Object.entries(colors.surface)) {
      if (!roleToken || typeof roleToken !== 'object') continue;
      const hex = roleToken.hex;
      if (typeof hex !== 'string') continue;
      const roleKey = kebabCase(roleName);
      lines.push(`  --color-surface-${roleKey}: ${formatCssValue(hex)};`);
      lines.push(`  --color-${roleKey}: var(--color-surface-${roleKey});`);
    }
  }

  return lines.join('\n');
}

function buildTypographyVariables(typography) {
  const lines = [];
  lines.push('  /* Typography font families */');
  const fontFamilies = {};
  if (typography.fonts) {
    for (const [face, data] of Object.entries(typography.fonts)) {
      if (!data || typeof data !== 'object') continue;
      const family = data.family;
      const fallback = data.fallback;
      if (typeof family !== 'string') continue;
      const fontValue = fallback
        ? `${normalizeFontFamily(family)}, ${fallback}`
        : normalizeFontFamily(family);
      fontFamilies[family] = `--font-family-${kebabCase(face)}`;
      lines.push(`  --font-family-${kebabCase(face)}: ${fontValue};`);
      if (fallback) {
        lines.push(`  --font-family-${kebabCase(face)}-fallback: ${formatCssValue(fallback)};`);
      }
    }
  }

  lines.push('');
  lines.push('  /* Typography scale */');
  if (typography.scale) {
    for (const [scaleName, token] of Object.entries(typography.scale)) {
      if (!token || typeof token !== 'object') continue;
      const tokenName = token.token || scaleName;
      const prefix = `--font-${kebabCase(tokenName)}`;
      const family = token.font_family;
      const fontFamilyVar = fontFamilies[family];
      if (fontFamilyVar) {
        lines.push(`  ${prefix}-family: var(${fontFamilyVar});`);
      } else if (typeof family === 'string') {
        lines.push(`  ${prefix}-family: ${normalizeFontFamily(family)};`);
      }
      if (token.font_size_rem) {
        lines.push(`  ${prefix}-size: ${formatCssValue(token.font_size_rem)};`);
      }
      if (token.font_size_px !== undefined) {
        lines.push(`  ${prefix}-size-px: ${formatCssValue(token.font_size_px)}px;`);
      }
      if (token.line_height !== undefined) {
        lines.push(`  ${prefix}-line-height: ${formatCssValue(token.line_height)};`);
      }
      if (token.letter_spacing !== undefined) {
        lines.push(`  ${prefix}-letter-spacing: ${formatCssValue(token.letter_spacing)};`);
      }
      if (token.font_weight !== undefined) {
        lines.push(`  ${prefix}-weight: ${formatCssValue(token.font_weight)};`);
      }
      if (token.text_transform !== undefined) {
        lines.push(`  ${prefix}-text-transform: ${formatCssValue(token.text_transform)};`);
      }

      lines.push('');
    }
  }

  return lines.join('\n').trimEnd();
}

function buildShadowVariables(shadows) {
  const lines = [];
  lines.push('  /* Shadow tokens */');
  for (const [shadowName, shadowToken] of Object.entries(shadows)) {
    if (!shadowToken || typeof shadowToken !== 'object') continue;
    const value = shadowToken.value;
    if (typeof value !== 'string') continue;
    lines.push(`  --shadow-${kebabCase(shadowName)}: ${formatCssValue(value)};`);
  }
  return lines.join('\n');
}

async function generate() {
  const baseDir = __dirname;
  const colorPath = path.join(baseDir, files.colors);
  const typographyPath = path.join(baseDir, files.typography);
  const shadowsPath = path.join(baseDir, files.shadows);

  const [colorsRaw, typographyRaw, shadowsRaw] = await Promise.all([
    fs.readFile(colorPath, 'utf8'),
    fs.readFile(typographyPath, 'utf8'),
    fs.readFile(shadowsPath, 'utf8'),
  ]);

  const colors = JSON.parse(colorsRaw).colors || {};
  const typography = JSON.parse(typographyRaw);
  const shadows = JSON.parse(shadowsRaw).shadows || {};

  const content = [
    '/* Generated design tokens CSS */',
    '/*',
    '  - Color roles are intended for UI usage.',
    '  - Primitive palette values are available for system definitions and design tooling.',
    '  - Do not use primitive palette tokens directly in component styles; use color roles instead.',
    '*/',
    '',
    ':root {',
    buildColorVariables(colors),
    '',
    buildTypographyVariables(typography),
    '',
    buildShadowVariables(shadows),
    '}',
    '',
  ].join('\n');

  await fs.writeFile(path.join(baseDir, outputFile), content, 'utf8');
  console.log(`Wrote ${outputFile}`);
}

generate().catch((error) => {
  console.error(error);
  process.exit(1);
});
