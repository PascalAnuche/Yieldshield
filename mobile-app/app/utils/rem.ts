/**
 * rem-based sizing for React Native. RN styles take density-independent numbers (no CSS units),
 * so this maps rem values onto the web-standard 16px root — rem(0.875) === 14. OS font scaling
 * (allowFontScaling, on by default) provides the user-scaling behaviour rem gives on the web.
 */

const ROOT_FONT_SIZE = 16;

export const rem = (value: number): number => value * ROOT_FONT_SIZE;
