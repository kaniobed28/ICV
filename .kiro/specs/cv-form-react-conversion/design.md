# Design Document

## Overview

The CV Form React Conversion will transform the existing HTML-based CV form into a modern React application. The design follows component-based architecture principles, separating concerns into logical, reusable components while maintaining the original functionality and user experience.

## Architecture

### Component Hierarchy

```
App
├── CVForm
    ├── Header
    ├── AIAutoFill
    ├── PersonalInfoSection
    ├── SummarySection
    ├── SkillsSection
    │   └── SkillItem (dynamic)
    ├── ExperienceSection
    │   └── ExperienceItem (dynamic)
    ├── ProjectsSection
    │   └── ProjectItem (dynamic)
    ├── EducationSection
    │   └── EducationItem (dynamic)
    ├── CertificationsSection
    │   └── CertificationItem (dynamic)
    ├── ExtracurricularSection
    └── LanguagesInterestsSection
```

### State Management Strategy

- **Form State**: Use React's `useState` hook to manage form data in the main `CVForm` component
- **AI State**: Separate state for AI functionality (loading, status, input text)
- **Dynamic Sections**: Each dynamic section maintains its own array of items in the main form state
- **Props Drilling**: Pass form data and update functions down to child components

## Components and Interfaces

### 1. CVForm (Main Container)

**Purpose**: Main form container that manages all form state and coordinates between sections.

**State Structure**:
```javascript
const [formData, setFormData] = useState({
  personalInfo: {
    fullName: '', location: '', phone: '', email: '',
    portfolio: '', linkedin: '', github: ''
  },
  summary: '',
  skills: [],
  experience: [],
  projects: [],
  education: [],
  certifications: [],
  extracurricular: '',
  languages: '',
  interests: ''
});
```

**Props Interface**: None (root component)

### 2. AIAutoFill Component

**Purpose**: Handles AI-powered form filling functionality.

**Props Interface**:
```javascript
{
  onFormFill: (data) => void // Callback to populate main form
}
```

**Internal State**:
```javascript
{
  aiInput: string,
  isLoading: boolean,
  status: string
}
```

### 3. Form Section Components

**Common Props Interface**:
```javascript
{
  data: object | array,
  onChange: (newData) => void
}
```

**PersonalInfoSection**: Static form fields for personal information
**SummarySection**: Single textarea for professional summary
**ExtracurricularSection**: Single textarea for activities
**LanguagesInterestsSection**: Two textareas side by side

### 4. Dynamic Section Components

**SkillsSection, ExperienceSection, ProjectsSection, EducationSection, CertificationsSection**

**Props Interface**:
```javascript
{
  items: array,
  onItemsChange: (newItems) => void
}
```

**Methods**:
- `addItem()`: Adds new item to the array
- `removeItem(index)`: Removes item at specified index
- `updateItem(index, newData)`: Updates specific item

### 5. Dynamic Item Components

**SkillItem, ExperienceItem, ProjectItem, EducationItem, CertificationItem**

**Props Interface**:
```javascript
{
  data: object,
  index: number,
  onChange: (index, newData) => void,
  onRemove: (index) => void
}
```

## Data Models

### FormData Model
```javascript
{
  personalInfo: PersonalInfo,
  summary: string,
  skills: SkillItem[],
  experience: ExperienceItem[],
  projects: ProjectItem[],
  education: EducationItem[],
  certifications: CertificationItem[],
  extracurricular: string,
  languages: string,
  interests: string
}
```

### Individual Item Models
```javascript
// SkillItem
{
  category: string,
  skillList: string
}

// ExperienceItem
{
  titleCompany: string,
  locationDates: string,
  description: string
}

// ProjectItem
{
  projectName: string,
  projectLink: string,
  description: string
}

// EducationItem
{
  degree: string,
  institution: string,
  modules: string
}

// CertificationItem
{
  certName: string,
  certLink: string
}
```

## Error Handling

### AI Service Error Handling
- Network errors: Display "Connection failed" message
- API errors: Display specific error from response
- Parsing errors: Display "Could not parse CV" message
- Empty response: Display "No data received" message

### Form Validation
- Required field validation (optional for MVP)
- URL format validation for links
- Email format validation

### Loading States
- AI processing: Show spinner and disable button
- Form submission: Show loading indicator (future enhancement)

## Testing Strategy

### Unit Tests
- Test each component in isolation
- Mock AI service calls
- Test form state updates
- Test dynamic item management

### Integration Tests
- Test AI auto-fill flow end-to-end
- Test form data flow between components
- Test error handling scenarios

### Component Tests
- Test user interactions (add/remove items)
- Test form field updates
- Test AI button functionality

## Styling Approach

### CSS Strategy
- Create separate CSS modules for each component
- Maintain existing Tailwind-like utility classes
- Use CSS custom properties for consistent theming
- Responsive design with mobile-first approach

### File Structure
```
src/
├── components/
│   ├── CVForm/
│   │   ├── CVForm.js
│   │   ├── CVForm.module.css
│   ├── AIAutoFill/
│   │   ├── AIAutoFill.js
│   │   ├── AIAutoFill.module.css
│   ├── sections/
│   │   ├── PersonalInfoSection/
│   │   ├── SkillsSection/
│   │   └── ...
│   └── items/
│       ├── SkillItem/
│       ├── ExperienceItem/
│       └── ...
├── services/
│   └── aiService.js
├── styles/
│   ├── globals.css
│   └── variables.css
└── utils/
    └── formHelpers.js
```

## API Integration

### Gemini AI Service
- Create dedicated service module for API calls
- Handle API key management through environment variables
- Implement retry logic for failed requests
- Parse and validate API responses

### Service Interface
```javascript
// aiService.js
export const parseCV = async (cvText) => {
  // Returns parsed form data or throws error
}
```

## Performance Considerations

- Lazy load AI service only when needed
- Debounce form input updates
- Memoize expensive calculations
- Use React.memo for static components
- Optimize re-renders with useCallback and useMemo

## Security Considerations

- Store API keys in environment variables
- Validate all user inputs
- Sanitize data before API calls
- Implement rate limiting for AI requests (client-side)
- Use HTTPS for all API communications