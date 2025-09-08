// Optimized AI service with caching and deduplication

import { parseCV, parseJobAdaptedCV, generateJobBasedCV, analyzeJobDescription } from './aiService';
import {
  createCachedApiCall,
  cvParsingCache,
  jobAdaptationCache,
  analysisCache,
  requestDeduplicator,
  performanceMonitor
} from '../utils/performanceOptimizations';

/**
 * Create cache keys for different operations
 */
const createCVCacheKey = (cvText) => {
  return `cv_${cvText.length}_${cvText.substring(0, 100)}`;
};

const createJobAdaptationCacheKey = (cvText, jobDescription) => {
  return `job_adapt_${cvText.length}_${jobDescription.length}_${cvText.substring(0, 50)}_${jobDescription.substring(0, 50)}`;
};

const createJobGenerationCacheKey = (jobDescription, personalInfo) => {
  return `job_gen_${jobDescription.length}_${JSON.stringify(personalInfo)}_${jobDescription.substring(0, 100)}`;
};

const createAnalysisCacheKey = (jobDescription) => {
  return `analysis_${jobDescription.length}_${jobDescription.substring(0, 100)}`;
};

/**
 * Optimized CV parsing with caching and performance monitoring
 */
export const optimizedParseCV = createCachedApiCall(
  async (cvText) => {
    return await performanceMonitor.measureAsync('cv-parsing', async () => {
      return await parseCV(cvText);
    });
  },
  cvParsingCache,
  createCVCacheKey
);

/**
 * Optimized job-adapted CV parsing with caching and deduplication
 */
export const optimizedParseJobAdaptedCV = createCachedApiCall(
  async (cvText, jobDescription) => {
    return await performanceMonitor.measureAsync('job-adaptation', async () => {
      return await parseJobAdaptedCV(cvText, jobDescription);
    });
  },
  jobAdaptationCache,
  createJobAdaptationCacheKey
);

/**
 * Optimized job-based CV generation with caching
 */
export const optimizedGenerateJobBasedCV = createCachedApiCall(
  async (jobDescription, personalInfo) => {
    return await performanceMonitor.measureAsync('job-generation', async () => {
      return await generateJobBasedCV(jobDescription, personalInfo);
    });
  },
  jobAdaptationCache,
  createJobGenerationCacheKey
);

/**
 * Optimized job description analysis with caching
 */
export const optimizedAnalyzeJobDescription = createCachedApiCall(
  async (jobDescription) => {
    return await performanceMonitor.measureAsync('job-analysis', async () => {
      return await analyzeJobDescription(jobDescription);
    });
  },
  analysisCache,
  createAnalysisCacheKey
);

/**
 * Batch processing utility for multiple operations
 */
export const batchProcessCVs = async (operations) => {
  const results = await Promise.allSettled(
    operations.map(async (op) => {
      switch (op.type) {
        case 'parse':
          return await optimizedParseCV(op.cvText);
        case 'adapt':
          return await optimizedParseJobAdaptedCV(op.cvText, op.jobDescription);
        case 'generate':
          return await optimizedGenerateJobBasedCV(op.jobDescription, op.personalInfo);
        case 'analyze':
          return await optimizedAnalyzeJobDescription(op.jobDescription);
        default:
          throw new Error(`Unknown operation type: ${op.type}`);
      }
    })
  );

  return results.map((result, index) => ({
    operation: operations[index],
    success: result.status === 'fulfilled',
    data: result.status === 'fulfilled' ? result.value : null,
    error: result.status === 'rejected' ? result.reason : null
  }));
};

/**
 * Preload commonly used operations
 */
export const preloadOperations = {
  preloadJobAnalysis: async (jobDescription) => {
    // Preload analysis in the background
    setTimeout(() => {
      optimizedAnalyzeJobDescription(jobDescription).catch(() => {
        // Ignore errors in preload
      });
    }, 100);
  },

  preloadCVParsing: async (cvText) => {
    // Preload CV parsing in the background
    setTimeout(() => {
      optimizedParseCV(cvText).catch(() => {
        // Ignore errors in preload
      });
    }, 100);
  }
};

/**
 * Cache management utilities
 */
export const cacheManager = {
  clearAllCaches: () => {
    cvParsingCache.clear();
    jobAdaptationCache.clear();
    analysisCache.clear();
    requestDeduplicator.clear();
  },

  getCacheStats: () => {
    return {
      cvParsing: {
        size: cvParsingCache.size(),
        maxSize: cvParsingCache.maxSize
      },
      jobAdaptation: {
        size: jobAdaptationCache.size(),
        maxSize: jobAdaptationCache.maxSize
      },
      analysis: {
        size: analysisCache.size(),
        maxSize: analysisCache.maxSize
      }
    };
  },

  warmupCache: async (commonOperations) => {
    // Warm up cache with common operations
    const warmupPromises = commonOperations.map(async (op) => {
      try {
        switch (op.type) {
          case 'analysis':
            await optimizedAnalyzeJobDescription(op.jobDescription);
            break;
          case 'parse':
            await optimizedParseCV(op.cvText);
            break;
          default:
            break;
        }
      } catch (error) {
        // Ignore warmup errors
        console.warn('Cache warmup failed for operation:', op.type, error);
      }
    });

    await Promise.allSettled(warmupPromises);
  }
};

export default {
  optimizedParseCV,
  optimizedParseJobAdaptedCV,
  optimizedGenerateJobBasedCV,
  optimizedAnalyzeJobDescription,
  batchProcessCVs,
  preloadOperations,
  cacheManager
};