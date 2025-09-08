// Form helper utilities
import {
  PersonalInfoModel,
  SkillItemModel,
  ExperienceItemModel,
  ProjectItemModel,
  EducationItemModel,
  CertificationItemModel
} from '../types/formTypes';

// Initial form data structure with default items
export const getInitialFormData = () => ({
  personalInfo: { ...PersonalInfoModel },
  summary: '',
  skills: [{ ...SkillItemModel }],
  experience: [{ ...ExperienceItemModel }],
  projects: [{ ...ProjectItemModel }],
  education: [{ ...EducationItemModel }],
  certifications: [{ ...CertificationItemModel }],
  extracurricular: '',
  languages: '',
  interests: ''
});

// Create default items for dynamic sections
export const createDefaultSkill = () => ({ ...SkillItemModel });
export const createDefaultExperience = () => ({ ...ExperienceItemModel });
export const createDefaultProject = () => ({ ...ProjectItemModel });
export const createDefaultEducation = () => ({ ...EducationItemModel });
export const createDefaultCertification = () => ({ ...CertificationItemModel });

// Array manipulation helpers
export const addItemToArray = (array, newItem) => [...array, newItem];

export const removeItemFromArray = (array, index) => 
  array.filter((_, i) => i !== index);

export const updateItemInArray = (array, index, updatedItem) =>
  array.map((item, i) => i === index ? updatedItem : item);

// Form field update helpers
export const updatePersonalInfo = (personalInfo, field, value) => ({
  ...personalInfo,
  [field]: value
});

export const updateFormField = (formData, field, value) => ({
  ...formData,
  [field]: value
});

// Validation helpers
export const isValidUrl = (url) => {
  if (!url) return true; // Empty URLs are valid (optional fields)
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const isValidEmail = (email) => {
  if (!email) return true; // Empty email is valid (optional field)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Data transformation helpers for AI integration
export const transformAIDataToFormData = (aiData) => {
  const formData = getInitialFormData();
  
  if (aiData.personalInfo) {
    formData.personalInfo = { ...formData.personalInfo, ...aiData.personalInfo };
  }
  
  if (aiData.summary) {
    formData.summary = aiData.summary;
  }
  
  if (aiData.skills && Array.isArray(aiData.skills)) {
    formData.skills = aiData.skills.length > 0 ? aiData.skills : [createDefaultSkill()];
  }
  
  if (aiData.experience && Array.isArray(aiData.experience)) {
    formData.experience = aiData.experience.length > 0 ? aiData.experience : [createDefaultExperience()];
  }
  
  if (aiData.projects && Array.isArray(aiData.projects)) {
    formData.projects = aiData.projects.length > 0 ? aiData.projects : [createDefaultProject()];
  }
  
  if (aiData.education && Array.isArray(aiData.education)) {
    formData.education = aiData.education.length > 0 ? aiData.education : [createDefaultEducation()];
  }
  
  if (aiData.certifications && Array.isArray(aiData.certifications)) {
    formData.certifications = aiData.certifications.length > 0 ? aiData.certifications : [createDefaultCertification()];
  }
  
  if (aiData.extracurricular) {
    formData.extracurricular = aiData.extracurricular;
  }
  
  if (aiData.languages) {
    formData.languages = aiData.languages;
  }
  
  if (aiData.interests) {
    formData.interests = aiData.interests;
  }
  
  return formData;
};