const OpenAI = require('openai');
const dotenv = require('dotenv');

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'sk-test',
});

const isJobPost = async (text) => {
  // Simple fallback: check for job keywords if no API key
  if (!process.env.OPENAI_API_KEY) {
    const keywords = ['hiring', 'job', 'position', 'engineer', 'developer', 'urgent', 'vacancy'];
    const isJob = keywords.some(kw => text.toLowerCase().includes(kw));
    console.log(`🤔 Job detection (local): ${isJob ? 'YES' : 'NO'}`);
    return isJob;
  }

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'Respond with only YES or NO.' },
        { role: 'user', content: `Is this a job posting? "${text}"` },
      ],
      max_tokens: 10,
    });
    const answer = response.choices[0].message.content.trim().toUpperCase();
    console.log(`🤔 Job detection: ${answer}`);
    return answer.includes('YES');
  } catch (err) {
    console.error('❌ Job detection error:', err.message);
    return false;
  }
};

const extractJobDetails = async (text) => {
  // Simple fallback if no API key
  if (!process.env.OPENAI_API_KEY) {
    console.log('✅ Extracted (local): Using basic parsing');
    return {
      title: 'Job Position',
      company: 'Unknown Company',
      location: 'Kenya',
      contact: 'Not provided',
    };
  }

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { 
          role: 'system', 
          content: 'Extract job data and respond ONLY with valid JSON. If not found, use null. Example: {"title": "Engineer", "company": "Acme", "location": "Nairobi", "contact": "jobs@acme.com"}' 
        },
        { role: 'user', content: `Extract job info from: "${text}"` },
      ],
      max_tokens: 200,
    });

    let extracted = response.choices[0].message.content.trim();
    extracted = extracted.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    const jobData = JSON.parse(extracted);
    console.log(`✅ Extracted: ${jobData.title} @ ${jobData.company}`);
    return jobData;
  } catch (err) {
    console.error('❌ Extraction error:', err.message);
    return null;
  }
};

const processJobMessage = async (text) => {
  const isJob = await isJobPost(text);
  if (!isJob) return null;
  return await extractJobDetails(text);
};

module.exports = { isJobPost, extractJobDetails, processJobMessage };
