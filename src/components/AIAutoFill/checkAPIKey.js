// Simple utility to check if API key is configured
export const isAPIKeyConfigured = () => {
  return !!process.env.REACT_APP_GEMINI_API_KEY;
};

export const getAPIKeyStatus = () => {
  const hasKey = isAPIKeyConfigured();
  return {
    configured: hasKey,
    message: hasKey 
      ? 'API key is configured' 
      : 'API key is not configured. Please set REACT_APP_GEMINI_API_KEY in your environment variables.'
  };
};