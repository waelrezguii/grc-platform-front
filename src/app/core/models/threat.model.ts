export interface Threat {
  id?: number;
  name: string;
  description: string;
  sourceType: 'human' | 'non-human';  // Human or non-human source
  sourceCategory: string;  // For human: 'intentional' | 'accidental', For non-human: 'natural' | 'technical'
  origin: 'internal' | 'external';  // Origin of the threat: internal or external
  assets?: { id: number, name: string }[];  // Associated assets
  impactDescription?: string;  // Description of potential impact
  likelihood?: 'low' | 'medium' | 'high' | 'very-high';  // Likelihood of occurrence
  lastUpdated?: Date | string;  // Last modification date
  status?: 'active' | 'mitigated' | 'accepted';  // Status of the threat
  [key: string]: any; // Add index signature for dynamic property access
}

// Categories by source type - keep values lowercase for consistency
export const SourceCategories = {
  human: ['intentional', 'accidental'],
  'non-human': ['environmental', 'technical']
}; 