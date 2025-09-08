// AI Service for CV parsing using Gemini API

const API_KEY = process.env.REACT_APP_GEMINI_API_KEY;
const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent';

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

// Request timeout
const REQUEST_TIMEOUT = 30000; // 30 seconds

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const createPrompt = (cvText) => {
  return `Parse the following CV/resume text and extract structured information. Return ONLY a valid JSON object with the following structure:

{
  "personalInfo": {
    "fullName": "",
    "location": "",
    "phone": "",
    "email": "",
    "portfolio": "",
    "linkedin": "",
    "github": ""
  },
  "summary": "",
  "skills": [
    {
      "category": "",
      "skillList": ""
    }
  ],
  "experience": [
    {
      "titleCompany": "",
      "locationDates": "",
      "description": ""
    }
  ],
  "projects": [
    {
      "projectName": "",
      "projectLink": "",
      "description": ""
    }
  ],
  "education": [
    {
      "degree": "",
      "institution": "",
      "modules": ""
    }
  ],
  "certifications": [
    {
      "certName": "",
      "certLink": ""
    }
  ],
  "extracurricular": "",
  "languages": "",
  "interests": ""
}

CV Text:
${cvText}

Important: Return ONLY the JSON object, no additional text or formatting.`;
};

const createJobAdaptedPrompt = (cvText, jobDescription) => {
  return `Analyze the job description and CV text below. Parse the CV and adapt it to match the job requirements.

Job Description:
${jobDescription}

CV Text:
${cvText}

Instructions:
1. Extract structured CV information using the standard format
2. Emphasize skills and experience that match job requirements
3. Reorder and prioritize content based on job relevance
4. Add relevant keywords naturally where appropriate
5. Provide adaptation feedback

Return ONLY a valid JSON object with this structure:
{
  "cvData": {
    "personalInfo": {
      "fullName": "",
      "location": "",
      "phone": "",
      "email": "",
      "portfolio": "",
      "linkedin": "",
      "github": ""
    },
    "summary": "",
    "skills": [
      {
        "category": "",
        "skillList": ""
      }
    ],
    "experience": [
      {
        "titleCompany": "",
        "locationDates": "",
        "description": ""
      }
    ],
    "projects": [
      {
        "projectName": "",
        "projectLink": "",
        "description": ""
      }
    ],
    "education": [
      {
        "degree": "",
        "institution": "",
        "modules": ""
      }
    ],
    "certifications": [
      {
        "certName": "",
        "certLink": ""
      }
    ],
    "extracurricular": "",
    "languages": "",
    "interests": ""
  },
  "adaptationFeedback": {
    "skillsEmphasized": [],
    "experienceHighlighted": [],
    "keywordsAdded": [],
    "sectionsReordered": false,
    "matchScore": 0,
    "suggestions": []
  }
}

Important: Return ONLY the JSON object, no additional text or formatting.`;
};

const createJobBasedPrompt = (jobDescription, personalInfo) => {
  return `Generate a CV template based on the job description and basic personal information provided.

Job Description:
${jobDescription}

Personal Information:
${JSON.stringify(personalInfo)}

Instructions:
1. Create a CV structure that matches the job requirements
2. Generate placeholder content that the user can customize
3. Focus on skills and experience areas mentioned in the job description
4. Include relevant sections based on job requirements
5. Provide guidance on what content needs to be personalized

Return ONLY a valid JSON object with this structure:
{
  "cvData": {
    "personalInfo": {
      "fullName": "${personalInfo.fullName || ''}",
      "location": "${personalInfo.location || ''}",
      "phone": "${personalInfo.phone || ''}",
      "email": "${personalInfo.email || ''}",
      "portfolio": "${personalInfo.portfolio || ''}",
      "linkedin": "${personalInfo.linkedin || ''}",
      "github": "${personalInfo.github || ''}"
    },
    "summary": "",
    "skills": [],
    "experience": [],
    "projects": [],
    "education": [],
    "certifications": [],
    "extracurricular": "",
    "languages": "",
    "interests": ""
  },
  "generationFeedback": {
    "templatedSections": [],
    "requiredCustomization": [],
    "jobMatchAreas": [],
    "suggestions": []
  }
}

Important: Return ONLY the JSON object, no additional text or formatting.`;
};

const createJobAnalysisPrompt = (jobDescription) => {
  return `Analyze the following job description and extract key information.

Job Description:
${jobDescription}

Instructions:
1. Extract key skills and technologies mentioned
2. Identify experience requirements
3. Determine education/certification requirements
4. Extract company and position information
5. Identify important keywords for CV optimization

Return ONLY a valid JSON object with this structure:
{
  "analysis": {
    "position": "",
    "company": "",
    "keySkills": [],
    "technologies": [],
    "experienceLevel": "",
    "educationRequirements": [],
    "certificationRequirements": [],
    "keywords": [],
    "responsibilities": [],
    "requirements": [],
    "niceToHave": []
  }
}

Important: Return ONLY the JSON object, no additional text or formatting.`;
};

const createUrlCorrectionPrompt = (invalidUrl, context = '') => {
  return `You are an expert at correcting URLs. The following URL is invalid: "${invalidUrl}"
${context ? `Context: ${context}` : ''}

Please provide a corrected version of this URL that would be valid. 
Return ONLY the corrected URL, nothing else.

Examples of corrections:
- "github.com/username" → "https://github.com/username"
- "linkedin.com/in/username" → "https://linkedin.com/in/username"
- "www.portfolio.com" → "https://www.portfolio.com"
- "username.github.io" → "https://username.github.io"

Corrected URL:`;
};

const validateParsedData = (data) => {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid data structure');
  }

  // Ensure required structure exists
  const requiredFields = ['personalInfo', 'summary', 'skills', 'experience', 'projects', 'education', 'certifications', 'extracurricular', 'languages', 'interests'];
  
  for (const field of requiredFields) {
    if (!(field in data)) {
      data[field] = field === 'personalInfo' ? {} : (Array.isArray(data[field]) ? [] : '');
    }
  }

  // Ensure arrays are arrays
  const arrayFields = ['skills', 'experience', 'projects', 'education', 'certifications'];
  arrayFields.forEach(field => {
    if (!Array.isArray(data[field])) {
      data[field] = [];
    }
  });

  // Ensure personalInfo is an object
  if (typeof data.personalInfo !== 'object' || data.personalInfo === null) {
    data.personalInfo = {};
  }

  return data;
};

const validateJobAdaptedData = (data) => {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid job-adapted data structure');
  }

  // Validate cvData
  if (!data.cvData) {
    throw new Error('Missing cvData in job-adapted response');
  }
  data.cvData = validateParsedData(data.cvData);

  // Validate adaptationFeedback
  if (!data.adaptationFeedback) {
    data.adaptationFeedback = {
      skillsEmphasized: [],
      experienceHighlighted: [],
      keywordsAdded: [],
      sectionsReordered: false,
      matchScore: 0,
      suggestions: []
    };
  }

  // Ensure feedback arrays exist
  const feedbackArrays = ['skillsEmphasized', 'experienceHighlighted', 'keywordsAdded', 'suggestions'];
  feedbackArrays.forEach(field => {
    if (!Array.isArray(data.adaptationFeedback[field])) {
      data.adaptationFeedback[field] = [];
    }
  });

  // Ensure matchScore is a number
  if (typeof data.adaptationFeedback.matchScore !== 'number') {
    data.adaptationFeedback.matchScore = 0;
  }

  return data;
};

const validateJobBasedData = (data) => {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid job-based data structure');
  }

  // Validate cvData
  if (!data.cvData) {
    throw new Error('Missing cvData in job-based response');
  }
  data.cvData = validateParsedData(data.cvData);

  // Validate generationFeedback
  if (!data.generationFeedback) {
    data.generationFeedback = {
      templatedSections: [],
      requiredCustomization: [],
      jobMatchAreas: [],
      suggestions: []
    };
  }

  // Ensure feedback arrays exist
  const feedbackArrays = ['templatedSections', 'requiredCustomization', 'jobMatchAreas', 'suggestions'];
  feedbackArrays.forEach(field => {
    if (!Array.isArray(data.generationFeedback[field])) {
      data.generationFeedback[field] = [];
    }
  });

  return data;
};

const validateJobAnalysisData = (data) => {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid job analysis data structure');
  }

  if (!data.analysis) {
    throw new Error('Missing analysis in job analysis response');
  }

  const analysis = data.analysis;
  
  // Ensure required fields exist
  const stringFields = ['position', 'company', 'experienceLevel'];
  stringFields.forEach(field => {
    if (typeof analysis[field] !== 'string') {
      analysis[field] = '';
    }
  });

  // Ensure array fields exist
  const arrayFields = ['keySkills', 'technologies', 'educationRequirements', 'certificationRequirements', 'keywords', 'responsibilities', 'requirements', 'niceToHave'];
  arrayFields.forEach(field => {
    if (!Array.isArray(analysis[field])) {
      analysis[field] = [];
    }
  });

  return data;
};

// Test function to verify API connectivity
export const testAPIConnection = async () => {
  if (!API_KEY) {
    throw new Error('API key not configured');
  }
  
  try {
    const response = await fetch(`${API_URL}?key=${API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      mode: 'cors',
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: 'Hello, can you respond with just "API connection successful"?'
          }]
        }]
      })
    });
    
    console.log('API Test Response Status:', response.status);
    console.log('API Test Response Headers:', [...response.headers.entries()]);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Test Error Response:', errorText);
      throw new Error(`API test failed: ${response.status} ${response.statusText}`);
    }
    
    const result = await response.json();
    console.log('API Test Success:', result);
    return result;
  } catch (error) {
    console.error('API Test Error:', error);
    throw error;
  }
};

// Enhanced method for job-adapted CV parsing
export const parseJobAdaptedCV = async (cvText, jobDescription) => {
  if (!cvText || typeof cvText !== 'string' || cvText.trim().length === 0) {
    throw new Error('CV text is required and must be a non-empty string');
  }

  if (!jobDescription || typeof jobDescription !== 'string' || jobDescription.trim().length === 0) {
    throw new Error('Job description is required and must be a non-empty string');
  }

  if (!API_KEY) {
    throw new Error('Gemini API key is not configured. Please set REACT_APP_GEMINI_API_KEY in your environment variables.');
  }

  const prompt = createJobAdaptedPrompt(cvText, jobDescription);

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

      const response = await fetch(`${API_URL}?key=${API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        mode: 'cors',
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.2,
            topK: 1,
            topP: 1,
            maxOutputTokens: 3072,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            }
          ]
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('API Error Details:', {
          status: response.status,
          statusText: response.statusText,
          errorData: errorData
        });
        
        if (response.status === 403) {
          throw new Error('API key is invalid or has insufficient permissions. Please check your Gemini API key.');
        } else if (response.status === 429) {
          throw new Error('API rate limit exceeded. Please wait a moment and try again.');
        } else if (response.status >= 500) {
          throw new Error('Google AI service is temporarily unavailable. Please try again later.');
        } else {
          throw new Error(`API request failed: ${response.status} ${response.statusText}. ${errorData.error?.message || ''}`);
        }
      }

      const result = await response.json();
      
      if (!result.candidates || !result.candidates[0] || !result.candidates[0].content) {
        throw new Error('Invalid response structure from API');
      }

      const generatedText = result.candidates[0].content.parts[0].text;
      
      if (!generatedText) {
        throw new Error('No content generated by API');
      }

      // Try to extract JSON from the response
      let jsonMatch = generatedText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No valid JSON found in API response');
      }

      let parsedData;
      try {
        parsedData = JSON.parse(jsonMatch[0]);
      } catch (parseError) {
        throw new Error(`Failed to parse JSON response: ${parseError.message}`);
      }

      // Validate and normalize the data
      const validatedData = validateJobAdaptedData(parsedData);
      
      return validatedData;

    } catch (error) {
      console.error(`Job-adapted parsing attempt ${attempt} failed:`, error);

      if (attempt === MAX_RETRIES) {
        // On final attempt, throw a user-friendly error
        if (error.name === 'AbortError') {
          throw new Error('Request timed out. Please try again with shorter text.');
        } else if (error.message.includes('API key')) {
          throw error; // Re-throw API key errors as-is
        } else if (error.message.includes('API request failed')) {
          throw new Error('Failed to connect to AI service. Please check your internet connection and try again.');
        } else if (error.message.includes('JSON')) {
          throw new Error('AI service returned invalid data. Please try again or check your input format.');
        } else {
          throw new Error('Failed to parse job-adapted CV. Please try again or check your input format.');
        }
      }

      // Wait before retrying (exponential backoff)
      await sleep(RETRY_DELAY * attempt);
    }
  }
};

// Method for generating CV from job description alone
export const generateJobBasedCV = async (jobDescription, personalInfo = {}) => {
  if (!jobDescription || typeof jobDescription !== 'string' || jobDescription.trim().length === 0) {
    throw new Error('Job description is required and must be a non-empty string');
  }

  if (!API_KEY) {
    throw new Error('Gemini API key is not configured. Please set REACT_APP_GEMINI_API_KEY in your environment variables.');
  }

  const prompt = createJobBasedPrompt(jobDescription, personalInfo);

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

      const response = await fetch(`${API_URL}?key=${API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        mode: 'cors',
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.3,
            topK: 1,
            topP: 1,
            maxOutputTokens: 2048,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            }
          ]
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('API Error Details:', {
          status: response.status,
          statusText: response.statusText,
          errorData: errorData
        });
        
        if (response.status === 403) {
          throw new Error('API key is invalid or has insufficient permissions. Please check your Gemini API key.');
        } else if (response.status === 429) {
          throw new Error('API rate limit exceeded. Please wait a moment and try again.');
        } else if (response.status >= 500) {
          throw new Error('Google AI service is temporarily unavailable. Please try again later.');
        } else {
          throw new Error(`API request failed: ${response.status} ${response.statusText}. ${errorData.error?.message || ''}`);
        }
      }

      const result = await response.json();
      
      if (!result.candidates || !result.candidates[0] || !result.candidates[0].content) {
        throw new Error('Invalid response structure from API');
      }

      const generatedText = result.candidates[0].content.parts[0].text;
      
      if (!generatedText) {
        throw new Error('No content generated by API');
      }

      // Try to extract JSON from the response
      let jsonMatch = generatedText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No valid JSON found in API response');
      }

      let parsedData;
      try {
        parsedData = JSON.parse(jsonMatch[0]);
      } catch (parseError) {
        throw new Error(`Failed to parse JSON response: ${parseError.message}`);
      }

      // Validate and normalize the data
      const validatedData = validateJobBasedData(parsedData);
      
      return validatedData;

    } catch (error) {
      console.error(`Job-based generation attempt ${attempt} failed:`, error);

      if (attempt === MAX_RETRIES) {
        // On final attempt, throw a user-friendly error
        if (error.name === 'AbortError') {
          throw new Error('Request timed out. Please try again with a shorter job description.');
        } else if (error.message.includes('API key')) {
          throw error; // Re-throw API key errors as-is
        } else if (error.message.includes('API request failed')) {
          throw new Error('Failed to connect to AI service. Please check your internet connection and try again.');
        } else if (error.message.includes('JSON')) {
          throw new Error('AI service returned invalid data. Please try again or check your job description format.');
        } else {
          throw new Error('Failed to generate job-based CV. Please try again or check your job description format.');
        }
      }

      // Wait before retrying (exponential backoff)
      await sleep(RETRY_DELAY * attempt);
    }
  }
};

// Method for analyzing job descriptions
export const analyzeJobDescription = async (jobDescription) => {
  if (!jobDescription || typeof jobDescription !== 'string' || jobDescription.trim().length === 0) {
    throw new Error('Job description is required and must be a non-empty string');
  }

  if (!API_KEY) {
    throw new Error('Gemini API key is not configured. Please set REACT_APP_GEMINI_API_KEY in your environment variables.');
  }

  const prompt = createJobAnalysisPrompt(jobDescription);

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

      const response = await fetch(`${API_URL}?key=${API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        mode: 'cors',
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.1,
            topK: 1,
            topP: 1,
            maxOutputTokens: 1024,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            }
          ]
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('API Error Details:', {
          status: response.status,
          statusText: response.statusText,
          errorData: errorData
        });
        
        if (response.status === 403) {
          throw new Error('API key is invalid or has insufficient permissions. Please check your Gemini API key.');
        } else if (response.status === 429) {
          throw new Error('API rate limit exceeded. Please wait a moment and try again.');
        } else if (response.status >= 500) {
          throw new Error('Google AI service is temporarily unavailable. Please try again later.');
        } else {
          throw new Error(`API request failed: ${response.status} ${response.statusText}. ${errorData.error?.message || ''}`);
        }
      }

      const result = await response.json();
      
      if (!result.candidates || !result.candidates[0] || !result.candidates[0].content) {
        throw new Error('Invalid response structure from API');
      }

      const generatedText = result.candidates[0].content.parts[0].text;
      
      if (!generatedText) {
        throw new Error('No content generated by API');
      }

      // Try to extract JSON from the response
      let jsonMatch = generatedText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No valid JSON found in API response');
      }

      let parsedData;
      try {
        parsedData = JSON.parse(jsonMatch[0]);
      } catch (parseError) {
        throw new Error(`Failed to parse JSON response: ${parseError.message}`);
      }

      // Validate and normalize the data
      const validatedData = validateJobAnalysisData(parsedData);
      
      return validatedData;

    } catch (error) {
      console.error(`Job analysis attempt ${attempt} failed:`, error);

      if (attempt === MAX_RETRIES) {
        // On final attempt, throw a user-friendly error
        if (error.name === 'AbortError') {
          throw new Error('Request timed out. Please try again with a shorter job description.');
        } else if (error.message.includes('API key')) {
          throw error; // Re-throw API key errors as-is
        } else if (error.message.includes('API request failed')) {
          throw new Error('Failed to connect to AI service. Please check your internet connection and try again.');
        } else if (error.message.includes('JSON')) {
          throw new Error('AI service returned invalid data. Please try again or check your job description format.');
        } else {
          throw new Error('Failed to analyze job description. Please try again or check your job description format.');
        }
      }

      // Wait before retrying (exponential backoff)
      await sleep(RETRY_DELAY * attempt);
    }
  }
};

/**
 * Corrects an invalid URL using AI
 * @param {string} invalidUrl - The invalid URL to correct
 * @param {string} context - Optional context for the URL (e.g., "GitHub profile", "Portfolio website")
 * @returns {Promise<string>} - The corrected URL
 */
export const correctUrl = async (invalidUrl, context = '') => {
  if (!invalidUrl || typeof invalidUrl !== 'string') {
    throw new Error('Invalid URL is required');
  }

  if (!API_KEY) {
    throw new Error('Gemini API key is not configured. Please set REACT_APP_GEMINI_API_KEY in your environment variables.');
  }

  const prompt = createUrlCorrectionPrompt(invalidUrl, context);

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

      const response = await fetch(`${API_URL}?key=${API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        mode: 'cors',
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.1,
            topK: 1,
            topP: 1,
            maxOutputTokens: 100,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            }
          ]
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('API Error Details:', {
          status: response.status,
          statusText: response.statusText,
          errorData: errorData
        });
        
        if (response.status === 403) {
          throw new Error('API key is invalid or has insufficient permissions. Please check your Gemini API key.');
        } else if (response.status === 429) {
          throw new Error('API rate limit exceeded. Please wait a moment and try again.');
        } else if (response.status >= 500) {
          throw new Error('Google AI service is temporarily unavailable. Please try again later.');
        } else {
          throw new Error(`API request failed: ${response.status} ${response.statusText}. ${errorData.error?.message || ''}`);
        }
      }

      const result = await response.json();
      
      if (!result.candidates || !result.candidates[0] || !result.candidates[0].content) {
        throw new Error('Invalid response structure from API');
      }

      const generatedText = result.candidates[0].content.parts[0].text;
      
      if (!generatedText) {
        throw new Error('No content generated by API');
      }

      // Extract the URL from the response (should be the first line)
      const correctedUrl = generatedText.trim().split('\n')[0].trim();
      
      // Basic validation that it looks like a URL
      try {
        new URL(correctedUrl);
        return correctedUrl;
      } catch {
        throw new Error('AI returned an invalid URL');
      }

    } catch (error) {
      console.error(`URL correction attempt ${attempt} failed:`, error);

      if (attempt === MAX_RETRIES) {
        // On final attempt, throw a user-friendly error
        if (error.name === 'AbortError') {
          throw new Error('Request timed out. Please try again.');
        } else if (error.message.includes('API key')) {
          throw error; // Re-throw API key errors as-is
        } else if (error.message.includes('API request failed')) {
          throw new Error('Failed to connect to AI service. Please check your internet connection and try again.');
        } else {
          throw new Error(`Failed to correct URL: ${error.message}`);
        }
      }

      // Wait before retrying (exponential backoff)
      await sleep(RETRY_DELAY * attempt);
    }
  }
};

export const parseCV = async (cvText) => {
  if (!cvText || typeof cvText !== 'string' || cvText.trim().length === 0) {
    throw new Error('CV text is required and must be a non-empty string');
  }

  if (!API_KEY) {
    throw new Error('Gemini API key is not configured. Please set REACT_APP_GEMINI_API_KEY in your environment variables.');
  }

  const prompt = createPrompt(cvText);

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

      const response = await fetch(`${API_URL}?key=${API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        mode: 'cors',
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.1,
            topK: 1,
            topP: 1,
            maxOutputTokens: 2048,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            }
          ]
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('API Error Details:', {
          status: response.status,
          statusText: response.statusText,
          errorData: errorData
        });
        
        if (response.status === 403) {
          throw new Error('API key is invalid or has insufficient permissions. Please check your Gemini API key.');
        } else if (response.status === 429) {
          throw new Error('API rate limit exceeded. Please wait a moment and try again.');
        } else if (response.status >= 500) {
          throw new Error('Google AI service is temporarily unavailable. Please try again later.');
        } else {
          throw new Error(`API request failed: ${response.status} ${response.statusText}. ${errorData.error?.message || ''}`);
        }
      }

      const result = await response.json();
      
      if (!result.candidates || !result.candidates[0] || !result.candidates[0].content) {
        throw new Error('Invalid response structure from API');
      }

      const generatedText = result.candidates[0].content.parts[0].text;
      
      if (!generatedText) {
        throw new Error('No content generated by API');
      }

      // Try to extract JSON from the response
      let jsonMatch = generatedText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No valid JSON found in API response');
      }

      let parsedData;
      try {
        parsedData = JSON.parse(jsonMatch[0]);
      } catch (parseError) {
        throw new Error(`Failed to parse JSON response: ${parseError.message}`);
      }

      // Validate and normalize the data
      const validatedData = validateParsedData(parsedData);
      
      return validatedData;

    } catch (error) {
      console.error(`Attempt ${attempt} failed:`, error);

      if (attempt === MAX_RETRIES) {
        // On final attempt, throw a user-friendly error
        if (error.name === 'AbortError') {
          throw new Error('Request timed out. Please try again with a shorter CV text.');
        } else if (error.message.includes('API key')) {
          throw error; // Re-throw API key errors as-is
        } else if (error.message.includes('API request failed')) {
          throw new Error('Failed to connect to AI service. Please check your internet connection and try again.');
        } else if (error.message.includes('JSON')) {
          throw new Error('AI service returned invalid data. Please try again or check your CV format.');
        } else {
          throw new Error('Failed to parse CV. Please try again or check your CV format.');
        }
      }

      // Wait before retrying (exponential backoff)
      await sleep(RETRY_DELAY * attempt);
    }
  }
};