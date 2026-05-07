export function normalizeBarcode(input: string): string {
  return input.replace(/[\s-]/g, "").trim().toLowerCase();
}
