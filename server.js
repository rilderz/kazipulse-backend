const express = require('express');
const dotenv = require('dotenv');
const ai = require('./ai');
const db = require('./db');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Webhook verification (GET)
app.get('/webhook', (req, res) => {
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  const verify_token = process.env.WEBHOOK_VERIFY_TOKEN;

  if (token === verify_token) {
    res.status(200).send(challenge);
    console.log('✅ Webhook verified');
  } else {
    res.status(403).send('Forbidden');
  }
});

// Webhook message handler (POST)
app.post('/webhook', async (req, res) => {
  const body = req.body;

  if (body.object) {
    if (
      body.entry &&
      body.entry[0].changes &&
      body.entry[0].changes[0].value.messages &&
      body.entry[0].changes[0].value.messages[0]
    ) {
      const from = body.entry[0].changes[0].value.messages[0].from;
      const msg_text = body.entry[0].changes[0].value.messages[0].text.body;
      const msg_id = body.entry[0].changes[0].value.messages[0].id;

      console.log(`\n📱 Message from ${from}:\n   ${msg_text}\n`);

      // Process with AI
      try {
        const jobData = await ai.processJobMessage(msg_text);
        
        if (jobData) {
          // Save to database
          const saved = await db.insertJob({
            title: jobData.title,
            company: jobData.company,
            location: jobData.location,
            contact: jobData.contact,
            raw_text: msg_text,
            source_id: msg_id,
            whatsapp_from: from,
          });
          
          if (saved) {
            console.log(`✅ Job saved to database (ID: ${saved.id})\n`);
          }
        }
      } catch (err) {
        console.error('❌ Error processing message:', err.message);
      }

      res.status(200).send('EVENT_RECEIVED');
    } else {
      res.status(200).send('EVENT_RECEIVED');
    }
  } else {
    res.status(404).send('Not found');
  }
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

app.listen(PORT, () => {
  console.log(`🚀 KaziPulse backend running on port ${PORT}`);
});

// API endpoint to get all jobs
app.get('/api/jobs', async (req, res) => {
  try {
    const jobs = await db.getAllJobs(100);
    res.json(jobs);
  } catch (err) {
    console.error('Error fetching jobs:', err);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
});
