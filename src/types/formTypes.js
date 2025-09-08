// Data model definitions for CV Form

// Personal Information model
export const PersonalInfoModel = {
  fullName: '',
  location: '',
  phone: '',
  email: '',
  portfolio: '',
  linkedin: '',
  github: ''
};

// Dynamic section item models
export const SkillItemModel = {
  category: '',
  skillList: ''
};

export const ExperienceItemModel = {
  titleCompany: '',
  locationDates: '',
  description: ''
};

export const ProjectItemModel = {
  projectName: '',
  projectLink: '',
  description: ''
};

export const EducationItemModel = {
  degree: '',
  institution: '',
  modules: ''
};

export const CertificationItemModel = {
  certName: '',
  certLink: ''
};

// Complete form data model
export const FormDataModel = {
  personalInfo: PersonalInfoModel,
  summary: '',
  skills: [], // Array of SkillItemModel
  experience: [], // Array of ExperienceItemModel
  projects: [], // Array of ProjectItemModel
  education: [], // Array of EducationItemModel
  certifications: [], // Array of CertificationItemModel
  extracurricular: '',
  languages: '',
  interests: ''
};

// AI Schema for Gemini API
export const cvSchema = {
  type: "OBJECT",
  properties: {
    personalInfo: {
      type: "OBJECT",
      properties: {
        fullName: { type: "STRING" },
        location: { type: "STRING" },
        phone: { type: "STRING" },
        email: { type: "STRING" },
        portfolio: { type: "STRING" },
        linkedin: { type: "STRING" },
        github: { type: "STRING" },
      },
    },
    summary: { type: "STRING" },
    skills: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          category: { type: "STRING" },
          skillList: { type: "STRING" }
        },
      },
    },
    experience: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          titleCompany: { type: "STRING" },
          locationDates: { type: "STRING" },
          description: { type: "STRING" }
        },
      },
    },
    projects: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          projectName: { type: "STRING" },
          projectLink: { type: "STRING" },
          description: { type: "STRING" }
        },
      },
    },
    education: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          degree: { type: "STRING" },
          institution: { type: "STRING" },
          modules: { type: "STRING" }
        },
      },
    },
    certifications: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          certName: { type: "STRING" },
          certLink: { type: "STRING" }
        },
      },
    },
    extracurricular: { type: "STRING" },
    languages: { type: "STRING" },
    interests: { type: "STRING" },
  },
};