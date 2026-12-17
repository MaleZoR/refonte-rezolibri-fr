import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

const fmt = (n) => `${Math.round(Number(n) || 0).toLocaleString('fr-FR')} €`

export function generateSimulatorPdf({ lead, mode, etp, summary, chargesFixes, chargesVariables, calendlyUrl }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const year = new Date().getFullYear()
  const fullName = `${lead.prenom || ''} ${lead.nom || ''}`.trim() || 'Manager de carrières'

  // Page 1 : Couverture Rézolibri
  doc.setFillColor(65, 4, 131)
  doc.rect(0, 0, 210, 297, 'F')
  doc.setFillColor(255, 77, 191)
  doc.circle(185, 35, 38, 'F')
  doc.setFillColor(169, 254, 0)
  doc.circle(25, 265, 26, 'F')

  doc.setTextColor(169, 254, 0)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text('REZOLIBRI — SIMULATION PERSONNALISEE', 22, 55)

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(30)
  doc.text('Synthèse détaillée', 22, 80)
  doc.text(`de votre projet ${year}`, 22, 94)

  doc.setFontSize(15)
  doc.setTextColor(240, 229, 255)
  doc.text(`Préparée pour ${fullName}`, 22, 122)
  doc.setFontSize(11)
  doc.text(`Mode : ${mode === 'objectif' ? 'Objectif de revenu' : 'Simulation libre'} • ${etp} ETP`, 22, 134)
  doc.text(`Générée le ${new Date().toLocaleDateString('fr-FR')}`, 22, 144)

  // Page 2 : Synthèse financière
  doc.addPage()
  doc.setTextColor(65, 4, 131)
  doc.setFontSize(20)
  doc.text('1. Votre projection mensuelle et annuelle', 18, 28)

  autoTable(doc, {
    startY: 38,
    head: [['Indicateur clé', 'Estimation']],
    body: [
      ['Volume d’activité simulé', `${etp} Intérimaires (ETP)`],
      ['Chiffre d’affaires mensuel HT', fmt(summary.caMensuel)],
      ['Chiffre d’affaires annuel HT', fmt(summary.caAnnuel)],
      ['Total charges mensuelles HT', fmt(summary.chargesMensuelles)],
    ],
    headStyles: { fillColor: [65, 4, 131], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [247, 243, 255] },
    styles: { fontSize: 11, cellPadding: 4.5 },
  })

  const afterTableY = (doc.lastAutoTable?.finalY || 95) + 14
  doc.setFillColor(169, 254, 0)
  doc.roundedRect(18, afterTableY, 174, 34, 4, 4, 'F')
  doc.setTextColor(35, 32, 52)
  doc.setFontSize(10)
  doc.text('MARGE DISPONIBLE MENSUELLE ESTIMEE (AVANT COTISATIONS)', 26, afterTableY + 11)
  doc.setFontSize(22)
  doc.text(`${fmt(summary.revenuNet)} / mois`, 26, afterTableY + 24)
  doc.setFontSize(8.5)
  doc.setTextColor(71, 85, 105)
  doc.text(
    'Simulation indicative non contractuelle, hors cotisations sociales et fiscalite propres a votre statut.',
    18,
    afterTableY + 42
  )

  // Page 3 : Détail des charges
  doc.addPage()
  doc.setTextColor(65, 4, 131)
  doc.setFontSize(20)
  doc.text('2. Détail de vos charges mensuelles HT', 18, 28)

  const rows = [
    ...chargesFixes.map((c) => ['Charge fixe', c.label, fmt(c.value)]),
    ...chargesVariables.map((c) => ['Charge variable', c.label, fmt(c.value)]),
  ]
  autoTable(doc, {
    startY: 38,
    head: [['Catégorie', 'Poste de dépense', 'Montant HT / mois']],
    body: rows,
    headStyles: { fillColor: [92, 6, 185], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [252, 250, 247] },
    styles: { fontSize: 10.5, cellPadding: 4 },
  })

  // Page 4 : Prochaines étapes & Calendly
  doc.addPage()
  doc.setTextColor(65, 4, 131)
  doc.setFontSize(20)
  doc.text('3. Vos prochaines étapes avec Rézolibri', 18, 28)

  doc.setTextColor(35, 32, 52)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11.5)
  const stepsText = [
    '• 0 € de droit d’entrée, grille transparente et outils Clicnwork inclus dans l’abonnement réseau.',
    '• Outils métiers inclus : Clicnwork, CVthèque partagée, diffusion d’offres temps réel.',
    '• Le siège à Doué-en-Anjou gère la paie, les contrats et la facturation.',
  ]
  stepsText.forEach((line, idx) => doc.text(line, 18, 46 + idx * 10))

  doc.setFillColor(65, 4, 131)
  doc.roundedRect(18, 90, 174, 46, 5, 5, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.text('Échangez en direct avec le siège Rézolibri', 26, 106)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  doc.text('Réservez votre créneau de présentation de 60 min :', 26, 117)
  doc.setTextColor(169, 254, 0)
  doc.textWithLink(calendlyUrl || 'https://calendly.com/stephanie-laval/60min', 26, 127, {
    url: calendlyUrl || 'https://calendly.com/stephanie-laval/60min',
  })

  const safeNom = (lead.nom || 'Rezolibri').replace(/[^a-zA-Z0-9_-]/g, '_')
  const filename = `Synthese_Detaillee_${year}_${safeNom}.pdf`
  const dataUri = doc.output('datauristring')
  const base64 = dataUri.split(',')[1] || ''

  doc.save(filename)
  return { base64, filename }
}
