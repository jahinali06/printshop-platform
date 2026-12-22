/**
 * The PrintBasket email design: one branded layout every email uses.
 * Built with tables and inline styles because email apps (Gmail, Outlook, Apple Mail)
 * ignore most modern web styling. No images, so it looks right even when pictures are blocked.
 */

const BRAND = {
  onyx: '#16130F',
  bronze: '#8C6A2F',
  champagne: '#C8A45D',
  ivory: '#F7F3EC',
  text: '#1C1917',
  muted: '#78716C',
  border: '#E7E5E4',
};

const FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif";

/** Makes text safe to put inside the email (names typed by customers, etc.). */
export function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface EmailContent {
  /** Short line shown next to the subject in the inbox list. */
  preview: string;
  /** Big heading at the top of the card. */
  heading: string;
  /** Opening greeting, e.g. "Hello Sam,". Plain text. */
  greeting?: string;
  /** Paragraphs of plain text (escaped for you). */
  paragraphs: string[];
  /** Main button. */
  button?: { label: string; url: string };
  /** Small grey text under the button. Plain text. */
  note?: string;
  /** Rows shown in a neat box, e.g. order details. Plain text. */
  details?: { label: string; value: string }[];
  /** A big boxed value, e.g. a discount code. */
  highlight?: { label: string; value: string };
  /** Line items, e.g. the products in an order. */
  items?: { name: string; detail?: string; price: string }[];
  /** Totals under the items; the strong one is shown larger (the grand total). */
  totals?: { label: string; value: string; strong?: boolean }[];
  /** Small titled blocks side by side, e.g. delivery address and delivery method. */
  info?: { title: string; lines: string[] }[];
  /** Paragraphs shown after the button. */
  afterParagraphs?: string[];
  /** Marketing emails: adds "why you got this" text and an unsubscribe link. */
  unsubscribeUrl?: string;
}

export interface RenderedEmail {
  html: string;
  text: string;
}

/** Turns the content into the branded HTML email plus a plain-text copy for email apps that want one. */
export function renderEmail(content: EmailContent, siteUrl: string): RenderedEmail {
  const year = new Date().getFullYear();
  const p = (t: string) =>
    `<p style="margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:1.6;color:${BRAND.text};">${escapeHtml(t).replace(/\n/g, '<br>')}</p>`;

  const details = content.details?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;background:${BRAND.ivory};border-radius:8px;">
        ${content.details
          .map(
            (d, i) => `<tr>
              <td style="padding:12px 16px;${i ? `border-top:1px solid ${BRAND.border};` : ''}font-family:${FONT};font-size:14px;color:${BRAND.muted};">${escapeHtml(d.label)}</td>
              <td align="right" style="padding:12px 16px;${i ? `border-top:1px solid ${BRAND.border};` : ''}font-family:${FONT};font-size:14px;font-weight:bold;color:${BRAND.text};">${escapeHtml(d.value)}</td>
            </tr>`,
          )
          .join('')}
      </table>`
    : '';

  // A "bulletproof" button: a coloured table cell with a link, which works in Outlook too.
  const button = content.button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;">
        <tr>
          <td align="center" bgcolor="${BRAND.bronze}" style="border-radius:8px;">
            <a href="${escapeHtml(content.button.url)}" target="_blank"
               style="display:inline-block;padding:14px 32px;font-family:${FONT};font-size:16px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:8px;">
              ${escapeHtml(content.button.label)}
            </a>
          </td>
        </tr>
      </table>
      <p style="margin:0 0 16px;font-family:${FONT};font-size:13px;line-height:1.5;color:${BRAND.muted};">
        Button not working? Copy this link into your browser:<br>
        <a href="${escapeHtml(content.button.url)}" style="color:${BRAND.bronze};word-break:break-all;">${escapeHtml(content.button.url)}</a>
      </p>`
    : '';

  const highlight = content.highlight
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;">
        <tr><td align="center" style="padding:20px;border:2px dashed ${BRAND.champagne};border-radius:10px;background:${BRAND.ivory};">
          <div style="font-family:${FONT};font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${BRAND.muted};">${escapeHtml(content.highlight.label)}</div>
          <div style="margin-top:6px;font-family:'Courier New',Courier,monospace;font-size:28px;font-weight:bold;letter-spacing:3px;color:${BRAND.onyx};">${escapeHtml(content.highlight.value)}</div>
        </td></tr>
      </table>`
    : '';

  const items = content.items?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 0;border-top:1px solid ${BRAND.border};">
        ${content.items
          .map(
            (it) => `<tr>
              <td style="padding:14px 0;border-bottom:1px solid ${BRAND.border};font-family:${FONT};">
                <div style="font-size:15px;font-weight:bold;color:${BRAND.text};">${escapeHtml(it.name)}</div>
                ${it.detail ? `<div style="margin-top:4px;font-size:13px;line-height:1.5;color:${BRAND.muted};">${escapeHtml(it.detail)}</div>` : ''}
              </td>
              <td align="right" valign="top" style="padding:14px 0 14px 16px;border-bottom:1px solid ${BRAND.border};font-family:${FONT};font-size:15px;font-weight:bold;color:${BRAND.text};white-space:nowrap;">${escapeHtml(it.price)}</td>
            </tr>`,
          )
          .join('')}
      </table>`
    : '';

  const totals = content.totals?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:12px 0 24px;">
        ${content.totals
          .map(
            (t) => `<tr>
              <td style="padding:${t.strong ? '12px 0 0' : '4px 0'};${t.strong ? `border-top:2px solid ${BRAND.onyx};` : ''}font-family:${FONT};font-size:${t.strong ? '17px' : '14px'};${t.strong ? 'font-weight:bold;' : ''}color:${t.strong ? BRAND.onyx : BRAND.muted};">${escapeHtml(t.label)}</td>
              <td align="right" style="padding:${t.strong ? '12px 0 0' : '4px 0'};${t.strong ? `border-top:2px solid ${BRAND.onyx};` : ''}font-family:${FONT};font-size:${t.strong ? '17px' : '14px'};font-weight:bold;color:${t.strong ? BRAND.onyx : BRAND.text};">${escapeHtml(t.value)}</td>
            </tr>`,
          )
          .join('')}
      </table>`
    : '';

  const info = content.info?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;">
        <tr>
          ${content.info
            .map(
              (b) => `<td valign="top" width="${Math.floor((100 - 3 * (content.info!.length - 1)) / content.info!.length)}%" style="padding:16px;background:${BRAND.ivory};border-radius:8px;font-family:${FONT};">
                <div style="font-size:12px;letter-spacing:1px;text-transform:uppercase;color:${BRAND.muted};margin-bottom:6px;">${escapeHtml(b.title)}</div>
                <div style="font-size:14px;line-height:1.6;color:${BRAND.text};">${b.lines.map(escapeHtml).join('<br>')}</div>
              </td>`,
            )
            .join('<td width="3%" style="font-size:0;line-height:0;">&nbsp;</td>')}
        </tr>
      </table>`
    : '';

  const after = (content.afterParagraphs ?? []).map(p).join('\n');

  const unsubscribe = content.unsubscribeUrl
    ? `<tr>
            <td align="center" style="padding:0 16px 24px;font-family:${FONT};font-size:12px;line-height:1.6;color:${BRAND.muted};">
              You're receiving this because you asked for special offers from PrintBasket.<br>
              <a href="${escapeHtml(content.unsubscribeUrl)}" style="color:${BRAND.muted};text-decoration:underline;">Unsubscribe from offers</a>
            </td>
          </tr>`
    : '';

  const note = content.note
    ? `<p style="margin:16px 0 0;padding-top:16px;border-top:1px solid ${BRAND.border};font-family:${FONT};font-size:13px;line-height:1.5;color:${BRAND.muted};">${escapeHtml(content.note)}</p>`
    : '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapeHtml(content.heading)}</title>
</head>
<body style="margin:0;padding:0;background:${BRAND.ivory};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(content.preview)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.ivory};">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">

          <!-- Header -->
          <tr>
            <td style="background:${BRAND.onyx};padding:24px 32px;border-radius:12px 12px 0 0;">
              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  <td width="40" height="40" align="center" valign="middle" bgcolor="${BRAND.bronze}"
                      style="width:40px;height:40px;border-radius:8px;font-family:${FONT};font-size:20px;font-weight:bold;color:#ffffff;">P</td>
                  <td style="padding-left:12px;font-family:${FONT};font-size:20px;font-weight:bold;color:#ffffff;letter-spacing:0.3px;">
                    <a href="${escapeHtml(siteUrl)}" style="color:#ffffff;text-decoration:none;">PrintBasket</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr><td style="height:4px;background:${BRAND.champagne};font-size:0;line-height:0;">&nbsp;</td></tr>

          <!-- Card -->
          <tr>
            <td style="background:#ffffff;padding:40px 32px 32px;border-radius:0 0 12px 12px;">
              <h1 style="margin:0 0 24px;font-family:${FONT};font-size:26px;line-height:1.3;font-weight:bold;color:${BRAND.onyx};">${escapeHtml(content.heading)}</h1>
              ${content.greeting ? p(content.greeting) : ''}
              ${content.paragraphs.map(p).join('\n')}
              ${highlight}
              ${details}
              ${items}
              ${totals}
              ${info}
              ${button}
              ${after}
              ${note}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding:24px 16px 8px;font-family:${FONT};font-size:13px;line-height:1.6;color:${BRAND.muted};">
              <a href="${escapeHtml(siteUrl)}" style="color:${BRAND.bronze};text-decoration:none;font-weight:bold;">printbasket.co.uk</a>
              &nbsp;·&nbsp;
              <a href="${escapeHtml(siteUrl)}/support" style="color:${BRAND.muted};text-decoration:underline;">Help centre</a>
              &nbsp;·&nbsp;
              <a href="${escapeHtml(siteUrl)}/contact" style="color:${BRAND.muted};text-decoration:underline;">Contact us</a>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:0 16px 16px;font-family:${FONT};font-size:12px;line-height:1.6;color:${BRAND.muted};">
              Professional printing, delivered across the UK.<br>
              &copy; ${year} PrintBasket
            </td>
          </tr>
          ${unsubscribe}

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    content.heading,
    '',
    content.greeting,
    ...content.paragraphs,
    content.highlight ? `${content.highlight.label}: ${content.highlight.value}` : undefined,
    ...(content.details ?? []).map((d) => `${d.label}: ${d.value}`),
    ...(content.items ?? []).map((i) => `${i.name}${i.detail ? ` (${i.detail})` : ''}: ${i.price}`),
    ...(content.totals ?? []).map((t) => `${t.label}: ${t.value}`),
    ...(content.info ?? []).map((b) => `${b.title}:\n${b.lines.join('\n')}`),
    content.button ? `${content.button.label}: ${content.button.url}` : undefined,
    ...(content.afterParagraphs ?? []),
    content.note,
    content.unsubscribeUrl ? `Unsubscribe from offers: ${content.unsubscribeUrl}` : undefined,
    '',
    `PrintBasket · ${siteUrl}`,
  ]
    .filter((line) => line !== undefined)
    .join('\n\n')
    .replace(/\n{3,}/g, '\n\n');

  return { html, text };
}
