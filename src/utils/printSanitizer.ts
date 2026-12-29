/**
 * Utility helpers to guarantee watermark-free, system-chrome-free printing and PDF/Office exports.
 * Strips auto-injected branding headers/footers (e.g. "· Pejabat Lembar", "· 9 Live Sheets", "pejabat.org")
 * while keeping genuine user-authored document headers/footers intact.
 */
const SYSTEM_PRINT_CHROME_PATTERN =
  /(pejabat\.org|pejabat\s+(surat|lembar|bentang|pdf|malaysia)|live\s+sheets|dijana\s+dengan\s+formula\s+automatik|helaian\s+berformula\s+automatik|bentang\s+2\.0|pejabat\s+2\.0)/i;

export function sanitizePrintChromeText(raw?: string | null): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (SYSTEM_PRINT_CHROME_PATTERN.test(trimmed)) return '';
  return trimmed;
}

export function isSystemPrintChromeText(raw?: string | null): boolean {
  const trimmed = (raw || '').trim();
  if (!trimmed) return false;
  return SYSTEM_PRINT_CHROME_PATTERN.test(trimmed);
}
