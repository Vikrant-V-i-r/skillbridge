/** Tiny ANSI color helpers — no dependencies, works everywhere Bun runs. */

const isTTY = process.stdout.isTTY;
const NO_COLOR = process.env.NO_COLOR !== undefined;

function paint(code: string, text: string): string {
  if (!isTTY || NO_COLOR) return text;
  return `\x1b[${code}m${text}\x1b[0m`;
}

export const bold = (t: string) => paint("1", t);
export const dim = (t: string) => paint("2", t);
export const italic = (t: string) => paint("3", t);
export const underline = (t: string) => paint("4", t);

export const red = (t: string) => paint("31", t);
export const green = (t: string) => paint("32", t);
export const yellow = (t: string) => paint("33", t);
export const blue = (t: string) => paint("34", t);
export const magenta = (t: string) => paint("35", t);
export const cyan = (t: string) => paint("36", t);
export const white = (t: string) => paint("37", t);

export const bgRed = (t: string) => paint("41", t);
export const bgGreen = (t: string) => paint("42", t);
export const bgYellow = (t: string) => paint("43", t);
export const bgBlue = (t: string) => paint("44", t);
export const bgCyan = (t: string) => paint("46", t);
