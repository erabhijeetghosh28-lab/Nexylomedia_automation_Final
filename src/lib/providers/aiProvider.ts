import { logger } from '../logger';

const USE_REAL_AI = process.env.FEATURE_USE_REAL_AI === 'true';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';
const MAX_REQUESTS_PER_MINUTE = parseInt(process.env.MAX_AI_REQUESTS_PER_MINUTE || '10');

interface EnrichmentResult {
  ai_summary: string;
  ai_pain_points: string[];
  ai_recommendations: string[];
  opportunity_score: number;
  budget_score: number;
  digital_maturity_score: number;
  requirement_quality: number;
}

export async function generateEnrichment(lead: {
  name: string;
  city?: string;
  property_type?: string;
  budget?: number;
  requirement?: string;
}): Promise<EnrichmentResult> {
  if (USE_REAL_AI && OPENAI_API_KEY) {
    return generateEnrichmentOpenAI(lead);
  }

  // Mock/deterministic response
  return generateEnrichmentMock(lead);
}

async function generateEnrichmentOpenAI(lead: any): Promise<EnrichmentResult> {
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are an AI assistant that analyzes real estate/interior design leads. 
            Respond ONLY with valid JSON matching this exact structure:
            {
              "ai_summary": "string (40-60 words)",
              "ai_pain_points": ["exactly 3 bullets, each <=18 words"],
              "ai_recommendations": ["exactly 3 bullets, each <=18 words"],
              "opportunity_score": 0-100,
              "budget_score": 0-100,
              "digital_maturity_score": 0-100,
              "requirement_quality": 0-100
            }
            Be professional, concise, respectful. No pricing claims or guarantees. No PII in output.`,
          },
          {
            role: 'user',
            content: `Analyze this lead: Name: ${lead.name}, City: ${lead.city || 'N/A'}, Property: ${lead.property_type || 'N/A'}, Budget: ${lead.budget ? `₹${lead.budget}` : 'N/A'}, Requirement: ${lead.requirement || 'N/A'}`,
          },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    const content = JSON.parse(data.choices[0].message.content);
    
    return {
      ai_summary: content.ai_summary || '',
      ai_pain_points: Array.isArray(content.ai_pain_points) ? content.ai_pain_points : [],
      ai_recommendations: Array.isArray(content.ai_recommendations) ? content.ai_recommendations : [],
      opportunity_score: Math.max(0, Math.min(100, content.opportunity_score || 50)),
      budget_score: Math.max(0, Math.min(100, content.budget_score || 50)),
      digital_maturity_score: Math.max(0, Math.min(100, content.digital_maturity_score || 50)),
      requirement_quality: Math.max(0, Math.min(100, content.requirement_quality || 50)),
    };
  } catch (err) {
    logger.error({ err }, 'OpenAI enrichment failed, falling back to mock');
    return generateEnrichmentMock(lead);
  }
}

function generateEnrichmentMock(lead: any): EnrichmentResult {
  // Deterministic mock based on lead data
  const budget = lead.budget || 0;
  const budgetScore = budget >= 5000000 ? 90 : budget >= 3000000 ? 70 : budget >= 1000000 ? 50 : 30;
  
  return {
    ai_summary: `${lead.name} is interested in ${lead.property_type || 'property'} in ${lead.city || 'their city'}. Budget indicates ${budget >= 3000000 ? 'premium' : 'mid-range'} segment.`,
    ai_pain_points: [
      'Need timely project completion',
      'Quality and design expectations',
      'Budget transparency concerns',
    ],
    ai_recommendations: [
      'Provide detailed project timeline',
      'Showcase portfolio and testimonials',
      'Offer flexible payment options',
    ],
    opportunity_score: budget >= 3000000 ? 85 : 60,
    budget_score: budgetScore,
    digital_maturity_score: lead.requirement ? 65 : 40,
    requirement_quality: lead.requirement && lead.requirement.length > 50 ? 75 : 50,
  };
}

export function health() {
  return {
    provider: USE_REAL_AI ? 'openai' : 'mock',
    available: USE_REAL_AI ? !!OPENAI_API_KEY : true,
  };
}

