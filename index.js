const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN;
const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;

app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.send('WhatsApp Webhook is running');
});

/**
 * GET /webhook
 * Meta sends this to verify your webhook URL.
 */
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('[Webhook] Verification successful');
    return res.status(200).send(challenge);
  }

  console.warn('[Webhook] Verification failed');
  res.sendStatus(403);
});

/**
 * POST /webhook
 * Receives incoming WhatsApp messages and status updates.
 */
app.post('/webhook', (req, res) => {
  const body = req.body;

  if (body.object !== 'whatsapp_business_account') {
    return res.sendStatus(404);
  }

  for (const entry of body.entry || []) {
    for (const change of entry.changes || []) {
      const value = change.value;

      // Incoming messages
      if (value.messages) {
        for (const msg of value.messages) {
          const from = msg.from;
          const type = msg.type;
          const text = type === 'text' ? msg.text.body : `[${type}]`;
          console.log(`[Message] From: ${from} | ${text}`);

          // TODO: Add your message handling / auto-reply logic here
        }
      }

      // Status updates (sent, delivered, read, failed)
      if (value.statuses) {
        for (const status of value.statuses) {
          console.log(`[Status] ${status.status} | Message: ${status.id}`);
        }
      }
    }
  }

  // Always respond 200 quickly so Meta doesn't retry
  res.sendStatus(200);
});

app.listen(PORT, () => {
  console.log(`WhatsApp Webhook running on port ${PORT}`);
});
