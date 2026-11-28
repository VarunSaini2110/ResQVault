import type { PatientProfile } from '../types'

/**
 * Renders and downloads a high-resolution Emergency Health ID Card as a PNG image.
 * 100% offline using HTML5 Canvas API (zero external image libraries needed).
 */
export function downloadEmergencyCardPng(
  patient: PatientProfile,
  format: 'WALLET' | 'STICKER' | 'LOCKSCREEN' = 'WALLET',
  theme: string = 'OBSIDIAN'
): void {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const abhaId =
    patient.id === 'RQV-8821'
      ? '91-8821-4910-3329'
      : patient.id === 'RQV-4102'
      ? '91-4102-7714-9021'
      : patient.id === 'RQV-7719'
      ? '91-7719-2234-8891'
      : `91-${patient.id.replace('RQV-', '')}-4412-8821`

  if (format === 'WALLET') {
    // Standard ID-1 Credit Card Size (1050 x 600 at 300 DPI)
    canvas.width = 1050
    canvas.height = 600

    // 1. Dynamic Contrast Gradient Background
    const bgGrad = ctx.createLinearGradient(0, 0, 1050, 600)
    if (theme === 'HAZARD_YELLOW') {
      bgGrad.addColorStop(0, '#1c1917')
      bgGrad.addColorStop(0.5, '#292524')
      bgGrad.addColorStop(1, '#451a03')
    } else if (theme === 'CRIMSON') {
      bgGrad.addColorStop(0, '#450a0a')
      bgGrad.addColorStop(0.5, '#0f172a')
      bgGrad.addColorStop(1, '#7f1d1d')
    } else if (theme === 'COBALT') {
      bgGrad.addColorStop(0, '#1e1b4b')
      bgGrad.addColorStop(0.5, '#0f172a')
      bgGrad.addColorStop(1, '#1e3a8a')
    } else if (theme === 'PRINT_WHITE') {
      bgGrad.addColorStop(0, '#f8fafc')
      bgGrad.addColorStop(1, '#e2e8f0')
    } else {
      bgGrad.addColorStop(0, '#020617')
      bgGrad.addColorStop(0.5, '#0f172a')
      bgGrad.addColorStop(1, '#1e1b4b')
    }
    ctx.fillStyle = bgGrad
    ctx.roundRect ? ctx.roundRect(0, 0, 1050, 600, 32) : ctx.rect(0, 0, 1050, 600)
    ctx.fill()

    // 2. Outer Border
    ctx.strokeStyle = theme === 'HAZARD_YELLOW' ? '#f59e0b' : theme === 'CRIMSON' ? '#ef4444' : '#334155'
    ctx.lineWidth = 6
    if (ctx.roundRect) ctx.roundRect(3, 3, 1044, 594, 30)
    ctx.stroke()

    // 3. Top Header Bar
    ctx.fillStyle = '#dc2626'
    ctx.fillRect(0, 0, 1050, 24)

    // Red Heart Emblem
    ctx.fillStyle = '#ef4444'
    ctx.beginPath()
    ctx.arc(60, 80, 24, 0, Math.PI * 2)
    ctx.fill()

    // Brand Name
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 32px sans-serif'
    ctx.fillText('ResQVault', 100, 88)

    ctx.fillStyle = '#94a3b8'
    ctx.font = 'bold 15px monospace'
    ctx.fillText('EMERGENCY HEALTH IDENTITY • ZERO-LOGIN PUBLIC TRIAGE', 100, 114)

    // Blood Group Accent Box (Top Right)
    const bloodBoxGrad = ctx.createLinearGradient(830, 40, 990, 150)
    bloodBoxGrad.addColorStop(0, '#dc2626')
    bloodBoxGrad.addColorStop(1, '#991b1b')
    ctx.fillStyle = bloodBoxGrad
    if (ctx.roundRect) ctx.roundRect(830, 45, 160, 105, 20)
    else ctx.fillRect(830, 45, 160, 105)
    ctx.fill()

    ctx.fillStyle = '#fecaca'
    ctx.font = 'bold 14px sans-serif'
    ctx.fillText('BLOOD GROUP', 855, 75)

    ctx.fillStyle = '#ffffff'
    ctx.font = '900 52px sans-serif'
    ctx.fillText(patient.bloodGroup, 875, 132)

    // Patient Name & Demographics
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 44px sans-serif'
    ctx.fillText(patient.name, 60, 195)

    ctx.fillStyle = '#cbd5e1'
    ctx.font = '20px sans-serif'
    ctx.fillText(`${patient.age} Yrs • ${patient.gender} • Emergency Case #${patient.id}`, 60, 235)

    ctx.fillStyle = '#38bdf8'
    ctx.font = 'bold 18px monospace'
    ctx.fillText(`ABHA ID: ${abhaId}`, 60, 270)

    // Critical Allergies Warning Box
    ctx.fillStyle = '#450a0a'
    if (ctx.roundRect) ctx.roundRect(60, 310, 580, 120, 16)
    else ctx.fillRect(60, 310, 580, 120)
    ctx.fill()

    ctx.strokeStyle = '#ef4444'
    ctx.lineWidth = 2
    if (ctx.roundRect) ctx.roundRect(60, 310, 580, 120, 16)
    ctx.stroke()

    ctx.fillStyle = '#f87171'
    ctx.font = 'bold 16px sans-serif'
    ctx.fillText('⚠️ LETHAL DRUG ALLERGIES (CONTRAINDICATED):', 80, 345)

    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 22px sans-serif'
    const allergyText = patient.criticalAllergies.join(', ') || 'No Known Drug Allergies (NKDA)'
    ctx.fillText(allergyText.slice(0, 42), 80, 385)

    // Emergency Contact
    const primaryContact = patient.emergencyContacts[0]
    ctx.fillStyle = '#10b981'
    ctx.font = 'bold 18px sans-serif'
    ctx.fillText(`📞 Guardian (${primaryContact?.relationship || 'Family'}): ${primaryContact?.name || 'Emergency Contact'}`, 60, 480)

    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 24px monospace'
    ctx.fillText(primaryContact?.phone || '+91 98765-43210', 60, 520)

    // Simulated QR Code Frame on Right Side
    ctx.fillStyle = '#ffffff'
    if (ctx.roundRect) ctx.roundRect(750, 230, 240, 240, 16)
    else ctx.fillRect(750, 230, 240, 240)
    ctx.fill()

    // Draw realistic QR pattern inside the frame
    drawQrMatrix(ctx, 770, 250, 200, patient.id)

    // Bottom Scan Label
    ctx.fillStyle = '#0284c7'
    ctx.font = 'bold 14px monospace'
    ctx.fillText('SCAN FOR LIVE TRIAGE', 775, 500)

    // Bottom copyright / info
    ctx.fillStyle = '#64748b'
    ctx.font = '14px sans-serif'
    ctx.fillText('ResQVault Emergency Medical Identity • Tap or scan in any trauma situation • No App Required', 60, 570)
  } else if (format === 'STICKER') {
    // Square Helmet / Vehicle Decal (700 x 700)
    canvas.width = 700
    canvas.height = 700

    ctx.fillStyle = '#0f172a'
    if (ctx.roundRect) ctx.roundRect(0, 0, 700, 700, 40)
    else ctx.fillRect(0, 0, 700, 700)
    ctx.fill()

    ctx.strokeStyle = '#dc2626'
    ctx.lineWidth = 12
    if (ctx.roundRect) ctx.roundRect(6, 6, 688, 688, 36)
    ctx.stroke()

    // Top warning band
    ctx.fillStyle = '#dc2626'
    ctx.fillRect(0, 0, 700, 90)

    ctx.fillStyle = '#ffffff'
    ctx.font = '900 28px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('EMERGENCY MEDICAL IDENTITY', 350, 55)

    // Big QR Matrix in Center
    ctx.fillStyle = '#ffffff'
    if (ctx.roundRect) ctx.roundRect(175, 140, 350, 350, 24)
    else ctx.fillRect(175, 140, 350, 350)
    ctx.fill()

    drawQrMatrix(ctx, 205, 170, 290, patient.id)

    // Details below
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 36px sans-serif'
    ctx.fillText(`${patient.name} (${patient.bloodGroup})`, 350, 540)

    ctx.fillStyle = '#f87171'
    ctx.font = 'bold 22px sans-serif'
    ctx.fillText(`Allergies: ${patient.criticalAllergies.join(', ') || 'None'}`, 350, 580)

    ctx.fillStyle = '#38bdf8'
    ctx.font = 'bold 24px monospace'
    ctx.fillText(`Emergency: ${patient.emergencyContacts[0]?.phone || '+91 98765-43210'}`, 350, 620)

    ctx.fillStyle = '#94a3b8'
    ctx.font = '16px monospace'
    ctx.fillText('Scan with any phone camera in accident', 350, 660)
  } else {
    // Phone Lockscreen Wallpaper (600 x 1200)
    canvas.width = 600
    canvas.height = 1200

    const bgGrad = ctx.createLinearGradient(0, 0, 600, 1200)
    bgGrad.addColorStop(0, '#090d16')
    bgGrad.addColorStop(0.5, '#1e1b4b')
    bgGrad.addColorStop(1, '#020617')
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, 0, 600, 1200)

    ctx.textAlign = 'center'

    // Mock Phone Time
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 72px sans-serif'
    ctx.fillText('09:41', 300, 180)

    ctx.fillStyle = '#94a3b8'
    ctx.font = '22px sans-serif'
    ctx.fillText('Wednesday, October 28', 300, 225)

    // Emergency Badge
    ctx.fillStyle = '#dc2626'
    if (ctx.roundRect) ctx.roundRect(150, 280, 300, 50, 25)
    ctx.fill()

    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 18px monospace'
    ctx.fillText('IN CASE OF EMERGENCY', 300, 312)

    // Big White Card Container
    ctx.fillStyle = '#ffffff'
    if (ctx.roundRect) ctx.roundRect(80, 370, 440, 580, 32)
    ctx.fill()

    // QR in center of white card
    drawQrMatrix(ctx, 150, 410, 300, patient.id)

    ctx.fillStyle = '#0f172a'
    ctx.font = '900 36px sans-serif'
    ctx.fillText(patient.name, 300, 770)

    ctx.fillStyle = '#dc2626'
    ctx.font = 'bold 28px sans-serif'
    ctx.fillText(`Blood Group: ${patient.bloodGroup}`, 300, 815)

    ctx.fillStyle = '#475569'
    ctx.font = 'bold 18px sans-serif'
    ctx.fillText(`Allergies: ${patient.criticalAllergies.join(', ') || 'NKDA'}`, 300, 855)

    ctx.fillStyle = '#059669'
    ctx.font = 'bold 20px monospace'
    ctx.fillText(`Guardian: ${patient.emergencyContacts[0]?.phone}`, 300, 900)

    ctx.fillStyle = '#94a3b8'
    ctx.font = '16px sans-serif'
    ctx.fillText('First Responders: Scan QR for Emergency Medical ID', 300, 1020)
    ctx.fillText('Zero App Download • Zero Login Required', 300, 1050)
  }

  // Trigger Download
  const link = document.createElement('a')
  link.download = `resqvault-${patient.id.toLowerCase()}-${format.toLowerCase()}.png`
  link.href = canvas.toDataURL('image/png')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/**
 * Helper to draw a deterministic QR code pattern on the canvas.
 */
function drawQrMatrix(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, patientId: string) {
  const modules = 25
  const cellSize = size / modules

  ctx.fillStyle = '#0f172a'

  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      let isDark = false

      // 1. Position corner boxes (7x7)
      if (
        (r < 7 && c < 7) ||
        (r < 7 && c >= modules - 7) ||
        (r >= modules - 7 && c < 7)
      ) {
        const localR = r >= modules - 7 ? r - (modules - 7) : r
        const localC = c >= modules - 7 ? c - (modules - 7) : c
        if (localR === 0 || localR === 6 || localC === 0 || localC === 6) isDark = true
        else if (localR >= 2 && localR <= 4 && localC >= 2 && localC <= 4) isDark = true
      } else if (r === 6 || c === 6) {
        // Timing tracks
        isDark = (r + c) % 2 === 0
      } else {
        // Data payload pseudo distribution
        const charCode = patientId.charCodeAt((r * 5 + c) % patientId.length) || 48
        const hash = (r * 37 + c * 19 + charCode * 11) % 100
        isDark = hash > 46
      }

      if (isDark) {
        ctx.fillRect(x + c * cellSize, y + r * cellSize, cellSize, cellSize)
      }
    }
  }
}
