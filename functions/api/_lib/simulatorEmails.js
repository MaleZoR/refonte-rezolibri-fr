export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export function buildCandidateEmailHtml({ lead, etp, revenuNet, caMensuel, chargesMensuelles, calendlyUrl }) {
  const safePrenom = escapeHtml(lead.prenom || 'Future / Futur Colibri')
  const safeUrl = escapeHtml(calendlyUrl || 'https://calendly.com/stephanie-laval/60min')
  const fmt = (n) => Math.round(Number(n) || 0).toLocaleString('fr-FR')

  return `
  <div style="font-family:Arial,sans-serif;background:#FCFAF7;padding:32px 16px;color:#232034;">
    <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #F0E5FF;">
      <div style="background:#410483;padding:28px 32px;color:#FFFFFF;">
        <p style="margin:0;font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:#A9FE00;">
          Simulateur Rézolibri
        </p>
        <h1 style="margin:8px 0 0;font-size:24px;line-height:1.25;">
          Bonjour ${safePrenom}, voici votre projection de revenus
        </h1>
      </div>
      <div style="padding:28px 32px;line-height:1.6;font-size:15px;">
        <p>Merci d'avoir réalisé votre simulation sur Rézolibri. Vous trouverez votre synthèse détaillée en pièce jointe PDF.</p>
        <div style="background:#F0E5FF;border-radius:16px;padding:20px;margin:20px 0;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:bold;text-transform:uppercase;color:#5C06B9;">
            Revenu net d'exploitation estimé (${etp} ETP)
          </p>
          <p style="margin:0;font-size:30px;font-weight:900;color:#410483;">${fmt(revenuNet)} € / mois</p>
          <p style="margin:8px 0 0;font-size:13px;color:#232034;">
            CA mensuel estimé : <strong>${fmt(caMensuel)} € HT</strong> — Charges : <strong>${fmt(chargesMensuelles)} € HT</strong>
          </p>
        </div>
        <p>Envie d'aller plus loin et d'échanger concrètement sur votre projet d'indépendant avec le siège ?</p>
        <p style="margin:24px 0;">
          <a href="${safeUrl}" style="display:inline-block;background:#FF4DBF;color:#FFFFFF;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:999px;">
            Réserver un créneau découverte
          </a>
        </p>
        <p style="font-size:13px;color:#64748B;margin-bottom:0;">
          À très vite,<br/>L'équipe Rézolibri — Doué-en-Anjou
        </p>
      </div>
    </div>
  </div>`
}

export function buildInternalNotificationHtml({ lead, simData, source }) {
  const row = (label, val) =>
    `<tr><td style="padding:6px 10px;border-bottom:1px solid #F0E5FF;font-weight:bold;color:#410483;">${escapeHtml(label)}</td><td style="padding:6px 10px;border-bottom:1px solid #F0E5FF;">${escapeHtml(val)}</td></tr>`

  return `
  <div style="font-family:Arial,sans-serif;background:#FCFAF7;padding:24px;color:#232034;">
    <div style="max-width:640px;margin:0 auto;background:#FFFFFF;border-radius:16px;padding:24px;border:1px solid #F0E5FF;">
      <h2 style="margin:0 0 16px;color:#410483;">Nouveau lead Simulateur (${escapeHtml(source || 'direct')})</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        ${row('Nom / Prénom', `${lead.nom || ''} ${lead.prenom || ''}`.trim())}
        ${row('Email', lead.email)}
        ${row('Téléphone', lead.telephone)}
        ${row('Localisation', `${lead.codePostal || ''} ${lead.ville || ''}`.trim())}
        ${row('Mode / ETP', `${simData.mode} — ${simData.etp} ETP`)}
        ${row('CA mensuel HT', `${Math.round(simData.caMensuel)} €`)}
        ${row('Charges mensuelles HT', `${Math.round(simData.chargesMensuelles)} €`)}
        ${row('Revenu net estimé', `${Math.round(simData.revenuNet)} € / mois`)}
        ${row('Expérience secteur', lead.experienceSecteur)}
        ${row('Expérience dev. comm.', lead.experienceDevComm)}
        ${row('Travail hybride', lead.travailHybride)}
        ${row('Envisage entrepreneur', lead.envisageEntrepreneur)}
      </table>
    </div>
  </div>`
}
