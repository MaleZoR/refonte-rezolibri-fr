import { json, requireAdmin } from '../../_lib/auth'

export async function onRequestGet(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  try {
    const res = await context.env.DB.prepare(
      `SELECT id, session_id AS sessionId, source, mode, etp, target_income AS targetIncome,
              ca_mensuel AS caMensuel, ca_annuel AS caAnnuel,
              charges_mensuelles AS chargesMensuelles, revenu_net AS revenuNet,
              nom, prenom, email, telephone, code_postal AS codePostal, ville,
              experience_secteur AS experienceSecteur, experience_dev_comm AS experienceDevComm,
              travail_hybride AS travailHybride, envisage_entrepreneur AS envisageEntrepreneur,
              email_sent AS emailSent, created_at AS createdAt
       FROM simulator_leads
       ORDER BY created_at DESC
       LIMIT 500`
    ).all()

    return json({ ok: true, leads: res.results || [] })
  } catch (err) {
    return json({ ok: false, error: err.message }, 500)
  }
}

export async function onRequestDelete(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const id = Number(new URL(context.request.url).searchParams.get('id'))
  if (!Number.isFinite(id) || id <= 0) {
    return json({ ok: false, error: 'ID invalide' }, 400)
  }

  await context.env.DB.prepare('DELETE FROM simulator_leads WHERE id = ?').bind(id).run()
  return json({ ok: true })
}
