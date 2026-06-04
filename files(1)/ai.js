const OpenAI = require('openai');
const dotenv = require('dotenv');

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Check if a message is a job post
const isJobPost = async (text) => {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a job post detector. Respond with only "YES" or "NO".',
        },
        {
          role: 'user',
          content: `Is this a job posting? Text: "${text}"`,
        },
      ],
      max_tokens: 10,
    });

    const answer = response.choices[0].message.content.trim().toUpperCase();
    console.log(`🤔 Job detection: ${answer}`);
    return answer.includes('YES');
  } catch (err) {
    console.error('❌ Error in job detection:', err.message);
    return false;
  }
};

// Extract job details from text
const extractJobDetails = async (text) => {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a job data extractor. Extract job information and respond ONLY with valid JSON, no other text.
          If a field is not found, use null.
          Example: {"title": "Software Engineer", "company": "Acme Inc", "location": "Nairobi", "contact": "jobs@acme.com"}`,
        },
        {
          role: 'user',
          content: `Extract job title, company, location, and contact from this text:\n\n"${text}"`,
        },
      ],
      max_tokens: 200,
    });

    let extracted = response.choices[0].message.content.trim();
    
    // Remove markdown code blocks if present
    extracted = extracted.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    
    const jobData = JSON.parse(extracted);
    console.log(`✅ Extracted: ${jobData.title || 'N/A'} @ ${jobData.company || 'N/A'}`);
    
    return jobData;
  } catch (err) {
    console.error('❌ Error in job extraction:', err.message);
    return null;
  }
};

// Combined function: detect + extract
const processJobMessage = async (text) => {
  console.log('\n🔄 Processing message...');
  
  const isJob = await isJobPost(text);
  if (!isJob) {
    console.log('❌ Not a job post, skipping');
    return null;
  }

  const jobDetails = await extractJobDetails(text);
  return jobDetails;
};

module.exports = {
  isJobPost,
  extractJobDetails,
  processJobMessage,
};
