
export const mockResult = {
  success: true,
  resultId: 'demo-001',

  model_version: 'NeuroRAG-demo-v1',

  domain: {
    label: 'Technology',
    confidence: 0.82,
  },

  sentiment: 'Neutral',

  retrieved: [
    {
      rank: 1,
      sentence: 'Artificial intelligence is transforming modern technology.',
      score: 0.94,
    },
    {
      rank: 2,
      sentence: 'Machine learning helps computers identify patterns.',
      score: 0.89,
    },
    {
      rank: 3,
      sentence: 'Neural networks are inspired by the human brain.',
      score: 0.85,
    },
    {
      rank: 4,
      sentence: 'Deep learning uses multiple layers of computation.',
      score: 0.81,
    },
    {
      rank: 5,
      sentence: 'Natural language processing helps computers understand text.',
      score: 0.78,
    },
  ],

  refined_answer:
    'The signal most closely matches content about artificial intelligence and modern technology.',

  answer_confidence: 'medium',

  latency_ms: 1500,

  warning:
    'DEMO ONLY: These are sample results, not predictions decoded from your uploaded EEG. Model confidence is not validated for unseen users.',
}
