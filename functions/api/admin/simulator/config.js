import { json, requireAdmin } from '../../_lib/auth'

export async function onRequestGet(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const row = await context.env.DB.prepare(
    `SELECT margin_per_etp AS marginPerEtp,
            platform_fee AS platformFee,
            ambition_tax_rate AS ambitionTaxRate,
            calendly_url AS calendlyUrl,
            notify_email AS notifyEmail,
            from_email AS fromEmail
     FROM simulator_config WHERE id = 1`
  ).first()

  return json({ ok: true, config: row })
}

export async function onRequestPut(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const body = await context.request.json().catch(() => ({}))
  const marginPerEtp = Number(body.marginPerEtp)
  const platformFee = Number(body.platformFee)
  const ambitionTaxRate = Number(body.ambitionTaxRate)
  const calendlyUrl = String(body.calendlyUrl || '').trim()
  const notifyEmail = String(body.notifyEmail || '').trim()
  const fromEmail = String(body.fromEmail || '').trim()

  if (!Number.isFinite(marginPerEtp) || marginPerEtp <= 0) {
    return json({ ok: false, error: 'Marge par ETP invalide' }, 400)
  }
  if (!Number.isFinite(platformFee) || platformFee < 0) {
    return json({ ok: false, error: 'Frais plateforme invalides' }, 400)
  }
  if (!Number.isFinite(ambitionTaxRate) || ambitionTaxRate < 0 || ambitionTaxRate >= 0.9) {
    return json({ ok: false, error: 'Taux objectif invalide (0 à 0.89)' }, 400)
  }
  if (!/^https?:\/\/.+/.test(calendlyUrl)) {
    return json({ ok: false, error: 'URL Calendly invalide' }, 400)
  }

  await context.env.DB.prepare(
    `UPDATE simulator_config
     SET margin_per_etp = ?, platform_fee = ?, ambition_tax_rate = ?,
         calendly_url = ?, notify_email = ?, from_email = ?,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = 1`
  )
    .bind(
      marginPerEtp,
      platformFee,
      ambitionTaxRate,
      calendlyUrl,
      notifyEmail || 'recruteurs@rezolibri.fr',
      fromEmail || 'simulation@rezolibri.fr'
    )
    .run()

  return json({ ok: true })
}
