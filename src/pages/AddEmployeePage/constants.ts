// Accepted formats:
// - any combination of uppercase Latin letters and digits, 6 or 7 chars total (AB1234, 1234AB, A1B2C3D)
// - AZE followed by exactly 8 digits (AZE12345678)
// - 2 letters followed by exactly 7 digits (AA1234567)
export const ID_CARD_PATTERN = /^(?:[A-Z0-9]{6,7}|AZE[0-9]{8}|[A-Z]{2}[0-9]{7})$/;
