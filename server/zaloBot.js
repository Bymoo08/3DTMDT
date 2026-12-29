/**
 * Zalo Bot / 1-Click Deeplink Router (Node/Express compatible module)
 */

export function normalizeVnPhone(raw = '') {
  const digits = String(raw).replace(/\D+/g, '');
  if (digits.startsWith('0') && digits.length >= 9) {
    return `84${digits.slice(1)}`;
  }
  return digits;
}

export function registerZaloRoutes(app) {
  app.post('/api/zalo/send-by-phone', async (req, res) => {
    const phone = normalizeVnPhone(req.body?.phone);
    const message = String(req.body?.message || '').trim();

    if (phone.length < 9) {
      return res.status(400).json({ success: false, error: 'Số điện thoại không hợp lệ' });
    }

    const botCfg = req.body?.botConfig || {};
    const cfgUrl = String(botCfg.apiUrl || '').trim();
    const cfgToken = String(botCfg.token || '').trim();

    const apiUrl = cfgUrl.startsWith('https://') ? cfgUrl : process.env.ZALO_BOT_API_URL?.trim();
    const token = cfgToken || process.env.ZALO_BOT_TOKEN?.trim();

    if (apiUrl) {
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
        headers.access_token = token;
      }
      try {
        const resp = await fetch(apiUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({ phone, message, text: message })
        });
        if (resp.ok) {
          return res.json({ success: true, mode: 'api', phone });
        }
      } catch {
        // Fall through cleanly to Tier-2 1-click Zalo deeplink
      }
    }

    return res.json({
      success: true,
      mode: 'deeplink',
      phone,
      zaloUrl: `https://zalo.me/${phone}`
    });
  });
}
