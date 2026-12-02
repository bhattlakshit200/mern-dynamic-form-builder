/**
 * Escapes a single cell according to RFC 4180 and neutralizes CSV formula injection.
 */
export const escapeCsvCell = (rawValue) => {
  if (rawValue === null || rawValue === undefined) {
    return '""';
  }

  let text = Array.isArray(rawValue)
    ? rawValue.join('; ')
    : String(rawValue);

  // Neutralize spreadsheet formula injection when opened in Excel/Sheets
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }

  const escaped = text.replace(/"/g, '""');
  return `"${escaped}"`;
};

/**
 * Builds an RFC 4180 CSV string with UTF-8 BOM for reliable Excel compatibility.
 */
export const buildCsv = (headers, rows) => {
  const headerLine = headers.map((h) => escapeCsvCell(h)).join(',');
  const dataLines = rows.map((row) =>
    row.map((cell) => escapeCsvCell(cell)).join(',')
  );
  return `\uFEFF${[headerLine, ...dataLines].join('\r\n')}`;
};
