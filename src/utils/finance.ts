export const rupeeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatPaise(amountPaise: number) {
  return rupeeFormatter.format(amountPaise / 100)
}

export function formatPaiseInput(amountPaise: number) {
  const rupees = Math.floor(amountPaise / 100)
  const paise = String(amountPaise % 100).padStart(2, '0')
  return `${rupees}.${paise}`
}

export function parseAmountToPaise(value: string) {
  const amount = value.trim()
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(amount)
  if (!match) return null

  const rupees = Number(match[1])
  const paise = Number((match[2] ?? '').padEnd(2, '0'))
  const amountPaise = rupees * 100 + paise
  return Number.isSafeInteger(amountPaise) && amountPaise > 0 ? amountPaise : null
}

export function isValidMonthKey(value: string) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value)
}
