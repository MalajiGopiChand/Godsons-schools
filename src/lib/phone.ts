export function isValidPhone(value: string) {
  const formatted = value.trim();
  const digits = formatted.replace(/\D/g, '');
  return (
    /^\+?[\d\s()-]+$/.test(formatted) &&
    formatted.length <= 20 &&
    digits.length >= 8 &&
    digits.length <= 15
  );
}
