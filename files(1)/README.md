# KaziPulse Backend - Development Setup

## 📋 Quick Start (5 minutes)

### 1. Clone and install
```bash
git clone <your-repo>
cd kazipulse-backend
npm install
```

### 2. Setup environment
```bash
cp .env.example .env
# Edit .env with your credentials (see below)
```

### 3. Setup database
You have two options:

**Option A: PostgreSQL locally**
```bash
# Install PostgreSQL if you don't have it
# macOS: brew install postgresql@14
# Windows: Download from postgresql.org

# Create database
createdb kazipulse

# Run schema
psql kazipulse < schema.sql

# Update .env:
# DATABASE_URL=postgresql://localhost/kazipulse
```

**Option B: Supabase (cloud, easier)**
- Go to https://supabase.com
- Create new project
- Copy connection string to .env: `DATABASE_URL=...`
- Run schema in SQL editor:
  ```
  Copy entire schema.sql content and paste in Supabase SQL editor → Run
  ```

### 4. Get WhatsApp credentials
**Go to Meta Developers:** https://developers.facebook.com
1. Create new app → Choose "Business" type
2. Add "WhatsApp" product
3. Get Phone Number ID, Business Account ID, Access Token
4. Update .env:
   ```
   META_ACCESS_TOKEN=your_token
   PHONE_NUMBER_ID=your_phone_id
   BUSINESS_ACCOUNT_ID=your_account_id
   ```

### 5. Get OpenAI API key
- Go to https://platform.openai.com
- Create API key → Copy to .env: `OPENAI_API_KEY=...`
- Set up billing ($5–20 for MVP)

### 6. Deploy webhook (public URL needed)
Meta needs a PUBLIC URL to send messages to. Local development won't work.

**Option A: Render (recommended)**
```bash
# Push code to GitHub first
# Go to https://render.com
# Create New → Web Service
# Connect GitHub repo
# Runtime: Node
# Build: npm install
# Start: npm start
# After deploy, copy your URL (e.g., https://kazipulse.onrender.com)
```

**Option B: Railway**
```bash
# Go to https://railway.app
# Create new project → Deploy from GitHub
# Follow their setup
```

### 7. Register webhook in Meta Dashboard
```
Dashboard → WhatsApp → Configuration
- Callback URL: https://your-deployed-url.com/webhook
- Verify Token: your_webhook_token_here (same as .env)
- Subscribe to: messages
```

### 8. Run locally (for testing)
```bash
npm run dev
# Server runs on http://localhost:3000
```

Test webhook:
```bash
curl http://localhost:3000/health
# Should return: {"status":"OK"}
```

---

## 🏗️ Architecture

```
WhatsApp Group
    ↓ (messages)
Meta Cloud API
    ↓ (webhook POST)
Express Server (server.js)
    ↓
AI Extraction (ai.js)
    ↓ (job detected?)
PostgreSQL Database (db.js)
    ↓
Next.js Frontend (separate repo)
    ↓
Job Board Website
```

---

## 📁 File Structure

```
kazipulse-backend/
├── server.js           # Main Express app + webhook handler
├── db.js               # Database queries
├── ai.js               # OpenAI job extraction
├── schema.sql          # Database schema
├── .env.example        # Template
├── package.json
└── README.md           # This file
```

---

## 🔄 Message Flow

1. User sends message in WhatsApp group
2. Meta receives it → POST /webhook on your server
3. server.js logs the message
4. server.js calls ai.isJobPost() (OpenAI)
5. If YES → ai.extractJobDetails() (OpenAI)
6. db.insertJob() saves to PostgreSQL
7. Next.js frontend queries /api/jobs → displays on website

---

## 🧪 Testing

### Test 1: Webhook connectivity
```bash
curl -X POST http://localhost:3000/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "object": "whatsapp_business_account",
    "entry": [{
      "changes": [{
        "value": {
          "messages": [{
            "from": "1234567890",
            "id": "msg_1",
            "text": { "body": "Hiring: Software Engineer in Nairobi. Contact: jobs@company.com" }
          }],
          "metadata": { "phone_number_id": "your_phone_id" }
        }
      }]
    }]
  }'
```

### Test 2: AI extraction
```bash
node -e "
const ai = require('./ai.js');
ai.processJobMessage('Urgent: Software Engineer needed in Nairobi. Python, React. Contact: john@startup.co').then(console.log);
"
```

### Test 3: Database
```bash
node -e "
const db = require('./db.js');
db.getAllJobs(5).then(jobs => console.log(jobs));
"
```

---

## 🚀 Deployment Checklist

- [ ] All .env variables set (no hardcoded secrets)
- [ ] Database production backup enabled
- [ ] Server logs configured
- [ ] Error handling in place
- [ ] Webhook verified in Meta dashboard
- [ ] Test message sent successfully
- [ ] Frontend connected to backend API
- [ ] SSL/HTTPS enabled (Render/Railway do this automatically)

---

## 🐛 Common Issues

**1. "Webhook verification failed"**
- Check WEBHOOK_VERIFY_TOKEN matches Meta dashboard
- Make sure public URL is correct
- Server must be running

**2. "OpenAI API key invalid"**
- Check key at platform.openai.com
- Ensure billing is set up
- Key should be string without quotes in .env

**3. "Database connection failed"**
- Check DATABASE_URL format
- Make sure database exists
- Test: `psql $DATABASE_URL -c "SELECT 1"`

**4. "Duplicate job error"**
- This is expected and good! Means deduplication is working.
- Check logs to see job was filtered.

---

## 📚 Next Steps

1. **Week 1 complete?** → Move to Week 2: AI extraction + database
2. **Week 2 complete?** → Start Next.js frontend (separate repo)
3. **Week 3 complete?** → Test end-to-end
4. **Week 4 complete?** → Launch!

---

## 💡 Performance Tips

- Add caching: `npm install redis` (optional)
- Batch AI calls if you get 100+ messages/hour
- Add rate limiting: `npm install express-rate-limit`
- Monitor OpenAI costs with billing alerts

---

## 📞 Support

For issues:
1. Check logs: `node server.js` (run locally to see errors)
2. Check .env is correct: `cat .env`
3. Check database is connected: `curl http://localhost:3000/health`
4. Check Meta webhook registration is correct

Good luck! 🚀
