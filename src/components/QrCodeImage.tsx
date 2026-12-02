import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

interface QrCodeImageProps {
  value: string
  size?: number
  darkColor?: string
  lightColor?: string
  className?: string
  alt?: string
}

export function QrCodeImage({
  value,
  size = 160,
  darkColor = '#2a1014',
  lightColor = '#ffffff',
  className = '',
  alt = 'Código QR',
}: QrCodeImageProps) {
  const [dataUrl, setDataUrl] = useState<string>('')

  useEffect(() => {
    let active = true
    if (!value) return
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      color: { dark: darkColor, light: lightColor },
    })
      .then((url) => {
        if (active) setDataUrl(url)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [value, size, darkColor, lightColor])

  if (!dataUrl) {
    return <div style={{ width: size, height: size }} className={`animate-pulse rounded-lg bg-[#f3e9de] ${className}`} />
  }

  return <img src={dataUrl} alt={alt} width={size} height={size} className={`rounded-lg ${className}`} />
}
