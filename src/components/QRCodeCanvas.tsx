import React, { useEffect, useRef } from 'react'
import QRCode from 'qrcode'

interface QRCodeProps {
  value: string
  size?: number
  className?: string
  includeMargin?: boolean
}

/**
 * Production ISO/IEC 18004 Standard Compliant QR Code Generator.
 * Fully readable by iOS Camera, Android Google Lens, and all physical barcode scanners.
 */
export const QRCodeCanvas: React.FC<QRCodeProps> = ({
  value,
  size = 180,
  className = '',
  includeMargin = true
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (canvasRef.current && value) {
      QRCode.toCanvas(canvasRef.current, value, {
        width: size,
        margin: includeMargin ? 2 : 0,
        color: {
          dark: '#0f172a',
          light: '#ffffff'
        },
        errorCorrectionLevel: 'M'
      }).catch(err => {
        console.error('Failed to render real QR code:', err)
      })
    }
  }, [value, size, includeMargin])

  return (
    <div
      className={`inline-flex items-center justify-center p-2 bg-white rounded-xl shadow-md border border-slate-200 ${className}`}
    >
      <canvas ref={canvasRef} />
    </div>
  )
}
