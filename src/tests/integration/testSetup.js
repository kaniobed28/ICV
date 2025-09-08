// Test setup and configuration for integration tests

import '@testing-library/jest-dom';
import 'jest-axe/extend-expect';

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;

// Mock sessionStorage
const sessionStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.sessionStorage = sessionStorageMock;

// Mock fetch
global.fetch = jest.fn();

// Mock performance API
global.performance = {
  now: jest.fn(() => Date.now()),
  mark: jest.fn(),
  measure: jest.fn(),
  getEntriesByName: jest.fn(() => [{ duration: 100 }]),
  clearMarks: jest.fn(),
  clearMeasures: jest.fn(),
};

// Mock console methods to reduce noise in tests
const originalError = console.error;
const originalWarn = console.warn;

beforeEach(() => {
  console.error = jest.fn();
  console.warn = jest.fn();
});

afterEach(() => {
  console.error = originalError;
  console.warn = originalWarn;
  jest.clearAllMocks();
});

// Global test utilities
export const mockApiResponse = (data, delay = 0) => {
  return new Promise(resolve => {
    setTimeout(() => resolve(data), delay);
  });
};

export const mockApiError = (error, delay = 0) => {
  return new Promise((_, reject) => {
    setTimeout(() => reject(error), delay);
  });
};

export const createMockJobDescription = (overrides = {}) => ({
  id: 'test-job-1',
  name: 'Test Job Description',
  description: 'Looking for a React developer with 3+ years experience',
  company: 'Test Company',
  position: 'React Developer',
  keywords: ['React', 'JavaScript', 'Node.js'],
  createdAt: '2023-01-01T00:00:00.000Z',
  usageCount: 0,
  ...overrides
});

export const createMockCVData = (overrides = {}) => ({
  personalInfo: {
    fullName: 'John Doe',
    email: 'john@example.com',
    phone: '123-456-7890',
    location: 'New York, NY',
    portfolio: '',
    linkedin: '',
    github: ''
  },
  summary: 'Experienced software developer',
  skills: [
    { category: 'Programming', skillList: 'JavaScript, React, Node.js' }
  ],
  experience: [
    {
      titleCompany: 'Senior Developer at TechCorp',
      locationDates: 'New York, NY | 2020-2023',
      description: 'Developed web applications using React and Node.js'
    }
  ],
  projects: [],
  education: [],
  certifications: [],
  extracurricular: '',
  languages: '',
  interests: '',
  ...overrides
});

export const createMockAdaptationFeedback = (overrides = {}) => ({
  skillsEmphasized: ['React', 'JavaScript'],
  experienceHighlighted: ['Frontend Development'],
  keywordsAdded: ['TypeScript', 'Agile'],
  sectionsReordered: ['Skills moved to top'],
  matchScore: 85,
  suggestions: ['Add more React projects', 'Highlight leadership experience'],
  ...overrides
});

// Test data generators
export const generateLargeJobDescription = (size = 1000) => {
  return 'Looking for a developer with extensive experience. '.repeat(size);
};

export const generateLargeCVText = (size = 500) => {
  return 'John Doe, experienced developer with many skills. '.repeat(size);
};

// Viewport utilities for responsive testing
export const setViewport = (width, height) => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width,
  });
  Object.defineProperty(window, 'innerHeight', {
    writable: true,
    configurable: true,
    value: height,
  });
};

export const VIEWPORT_SIZES = {
  mobile: [375, 667],
  tablet: [768, 1024],
  desktop: [1200, 800],
  large: [1920, 1080]
};

// Performance testing utilities
export const measureRenderTime = (renderFn) => {
  const start = performance.now();
  const result = renderFn();
  const end = performance.now();
  return {
    result,
    duration: end - start
  };
};

export const waitForPerformance = async (fn, maxTime = 1000) => {
  const start = performance.now();
  const result = await fn();
  const duration = performance.now() - start;
  
  if (duration > maxTime) {
    throw new Error(`Operation took ${duration}ms, expected less than ${maxTime}ms`);
  }
  
  return result;
};

// Accessibility testing utilities
export const checkFocusManagement = (container) => {
  const focusableElements = container.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  
  return {
    count: focusableElements.length,
    elements: Array.from(focusableElements),
    hasTabIndex: Array.from(focusableElements).every(el => 
      el.hasAttribute('tabindex') || ['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)
    )
  };
};

export const simulateKeyboardNavigation = (element, key) => {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true
  });
  
  element.dispatchEvent(event);
  return event;
};

// Error boundary for testing
export class TestErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Test Error Boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <div data-testid="error-boundary">Something went wrong: {this.state.error?.message}</div>;
    }

    return this.props.children;
  }
}

// Custom render function with providers
export const renderWithProviders = (ui, options = {}) => {
  const Wrapper = ({ children }) => (
    <TestErrorBoundary>
      {children}
    </TestErrorBoundary>
  );

  return render(ui, { wrapper: Wrapper, ...options });
};

export default {
  mockApiResponse,
  mockApiError,
  createMockJobDescription,
  createMockCVData,
  createMockAdaptationFeedback,
  generateLargeJobDescription,
  generateLargeCVText,
  setViewport,
  VIEWPORT_SIZES,
  measureRenderTime,
  waitForPerformance,
  checkFocusManagement,
  simulateKeyboardNavigation,
  TestErrorBoundary,
  renderWithProviders
};