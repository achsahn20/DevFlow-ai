export function asSingleString(value: unknown) {
  if (Array.isArray(value)) {
    return value[0];
  }

  return typeof value === "string" ? value : "";
}

export function optionalSingleString(value: unknown) {
  if (Array.isArray(value)) {
    return typeof value[0] === "string" ? value[0] : undefined;
  }

  return typeof value === "string" ? value : undefined;
}
