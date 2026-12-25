export type RhythmoraSettings = {
  displayName: string
}

export function normalizeDisplayName(displayName: string) {
  const trimmedName = displayName.trim()
  return trimmedName.toLocaleLowerCase() === 'guest' ? '' : trimmedName
}
