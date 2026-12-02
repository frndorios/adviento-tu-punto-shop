import type { VoucherContent } from '../types/advent'

interface VoucherTicketProps {
  voucher: VoucherContent
  senderName: string
  compact?: boolean
}

export function VoucherTicket({ voucher, senderName, compact = false }: VoucherTicketProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border-2 border-dashed border-[#b8893d] bg-gradient-to-br from-[#fff7dc] via-[#fcecc2] to-[#f7dea0] text-center shadow-sm ${
        compact ? 'px-4 py-3' : 'px-6 py-6 sm:px-8 sm:py-7'
      }`}
    >
      {/* Decorative ticket punch-outs */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border-r-2 border-dashed border-[#b8893d] bg-[#fffdf8]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border-l-2 border-dashed border-[#b8893d] bg-[#fffdf8]"
      />

      <p
        className={`font-bold uppercase tracking-[0.18em] text-[#9b1028] ${
          compact ? 'text-[10px]' : 'text-xs'
        }`}
      >
        Vale por
      </p>
      <p
        className={`font-serif-display mt-1.5 font-medium text-[#2a1014] ${
          compact ? 'text-base leading-snug' : 'text-2xl sm:text-[28px] leading-snug'
        }`}
      >
        {voucher.title}
      </p>
      <p className={`mt-2 text-[#7a5a2c] ${compact ? 'text-[11px]' : 'text-xs sm:text-sm'}`}>
        {voucher.subtitle?.trim() || 'Canjeable cuando tú quieras'} · Firmado: {senderName}
      </p>
    </div>
  )
}
