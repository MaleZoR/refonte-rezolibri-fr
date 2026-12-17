import { json } from '../_lib/auth'

const FALLBACK = {
  marginPerEtp: 350,
  platformFee: 284,
  ambitionTaxRate: 0.256,
  calendlyUrl: 'https://calendly.com/stephanie-laval/60min',
}

export async function onRequestGet(context) {
  try {
    const row = await context.env.DB.prepare(
      `SELECT margin_per_etp AS marginPerEtp,
              platform_fee AS platformFee,
              ambition_tax_rate AS ambitionTaxRate,
              calendly_url AS calendlyUrl
       FROM simulator_config WHERE id = 1`
    ).first()

    return json({ ok: true, config: row || FALLBACK })
  } catch {
    return json({ ok: true, config: FALLBACK })
  }
}
