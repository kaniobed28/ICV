// Custom hook for AI-powered URL correction
import { useState } from 'react';
import { correctUrl } from '../services/aiService';

/**
 * Hook for AI-powered URL correction
 * @returns {Object} Object containing correction state and functions
 */
const useAiUrlCorrection = () => {
  const [isCorrecting, setIsCorrecting] = useState(false);
  const [isCorrectingAll, setIsCorrectingAll] = useState(false);
  const [correctionError, setCorrectionError] = useState(null);
  const [correctionErrors, setCorrectionErrors] = useState([]); // For batch corrections
  const [correctedUrl, setCorrectedUrl] = useState(null);
  const [correctedUrls, setCorrectedUrls] = useState([]); // For batch corrections

  /**
   * Correct an invalid URL using AI
   * @param {string} invalidUrl - The URL to correct
   * @param {string} context - Context for the URL (e.g., "GitHub profile", "Portfolio website")
   * @returns {Promise<string|null>} - The corrected URL or null if failed
   */
  const correctInvalidUrl = async (invalidUrl, context = '') => {
    if (!invalidUrl) return null;

    setIsCorrecting(true);
    setCorrectionError(null);
    setCorrectedUrl(null);

    try {
      const corrected = await correctUrl(invalidUrl, context);
      setCorrectedUrl(corrected);
      return corrected;
    } catch (error) {
      setCorrectionError(error.message);
      return null;
    } finally {
      setIsCorrecting(false);
    }
  };

  /**
   * Correct multiple invalid URLs using AI
   * @param {Array} urlItems - Array of objects with {url, context, field, index}
   * @returns {Promise<Array>} - Array of results {url, correctedUrl, error, field, index}
   */
  const correctAllInvalidUrls = async (urlItems) => {
    if (!urlItems || !Array.isArray(urlItems) || urlItems.length === 0) return [];

    setIsCorrectingAll(true);
    setCorrectionErrors([]);
    setCorrectedUrls([]);

    const results = [];

    try {
      // Process URLs sequentially to avoid overwhelming the API
      for (const item of urlItems) {
        try {
          const corrected = await correctUrl(item.url, item.context);
          results.push({
            ...item,
            correctedUrl: corrected,
            error: null
          });
        } catch (error) {
          results.push({
            ...item,
            correctedUrl: null,
            error: error.message
          });
        }
      }

      setCorrectedUrls(results.filter(r => r.correctedUrl));
      setCorrectionErrors(results.filter(r => r.error));
      return results;
    } catch (error) {
      setCorrectionError('Failed to correct URLs: ' + error.message);
      return [];
    } finally {
      setIsCorrectingAll(false);
    }
  };

  /**
   * Reset the correction state
   */
  const resetCorrection = () => {
    setIsCorrecting(false);
    setIsCorrectingAll(false);
    setCorrectionError(null);
    setCorrectionErrors([]);
    setCorrectedUrl(null);
    setCorrectedUrls([]);
  };

  return {
    isCorrecting,
    isCorrectingAll,
    correctionError,
    correctionErrors,
    correctedUrl,
    correctedUrls,
    correctInvalidUrl,
    correctAllInvalidUrls,
    resetCorrection
  };
};

export default useAiUrlCorrection;