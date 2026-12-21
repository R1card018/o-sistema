// Envia o aviso do Sistema para o celular. O texto final é montado pelo app (sw.js),
// que sabe se a missão do dia já foi concluída.
const webpush = require('web-push');
const PUBLIC_KEY = 'BGVPS8dfxTauVki71LSAQaO4YmCiyID3UkKxI99PCC0DeeIGEyjnV2jGNB2HLJ6xnt2KZJOecH6A9diy4i2Dcdo';
const priv = process.env.VAPID_PRIVATE_KEY, raw = process.env.PUSH_SUBSCRIPTION;
if (!priv || !raw) { console.log('Segredos ainda não configurados. Nada enviado.'); process.exit(0); }
let slot = (process.env.SLOT || '').trim();
if (!slot) { const h = new Date().getUTCHours(); slot = h >= 9 && h < 17 ? 'manha' : h >= 17 ? 'tarde' : 'noite'; }
webpush.setVapidDetails('https://r1card018.github.io/o-sistema/', PUBLIC_KEY, priv);
const subs = [].concat(JSON.parse(raw));
Promise.all(subs.map(s => webpush.sendNotification(s, JSON.stringify({ slot }), { TTL: 3 * 3600, urgency: 'high' })
  .then(r => console.log('Enviado:', slot, r.statusCode))
  .catch(e => { console.log('Falhou:', e.statusCode, e.body); if (e.statusCode === 404 || e.statusCode === 410) console.log('Código de notificação expirou: gere um novo no app.'); process.exitCode = 1; })));
