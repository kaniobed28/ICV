// useAiUrlCorrection.test.js - Tests for the AI URL correction hook
import { renderHook, act } from '@testing-library/react';
import useAiUrlCorrection from './useAiUrlCorrection';

// Mock the AI service
jest.mock('../services/aiService', () => ({
  correctUrl: jest.fn()
}));

import { correctUrl } from '../services/aiService';

describe('useAiUrlCorrection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should initialize with correct default state', () => {
    const { result } = renderHook(() => useAiUrlCorrection());
    
    expect(result.current.isCorrecting).toBe(false);
    expect(result.current.isCorrectingAll).toBe(false);
    expect(result.current.correctionError).toBeNull();
    expect(result.current.correctionErrors).toEqual([]);
    expect(result.current.correctedUrl).toBeNull();
    expect(result.current.correctedUrls).toEqual([]);
  });

  test('should handle successful URL correction', async () => {
    const mockCorrectedUrl = 'https://github.com/username';
    correctUrl.mockResolvedValue(mockCorrectedUrl);
    
    const { result } = renderHook(() => useAiUrlCorrection());
    
    await act(async () => {
      const corrected = await result.current.correctInvalidUrl('github.com/username', 'GitHub profile');
      expect(corrected).toBe(mockCorrectedUrl);
    });
    
    expect(result.current.isCorrecting).toBe(false);
    expect(result.current.correctionError).toBeNull();
    expect(result.current.correctedUrl).toBe(mockCorrectedUrl);
  });

  test('should handle URL correction error', async () => {
    const errorMessage = 'Failed to correct URL';
    correctUrl.mockRejectedValue(new Error(errorMessage));
    
    const { result } = renderHook(() => useAiUrlCorrection());
    
    await act(async () => {
      const corrected = await result.current.correctInvalidUrl('invalid-url', 'Portfolio website');
      expect(corrected).toBeNull();
    });
    
    expect(result.current.isCorrecting).toBe(false);
    expect(result.current.correctionError).toBe(errorMessage);
    expect(result.current.correctedUrl).toBeNull();
  });

  test('should reset state when resetCorrection is called', async () => {
    const mockCorrectedUrl = 'https://github.com/username';
    correctUrl.mockResolvedValue(mockCorrectedUrl);
    
    const { result } = renderHook(() => useAiUrlCorrection());
    
    await act(async () => {
      await result.current.correctInvalidUrl('github.com/username', 'GitHub profile');
    });
    
    expect(result.current.correctedUrl).toBe(mockCorrectedUrl);
    
    act(() => {
      result.current.resetCorrection();
    });
    
    expect(result.current.isCorrecting).toBe(false);
    expect(result.current.isCorrectingAll).toBe(false);
    expect(result.current.correctionError).toBeNull();
    expect(result.current.correctionErrors).toEqual([]);
    expect(result.current.correctedUrl).toBeNull();
    expect(result.current.correctedUrls).toEqual([]);
  });

  test('should handle successful batch URL correction', async () => {
    // Mock sequential responses
    correctUrl
      .mockResolvedValueOnce('https://github.com/username')
      .mockResolvedValueOnce('https://linkedin.com/in/username');
    
    const { result } = renderHook(() => useAiUrlCorrection());
    
    const urlItems = [
      { url: 'github.com/username', context: 'GitHub profile', field: 'github', section: 'personalInfo' },
      { url: 'linkedin.com/in/username', context: 'LinkedIn profile', field: 'linkedin', section: 'personalInfo' }
    ];
    
    await act(async () => {
      const results = await result.current.correctAllInvalidUrls(urlItems);
      expect(results).toEqual([
        { 
          url: 'github.com/username', 
          context: 'GitHub profile', 
          field: 'github', 
          section: 'personalInfo',
          correctedUrl: 'https://github.com/username',
          error: null
        },
        { 
          url: 'linkedin.com/in/username', 
          context: 'LinkedIn profile', 
          field: 'linkedin', 
          section: 'personalInfo',
          correctedUrl: 'https://linkedin.com/in/username',
          error: null
        }
      ]);
    });
    
    expect(result.current.isCorrectingAll).toBe(false);
    expect(result.current.correctionErrors).toEqual([]);
    expect(result.current.correctedUrls).toEqual([
      { 
        url: 'github.com/username', 
        context: 'GitHub profile', 
        field: 'github', 
        section: 'personalInfo',
        correctedUrl: 'https://github.com/username',
        error: null
      },
      { 
        url: 'linkedin.com/in/username', 
        context: 'LinkedIn profile', 
        field: 'linkedin', 
        section: 'personalInfo',
        correctedUrl: 'https://linkedin.com/in/username',
        error: null
      }
    ]);
  });

  test('should handle batch URL correction with errors', async () => {
    // Mock responses with one error
    correctUrl
      .mockResolvedValueOnce('https://github.com/username')
      .mockRejectedValueOnce(new Error('Failed to correct URL'));
    
    const { result } = renderHook(() => useAiUrlCorrection());
    
    const urlItems = [
      { url: 'github.com/username', context: 'GitHub profile', field: 'github', section: 'personalInfo' },
      { url: 'invalid-url', context: 'Portfolio website', field: 'portfolio', section: 'personalInfo' }
    ];
    
    await act(async () => {
      const results = await result.current.correctAllInvalidUrls(urlItems);
      expect(results.length).toBe(2);
      expect(results[0].correctedUrl).toBe('https://github.com/username');
      expect(results[0].error).toBeNull();
      expect(results[1].correctedUrl).toBeNull();
      expect(results[1].error).toBe('Failed to correct URL');
    });
    
    expect(result.current.isCorrectingAll).toBe(false);
    expect(result.current.correctionErrors).toEqual([
      { 
        url: 'invalid-url', 
        context: 'Portfolio website', 
        field: 'portfolio', 
        section: 'personalInfo',
        correctedUrl: null,
        error: 'Failed to correct URL'
      }
    ]);
    expect(result.current.correctedUrls).toEqual([
      { 
        url: 'github.com/username', 
        context: 'GitHub profile', 
        field: 'github', 
        section: 'personalInfo',
        correctedUrl: 'https://github.com/username',
        error: null
      }
    ]);
  });
});