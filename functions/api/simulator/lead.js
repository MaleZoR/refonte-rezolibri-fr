import { json } from '../_lib/auth'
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

    const nom = String(lead.nom || '').trim()
    const prenom = String(lead.prenom || '').trim()
    const email = String(lead.email || '').trim()

    if (body.rgpdConsent !== true) {
      return json({ ok: false, error: 'Le consentement RGPD est obligatoire.' }, 400)
    }

    if (!nom || !prenom || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ ok: false, error: 'Nom, prénom et email valide requis.' }, 400)
    }

    const db = context.env.DB
    const sessionId = String(body.sessionId || `anon_${Date.now()}`).slice(0, 80)
    const source = String(body.source || 'direct').replace(/[^a-z0-9-_]/gi, '').slice(0, 60) || 'direct'
    const simData = {
      mode: body.mode === 'objectif' ? 'objectif' : 'libre',
      etp: Number(body.etp) || 10,
      targetIncome: Number(body.targetIncome) || 0,
      caMensuel: Number(body.caMensuel) || 0,
      caAnnuel: Number(body.caAnnuel) || 0,
      chargesMensuelles: Number(body.chargesMensuelles) || 0,
      revenuNet: Number(body.revenuNet) || 0,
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
        JSON.stringify(body.charges || []),
        nom,
        prenom,
        email,
        String(lead.telephone || '').trim(),
        String(lead.codePostal || '').trim(),
        String(lead.ville || '').trim(),
        String(lead.experienceSecteur || '').trim(),
        String(lead.experienceDevComm || '').trim(),
        String(lead.travailHybride || '').trim(),
        String(lead.envisageEntrepreneur || '').trim()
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
      const cfg = (await db.prepare('SELECT calendly_url, notify_email, from_email FROM simulator_config WHERE id = 1').first()) || {}
      const fromEmail = cfg.from_email || 'simulation@rezolibri.fr'
      const notifyEmail = cfg.notify_email || 'recruteurs@rezolibri.fr'
      const calendlyUrl = cfg.calendly_url || 'https://calendly.com/stephanie-laval/60min'

      const attachments = body.pdfBase64
        ? [{ filename: `Synthese_Rezolibri_${nom}.pdf`, content: String(body.pdfBase64) }]
        : []

      const [okCandidate, okInternal] = await Promise.all([
        sendResendEmail(apiKey, {
          from: `Rézolibri <${fromEmail}>`,
          reply_to: notifyEmail,
          to: [email],
          subject: `${prenom}, votre simulation de revenu Rézolibri`,
          html: buildCandidateEmailHtml({ lead, ...simData, calendlyUrl }),
          attachments,
        }),
        sendResendEmail(apiKey, {
          from: `Radar Simulateur Rézolibri <${fromEmail}>`,
          to: [notifyEmail],
          subject: `Nouveau lead Simulateur : ${prenom} ${nom} (${simData.etp} ETP)`,
          html: buildInternalNotificationHtml({ lead, simData, source }),
          attachments,
        }),
      ])

      emailSent = Boolean(okCandidate && okInternal)
      if (emailSent && leadId) {
        await db.prepare('UPDATE simulator_leads SET email_sent = 1 WHERE id = ?').bind(leadId).run()
      }
    }

    return json({ ok: true, leadId, emailSent })
  } catch (err) {
    return json({ ok: false, error: err.message || 'Erreur serveur' }, 500)
  }
}
