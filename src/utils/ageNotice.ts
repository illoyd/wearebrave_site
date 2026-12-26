const OLD_AFTER_YEARS = 3;

/** A dated-content warning for older writing, or undefined if it's recent. */
export function ageNotice(
  pubDatetime: Date,
  modDatetime?: Date | null
): string | undefined {
  const year = (modDatetime ?? pubDatetime).getUTCFullYear();
  if (new Date().getUTCFullYear() - year < OLD_AFTER_YEARS) return undefined;
  return `Written in ${pubDatetime.getUTCFullYear()}. Facts, links and opinions here may be out of date.`;
}
