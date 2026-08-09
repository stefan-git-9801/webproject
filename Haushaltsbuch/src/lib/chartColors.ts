// Validated categorical palette (dataviz skill, references/palette.md).
// Fixed hue order — never cycled. Slot 2 (green) = income, slot 8 (red) = expense.
export const CATEGORICAL_LIGHT = [
  "#2a78d6", // 1 blue
  "#008300", // 2 green
  "#e87ba4", // 3 magenta
  "#eda100", // 4 yellow
  "#1baf7a", // 5 aqua
  "#eb6834", // 6 orange
  "#4a3aa7", // 7 violet
  "#e34948", // 8 red
];

export const CATEGORICAL_DARK = [
  "#3987e5", // 1 blue
  "#008300", // 2 green
  "#d55181", // 3 magenta
  "#c98500", // 4 yellow
  "#199e70", // 5 aqua
  "#d95926", // 6 orange
  "#9085e9", // 7 violet
  "#e66767", // 8 red
];

export const INCOME_COLOR = { light: CATEGORICAL_LIGHT[1], dark: CATEGORICAL_DARK[1] };
export const EXPENSE_COLOR = { light: CATEGORICAL_LIGHT[7], dark: CATEGORICAL_DARK[7] };

export function useChartPalette(): string[] {
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? CATEGORICAL_DARK : CATEGORICAL_LIGHT;
}

export function useIncomeExpenseColors(): { income: string; expense: string } {
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  return {
    income: prefersDark ? INCOME_COLOR.dark : INCOME_COLOR.light,
    expense: prefersDark ? EXPENSE_COLOR.dark : EXPENSE_COLOR.light,
  };
}
