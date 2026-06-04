const express = require('express');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Webhook verification endpoint (GET)
app.get('/webhook', (req, res) => {
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  const verify_token = process.env.WEBHOOK_VERIFY_TOKEN;

  if (token === verify_token) {
    res.status(200).send(challenge);
    console.log('Webhook verified');
  } else {
    res.status(403).send('Forbidden');
    console.log('Webhook verification failed');
  }
});

// Webhook message handler (POST)
app.post('/webhook', (req, res) => {
  const body = req.body;

  // Log incoming message
  console.log('Incoming message:', JSON.stringify(body, null, 2));

  if (body.object) {
    if (
      body.entry &&
      body.entry[0].changes &&
      body.entry[0].changes[0].value.messages &&
      body.entry[0].changes[0].value.messages[0]
    ) {
      const phone_number_id = body.entry[0].changes[0].value.metadata.phone_number_id;
      const from = body.entry[0].changes[0].value.messages[0].from;
      const msg_body = body.entry[0].changes[0].value.messages[0].text.body;
      const message_id = body.entry[0].changes[0].value.messages[0].id;

      console.log(`\n📱 New message from ${from}:`);
      console.log(`   ${msg_body}\n`);

      // TODO: Call AI extraction here
      // TODO: Save to database

      // Send acknowledgment (optional)
      res.status(200).send('EVENT_RECEIVED');
    } else {
      res.status(200).send('EVENT_RECEIVED');
    }
  } else {
    res.status(404).send('Not found');
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 KaziPulse backend running on port ${PORT}`);
  console.log(`📡 Webhook URL: http://localhost:${PORT}/webhook`);
});
