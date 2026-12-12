export const PROCESS_PALETTE = [
  "#3b82f6", // Blue
  "#8b5cf6", // Purple
  "#06b6d4", // Cyan
  "#ec4899", // Pink
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#6366f1", // Indigo
  "#14b8a6", // Teal
  "#f43f5e", // Rose
  "#a855f7", // Violet
] as const;

export const IDLE_COLOR = "#334155";

export function getProcessColor(index: number, customColor?: string): string {
  if (customColor && customColor.trim().length > 0) {
    return customColor;
  }
  return PROCESS_PALETTE[Math.abs(index) % PROCESS_PALETTE.length];
}
