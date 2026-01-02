/**
 * Handlers pour l'export de conversations
 * Fonctions utilitaires pour exporter en JSON, CSV et PDF
 */

import { exportToJSON, exportToCSV, downloadFile, generateShareLink, loadConversation } from "@/lib/conversation-manager"
import type { Message, Conversation } from "@/types/components"

/**
 * Normalise les caractères accentués pour PDF
 */
export function normalizePDFText(text: string): string {
  if (!text) return ''
  const replacements: Record<string, string> = {
    'é': 'e', 'è': 'e', 'ê': 'e', 'ë': 'e', 'É': 'E', 'È': 'E', 'Ê': 'E', 'Ë': 'E',
    'à': 'a', 'â': 'a', 'ä': 'a', 'À': 'A', 'Â': 'A', 'Ä': 'A',
    'ù': 'u', 'û': 'u', 'ü': 'u', 'Ù': 'U', 'Û': 'U', 'Ü': 'U',
    'î': 'i', 'ï': 'i', 'Î': 'I', 'Ï': 'I',
    'ô': 'o', 'ö': 'o', 'Ô': 'O', 'Ö': 'O',
    'ç': 'c', 'Ç': 'C',
    'ñ': 'n', 'Ñ': 'N',
    'œ': 'oe', 'Œ': 'OE',
    'æ': 'ae', 'Æ': 'AE',
    '\u20AC': 'EUR',
    '\u00AB': '"', '\u00BB': '"',
    '\u2018': "'", '\u2019': "'",
    '\u201C': '"', '\u201D': '"',
    '\u2013': '-', '\u2014': '-',
    '\u2026': '...',
  }
  let result = text
  for (const [accent, replacement] of Object.entries(replacements)) {
    result = result.split(accent).join(replacement)
  }
  return result.replace(/[^\x00-\x7F]/g, '')
}

/**
 * Exporte une conversation en PDF
 */
export async function exportMessageToPDF(msg: Message): Promise<void> {
  const { jsPDF } = await import('jspdf')
  const autoTable = (await import('jspdf-autotable')).default

  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  let yPos = 20

  // Header avec logo CMA CGM
  doc.setFillColor(0, 45, 89)
  doc.rect(0, 0, pageWidth, 35, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(24)
  doc.setFont('helvetica', 'bold')
  doc.text('CMA CGM', 15, 22)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'normal')
  doc.text("Rapport d'Analyse", 15, 30)

  // Date
  doc.setFontSize(10)
  const dateStr = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
  doc.text(normalizePDFText(dateStr), pageWidth - 15, 22, { align: 'right' })

  yPos = 50

  // Résumé
  doc.setTextColor(0, 45, 89)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('Resume', 15, yPos)
  yPos += 10

  doc.setTextColor(60, 60, 60)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')

  const summaryLines = doc.splitTextToSize(normalizePDFText(msg.content), pageWidth - 30)
  doc.text(summaryLines, 15, yPos)
  yPos += summaryLines.length * 6 + 15

  // Statistiques si disponibles
  if (msg.statistics && msg.statistics.total > 0) {
    doc.setTextColor(0, 45, 89)
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.text('Statistiques Cles', 15, yPos)
    yPos += 10

    const statsData = []
    if (msg.statistics.total) statsData.push(['Total Bookings', msg.statistics.total.toLocaleString('fr-FR').replace(/\s/g, ' ')])
    if (msg.statistics.totalTEU) statsData.push(['Volume TEU', msg.statistics.totalTEU.toLocaleString('fr-FR').replace(/\s/g, ' ') + ' TEU'])
    if (msg.statistics.totalWeight) statsData.push(['Poids Total', msg.statistics.totalWeight.toLocaleString('fr-FR').replace(/\s/g, ' ') + ' kg'])
    if (msg.period) statsData.push(['Periode', `${msg.period.start} - ${msg.period.end}`])
    if (msg.rowsAnalyzed) statsData.push(['Lignes Analysees', msg.rowsAnalyzed.toLocaleString('fr-FR').replace(/\s/g, ' ')])

    if (statsData.length > 0) {
      autoTable(doc, {
        startY: yPos,
        head: [['Metrique', 'Valeur']],
        body: statsData,
        theme: 'striped',
        headStyles: { fillColor: [0, 45, 89], textColor: 255 },
        alternateRowStyles: { fillColor: [240, 245, 250] },
        margin: { left: 15, right: 15 },
      })
      yPos = (doc as any).lastAutoTable.finalY + 15
    }

    // Top Clients si disponible
    if (msg.statistics.byClient && Object.keys(msg.statistics.byClient).length > 0) {
      if (yPos > 230) {
        doc.addPage()
        yPos = 20
      }

      doc.setTextColor(0, 45, 89)
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      doc.text('Top Clients', 15, yPos)
      yPos += 8

      const clientsData = Object.entries(msg.statistics.byClient)
        .sort(([, a]: any, [, b]: any) => (b.teu || 0) - (a.teu || 0))
        .slice(0, 10)
        .map(([name, data]: any) => [
          normalizePDFText(name.slice(0, 40)),
          (data.teu || 0).toLocaleString('fr-FR').replace(/\s/g, ' ') + ' TEU',
          (data.count || 0).toLocaleString('fr-FR').replace(/\s/g, ' ') + ' bookings'
        ])

      autoTable(doc, {
        startY: yPos,
        head: [['Client', 'TEU', 'Bookings']],
        body: clientsData,
        theme: 'striped',
        headStyles: { fillColor: [255, 111, 0], textColor: 255 },
        alternateRowStyles: { fillColor: [255, 250, 245] },
        margin: { left: 15, right: 15 },
      })
      yPos = (doc as any).lastAutoTable.finalY + 15
    }
  }

  // Footer
  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(128, 128, 128)
    doc.text(
      `Page ${i} sur ${totalPages}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    )
  }

  doc.save(`cma-cgm-rapport-${new Date().toISOString().split('T')[0]}.pdf`)
}

/**
 * Exporte une conversation complète en JSON
 */
export async function exportConversationJSON(
  conversationId: string | null,
  loadConversationById: (id: string) => Promise<Conversation | null>
): Promise<void> {
  if (!conversationId) {
    throw new Error('No conversation ID')
  }

  const conv = await loadConversationById(conversationId)
  if (!conv) {
    throw new Error('Conversation not found')
  }

  const json = exportToJSON(conv)
  const filename = `cma-cgm-chat-${conv.id}.json`
  downloadFile(json, filename, 'application/json')
}

/**
 * Exporte une conversation complète en CSV
 */
export async function exportConversationCSV(
  conversationId: string | null,
  loadConversationById: (id: string) => Promise<Conversation | null>
): Promise<void> {
  if (!conversationId) {
    throw new Error('No conversation ID')
  }

  const conv = await loadConversationById(conversationId)
  if (!conv) {
    throw new Error('Conversation not found')
  }

  const csv = exportToCSV(conv)
  const filename = `cma-cgm-chat-${conv.id}.csv`
  downloadFile(csv, filename, 'text/csv')
}

/**
 * Partage un message avec ses statistiques
 */
export async function shareMessage(
  msg: Message,
  conversationId: string | null,
  loadConversationById: (id: string) => Promise<Conversation | null>
): Promise<string> {
  if (!conversationId) {
    throw new Error('No conversation ID')
  }

  const conv = await loadConversationById(conversationId)
  if (!conv) {
    throw new Error('Conversation not found')
  }

  let shareText = msg.content

  if (msg.statistics && msg.statistics.total > 0) {
    shareText = `📊 Rapport CMA CGM\n\n${msg.content}\n\n`

    if (msg.statistics.totalTEU) {
      shareText += `📦 Volume total: ${msg.statistics.totalTEU.toLocaleString('fr-FR')} TEU\n`
    }
    if (msg.statistics.totalCount) {
      shareText += `📋 Nombre de bookings: ${msg.statistics.totalCount.toLocaleString('fr-FR')}\n`
    }
    if (msg.statistics.dateRange) {
      shareText += `📅 Période: ${new Date(msg.statistics.dateRange.start).toLocaleDateString('fr-FR')} - ${new Date(msg.statistics.dateRange.end).toLocaleDateString('fr-FR')}\n`
    }

    shareText += `\n🔗 Lien vers le rapport complet:\n`
  }

  const shareUrl = generateShareLink(conv)
  shareText += shareUrl

  return shareText
}

