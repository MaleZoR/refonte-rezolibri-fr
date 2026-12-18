import { json } from '../_lib/auth'
import { consumeRateLimit } from '../_lib/rateLimit'
import { buildCandidateEmailHtml, buildInternalNotificationHtml } from '../_lib/simulatorEmails'

async function sendResendEmail(apiKey, payload) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
  return res.ok
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json().catch(() => ({}))
    const lead = body.lead || {}

    // Honeypot anti-bot
    if (lead.website && String(lead.website).trim() !== '') {
      return json({ ok: true, leadId: null, emailSent: false })
    }

    const rl = await consumeRateLimit(context.env?.DB, context.request, 'sim_lead', 5, 60 * 60 * 1000)
    if (!rl.allowed) {
      return json(
        { ok: false, error: 'Trop de demandes envoyées. Merci de réessayer plus tard.' },
        429,
        { 'Retry-After': String(rl.retryAfter) }
      )
    }

    const nom = String(lead.nom || '').trim().slice(0, 100)
    const prenom = String(lead.prenom || '').trim().slice(0, 100)
    const email = String(lead.email || '').trim().slice(0, 160)

    if (body.rgpdConsent !== true) {
      return json({ ok: false, error: 'Le consentement RGPD est obligatoire.' }, 400)
    }

    if (!nom || !prenom || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ ok: false, error: 'Nom, prénom et email valide requis.' }, 400)
    }

    let attachments = []
    if (body.pdfBase64 !== undefined && body.pdfBase64 !== null && body.pdfBase64 !== '') {
      if (
        typeof body.pdfBase64 !== 'string' ||
        body.pdfBase64.length > 1500000 ||
        !body.pdfBase64.startsWith('JVBERi0') ||
        !/^[A-Za-z0-9+/=\r\n]+$/.test(body.pdfBase64)
      ) {
        return json({ ok: false, error: 'Pièce jointe PDF invalide ou trop volumineuse.' }, 400)
      }
      const safeNom = nom.replace(/[^a-z0-9_-]/gi, '_').slice(0, 40) || 'Simulation'
      attachments = [{ filename: `Synthese_Rezolibri_${safeNom}.pdf`, content: body.pdfBase64 }]
    }

    const db = context.env.DB
    const cfg =
      (await db
        .prepare(
          'SELECT margin_per_etp, platform_fee, ambition_tax_rate, calendly_url, notify_email, from_email FROM simulator_config WHERE id = 1'
        )
        .first()) || {}

    const sessionId = String(body.sessionId || `anon_${Date.now()}`).slice(0, 80)
    const source = String(body.source || 'direct').replace(/[^a-z0-9-_]/gi, '').slice(0, 60) || 'direct'
    const safeEtp = Math.min(Math.max(Math.round((Number(body.etp) || 10) * 2) / 2, 0.5), 100)
    const marginPerEtp = Number(cfg.margin_per_etp) || 350
    const platformFee = Number(cfg.platform_fee) || 284

    const rawCharges = Array.isArray(body.charges) ? body.charges.slice(0, 30) : []
    const safeCharges = rawCharges.length
      ? rawCharges.map((c) => ({
          label: String(c?.label || '').trim().slice(0, 120),
          value: Math.min(Math.max(Number(c?.value) || 0, 0), 100000),
          locked: Boolean(c?.locked),
        }))
      : [{ label: 'Accès Plateforme Rézolibri', value: platformFee, locked: true }]

    const caMensuel = Math.round(safeEtp * marginPerEtp)
    const caAnnuel = Math.round(caMensuel * 12)
    const chargesMensuelles = Math.round(safeCharges.reduce((sum, item) => sum + item.value, 0))
    const revenuNet = Math.round(caMensuel - chargesMensuelles)
    const targetIncome = Math.min(Math.max(Math.round(Number(body.targetIncome) || 0), 0), 1000000)

    const simData = {
      mode: body.mode === 'objectif' ? 'objectif' : 'libre',
      etp: safeEtp,
      targetIncome,
      caMensuel,
      caAnnuel,
      chargesMensuelles,
      revenuNet,
    }

    const cleanLead = {
      nom,
      prenom,
      email,
      telephone: String(lead.telephone || '').trim().slice(0, 40),
      codePostal: String(lead.codePostal || '').trim().slice(0, 20),
      ville: String(lead.ville || '').trim().slice(0, 100),
      experienceSecteur: String(lead.experienceSecteur || '').trim().slice(0, 160),
      experienceDevComm: String(lead.experienceDevComm || '').trim().slice(0, 160),
      travailHybride: String(lead.travailHybride || '').trim().slice(0, 20),
      envisageEntrepreneur: String(lead.envisageEntrepreneur || '').trim().slice(0, 20),
    }

    const insertRes = await db
      .prepare(
        `INSERT INTO simulator_leads
         (session_id, source, mode, etp, target_income, ca_mensuel, ca_annuel, charges_mensuelles, revenu_net,
          charges_json, nom, prenom, email, telephone, code_postal, ville, experience_secteur, experience_dev_comm,
          travail_hybride, envisage_entrepreneur)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        sessionId,
        source,
        simData.mode,
        simData.etp,
        simData.targetIncome,
        simData.caMensuel,
        simData.caAnnuel,
        simData.chargesMensuelles,
        simData.revenuNet,
        JSON.stringify(safeCharges),
        cleanLead.nom,
        cleanLead.prenom,
        cleanLead.email,
        cleanLead.telephone,
        cleanLead.codePostal,
        cleanLead.ville,
        cleanLead.experienceSecteur,
        cleanLead.experienceDevComm,
        cleanLead.travailHybride,
        cleanLead.envisageEntrepreneur
      )
      .run()

    const leadId = insertRes.meta?.last_row_id || null

    await db
      .prepare('INSERT INTO simulator_tracking (session_id, source, step) VALUES (?, ?, ?)')
      .bind(sessionId, source, 'lead_submitted')
      .run()

    let emailSent = false
    const apiKey = context.env.RESEND_API_KEY
    if (apiKey) {
      const fromEmail = cfg.from_email || 'simulation@rezolibri.fr'
      const notifyEmail = cfg.notify_email || 'recruteurs@rezolibri.fr'
      const calendlyUrl = cfg.calendly_url || 'https://calendly.com/stephanie-laval/60min'

      const [okCandidate, okInternal] = await Promise.all([
        sendResendEmail(apiKey, {
          from: `Rézolibri <${fromEmail}>`,
          reply_to: notifyEmail,
          to: [email],
          subject: `${prenom}, votre simulation de revenu Rézolibri`,
          html: buildCandidateEmailHtml({ lead: cleanLead, ...simData, calendlyUrl }),
          attachments,
        }),
        sendResendEmail(apiKey, {
          from: `Radar Simulateur Rézolibri <${fromEmail}>`,
          to: [notifyEmail],
          subject: `Nouveau lead Simulateur : ${prenom} ${nom} (${simData.etp} ETP)`,
          html: buildInternalNotificationHtml({ lead: cleanLead, simData, source }),
          attachments,
        }),
      ])

      emailSent = Boolean(okCandidate && okInternal)
      if (emailSent && leadId) {
        await db.prepare('UPDATE simulator_leads SET email_sent = 1 WHERE id = ?').bind(leadId).run()
      }
    }

    return json({ ok: true, leadId, emailSent })
  } catch {
    return json({ ok: false, error: 'Erreur serveur lors de l\'enregistrement.' }, 500)
  }
}
