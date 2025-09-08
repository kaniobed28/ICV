import React, { useState } from 'react';
import styles from './CVForm.module.css';
import AIAutoFill from '../AIAutoFill/AIAutoFill';
import JobDescriptionManager from '../JobDescriptionManager/JobDescriptionManager';
import Header from '../Header/Header';
import PersonalInfoSection from '../sections/PersonalInfoSection/PersonalInfoSection';
import SummarySection from '../sections/SummarySection/SummarySection';
import SkillsSection from '../sections/SkillsSection/SkillsSection';
import ExperienceSection from '../sections/ExperienceSection/ExperienceSection';
import ProjectsSection from '../sections/ProjectsSection/ProjectsSection';
import EducationSection from '../sections/EducationSection/EducationSection';
import CertificationsSection from '../sections/CertificationsSection/CertificationsSection';
import ExtracurricularSection from '../sections/ExtracurricularSection/ExtracurricularSection';
import LanguagesInterestsSection from '../sections/LanguagesInterestsSection/LanguagesInterestsSection';
import {
  getInitialFormData,
  updatePersonalInfo,
  updateFormField,
  addItemToArray,
  removeItemFromArray,
  updateItemInArray,
  createDefaultSkill,
  createDefaultExperience,
  createDefaultProject,
  createDefaultEducation,
  createDefaultCertification,
  transformAIDataToFormData
} from '../../utils/formHelpers';

const CVForm = () => {
  const [formData, setFormData] = useState(getInitialFormData());

  // Job description state
  const [jobDescriptionState, setJobDescriptionState] = useState({
    current: '',
    saved: [],
    isActive: false,
    lastUsed: null
  });

  // AI processing state
  const [aiState, setAiState] = useState({
    isLoading: false,
    status: '',
    error: '',
    adaptationFeedback: null
  });

  // Personal info handlers
  const handlePersonalInfoChange = (field, value) => {
    setFormData(prevData => ({
      ...prevData,
      personalInfo: updatePersonalInfo(prevData.personalInfo, field, value)
    }));
  };

  // Simple field handlers
  const handleFieldChange = (field, value) => {
    setFormData(prevData => updateFormField(prevData, field, value));
  };

  // Dynamic section handlers
  const handleSkillsChange = (newSkills) => {
    setFormData(prevData => updateFormField(prevData, 'skills', newSkills));
  };

  const handleExperienceChange = (newExperience) => {
    setFormData(prevData => updateFormField(prevData, 'experience', newExperience));
  };

  const handleProjectsChange = (newProjects) => {
    setFormData(prevData => updateFormField(prevData, 'projects', newProjects));
  };

  const handleEducationChange = (newEducation) => {
    setFormData(prevData => updateFormField(prevData, 'education', newEducation));
  };

  const handleCertificationsChange = (newCertifications) => {
    setFormData(prevData => updateFormField(prevData, 'certifications', newCertifications));
  };

  // Add item handlers
  const addSkill = () => {
    const newSkills = addItemToArray(formData.skills, createDefaultSkill());
    handleSkillsChange(newSkills);
  };

  const addExperience = () => {
    const newExperience = addItemToArray(formData.experience, createDefaultExperience());
    handleExperienceChange(newExperience);
  };

  const addProject = () => {
    const newProjects = addItemToArray(formData.projects, createDefaultProject());
    handleProjectsChange(newProjects);
  };

  const addEducation = () => {
    const newEducation = addItemToArray(formData.education, createDefaultEducation());
    handleEducationChange(newEducation);
  };

  const addCertification = () => {
    const newCertifications = addItemToArray(formData.certifications, createDefaultCertification());
    handleCertificationsChange(newCertifications);
  };

  // Remove item handlers
  const removeSkill = (index) => {
    const newSkills = removeItemFromArray(formData.skills, index);
    handleSkillsChange(newSkills);
  };

  const removeExperience = (index) => {
    const newExperience = removeItemFromArray(formData.experience, index);
    handleExperienceChange(newExperience);
  };

  const removeProject = (index) => {
    const newProjects = removeItemFromArray(formData.projects, index);
    handleProjectsChange(newProjects);
  };

  const removeEducation = (index) => {
    const newEducation = removeItemFromArray(formData.education, index);
    handleEducationChange(newEducation);
  };

  const removeCertification = (index) => {
    const newCertifications = removeItemFromArray(formData.certifications, index);
    handleCertificationsChange(newCertifications);
  };

  // Update item handlers
  const updateSkill = (index, updatedSkill) => {
    const newSkills = updateItemInArray(formData.skills, index, updatedSkill);
    handleSkillsChange(newSkills);
  };

  const updateExperience = (index, updatedExperience) => {
    const newExperience = updateItemInArray(formData.experience, index, updatedExperience);
    handleExperienceChange(newExperience);
  };

  const updateProject = (index, updatedProject) => {
    const newProjects = updateItemInArray(formData.projects, index, updatedProject);
    handleProjectsChange(newProjects);
  };

  const updateEducation = (index, updatedEducation) => {
    const newEducation = updateItemInArray(formData.education, index, updatedEducation);
    handleEducationChange(newEducation);
  };

  const updateCertification = (index, updatedCertification) => {
    const newCertifications = updateItemInArray(formData.certifications, index, updatedCertification);
    handleCertificationsChange(newCertifications);
  };

  // Job description handlers
  const handleJobDescriptionChange = (newDescription) => {
    setJobDescriptionState(prev => ({
      ...prev,
      current: newDescription,
      isActive: Boolean(newDescription && newDescription.trim())
    }));
  };

  const handleSaveJobDescription = (jobDescriptionData) => {
    setJobDescriptionState(prev => ({
      ...prev,
      saved: [...prev.saved, jobDescriptionData]
    }));
  };

  const handleLoadJobDescription = (description) => {
    setJobDescriptionState(prev => ({
      ...prev,
      current: description,
      isActive: Boolean(description && description.trim()),
      lastUsed: new Date().toISOString()
    }));
  };

  const handleDeleteJobDescription = (id) => {
    setJobDescriptionState(prev => ({
      ...prev,
      saved: prev.saved.filter(desc => desc.id !== id)
    }));
  };

  // AI auto-fill handler
  const handleAIFormFill = (aiData) => {
    const transformedData = transformAIDataToFormData(aiData);
    setFormData(transformedData);
  };

  // Adaptation feedback handler
  const handleAdaptationFeedback = (feedback) => {
    setAiState(prev => ({
      ...prev,
      adaptationFeedback: feedback
    }));
  };

  return (
    <div className={styles.container}>
      <div className={styles.formWrapper}>
        <Header />

        <JobDescriptionManager
          jobDescription={jobDescriptionState}
          onJobDescriptionChange={handleJobDescriptionChange}
          onSaveJobDescription={handleSaveJobDescription}
          onLoadJobDescription={handleLoadJobDescription}
          onDeleteJobDescription={handleDeleteJobDescription}
          adaptationFeedback={aiState.adaptationFeedback}
          isProcessing={aiState.isLoading}
        />

        <AIAutoFill
          onFormFill={handleAIFormFill}
          jobDescription={jobDescriptionState.current}
          isJobAdaptationActive={jobDescriptionState.isActive}
          onAdaptationFeedback={handleAdaptationFeedback}
        />

        <form className={styles.form}>
          <PersonalInfoSection
            personalInfo={formData.personalInfo}
            onPersonalInfoChange={handlePersonalInfoChange}
          />

          <SummarySection
            summary={formData.summary}
            onSummaryChange={(value) => handleFieldChange('summary', value)}
          />

          <SkillsSection
            skills={formData.skills}
            onSkillsChange={handleSkillsChange}
            onAddSkill={addSkill}
          />

          <ExperienceSection
            experience={formData.experience}
            onExperienceChange={handleExperienceChange}
            onAddExperience={addExperience}
          />

          <ProjectsSection
            projects={formData.projects}
            onProjectsChange={handleProjectsChange}
            onAddProject={addProject}
          />

          <EducationSection
            education={formData.education}
            onEducationChange={handleEducationChange}
            onAddEducation={addEducation}
          />

          <CertificationsSection
            certifications={formData.certifications}
            onCertificationsChange={handleCertificationsChange}
            onAddCertification={addCertification}
          />

          <ExtracurricularSection
            extracurricular={formData.extracurricular}
            onExtracurricularChange={(value) => handleFieldChange('extracurricular', value)}
          />

          <LanguagesInterestsSection
            languages={formData.languages}
            interests={formData.interests}
            onLanguagesChange={(value) => handleFieldChange('languages', value)}
            onInterestsChange={(value) => handleFieldChange('interests', value)}
          />
        </form>
      </div>
    </div>
  );
};

export default CVForm;