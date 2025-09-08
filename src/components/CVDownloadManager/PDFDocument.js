// PDFDocument.js - Main PDF document component for CV generation
import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import { getColorFromScheme, truncateContentForPageLimit, calculateContentHeight, fitContentToPages, formatDate, formatDateRange } from './pdfUtils';

// Register fonts if needed (example)
// Font.register({
//   family: 'Open Sans',
//   src: 'https://fonts.gstatic.com/s/opensans/v17/mem8YaGs126MiZpBA-UFVZ0e.woff'
// });

// Create styles with advanced template-specific layouts and professional styling
const createStyles = (settings) => {
  const colors = getColorFromScheme(settings.colorScheme);
  const template = settings.template;
  
  // Template-specific configurations
  const templateConfig = {
    classic: { twoColumn: false, headerStyle: 'traditional', accentColor: false },
    modern: { twoColumn: true, headerStyle: 'accent', accentColor: true },
    minimal: { twoColumn: false, headerStyle: 'clean', accentColor: false },
    executive: { twoColumn: false, headerStyle: 'formal', accentColor: true },
    creative: { twoColumn: true, headerStyle: 'bold', accentColor: true },
    technical: { twoColumn: false, headerStyle: 'structured', accentColor: true },
    academic: { twoColumn: false, headerStyle: 'scholarly', accentColor: false },
    compact: { twoColumn: false, headerStyle: 'dense', accentColor: false }
  };
  
  const config = templateConfig[template] || templateConfig.classic;
  
  // Adjust spacing based on page limit and template
  const baseSpacing = template === 'compact' ? 8 : 
                     template === 'minimal' ? 18 : 
                     settings.spacing.sectionGap;
  
  const sectionGap = settings.pageLimit === 1 ? 
    Math.max(6, baseSpacing * 0.7) : baseSpacing;
  
  const lineHeight = settings.pageLimit === 1 ? 1.2 : 
                     template === 'minimal' ? 1.5 : 
                     settings.spacing.lineHeight;
  
  return StyleSheet.create({
    page: {
      flexDirection: config.twoColumn ? 'row' : 'column',
      backgroundColor: '#ffffff',
      paddingTop: settings.margins.top,
      paddingBottom: settings.margins.bottom,
      paddingLeft: settings.margins.left,
      paddingRight: settings.margins.right,
      fontFamily: 'Helvetica',
    },
    
    // Layout containers
    leftColumn: {
      width: template === 'creative' ? '40%' : '35%',
      paddingRight: 15,
      backgroundColor: config.accentColor ? colors.accent : 'transparent',
      paddingTop: config.accentColor ? 15 : 0,
      paddingBottom: config.accentColor ? 15 : 0,
      paddingLeft: config.accentColor ? 15 : 0,
    },
    rightColumn: {
      width: template === 'creative' ? '60%' : '65%',
      paddingLeft: 15,
    },
    singleColumn: {
      width: '100%',
    },
    
    // Section styling
    section: {
      marginBottom: sectionGap,
      breakInside: 'avoid',
    },
    
    // Header styles based on template
    nameHeader: {
      fontSize: template === 'creative' ? settings.fontSize + 6 : 
                template === 'executive' ? settings.fontSize + 4 : 
                settings.fontSize + 3,
      fontWeight: template === 'minimal' ? 'normal' : 'bold',
      color: config.accentColor ? colors.primary : colors.primary,
      marginBottom: template === 'minimal' ? 12 : 8,
      textAlign: template === 'creative' ? 'center' : 'left',
      letterSpacing: template === 'executive' ? 1 : 0,
      textTransform: template === 'executive' ? 'uppercase' : 'none',
    },
    
    // Section headings
    heading: {
      fontSize: settings.fontSize + (template === 'compact' ? 1 : 2),
      fontWeight: 'bold',
      color: config.accentColor ? colors.primary : colors.primary,
      marginBottom: template === 'minimal' ? 10 : 6,
      textTransform: ['executive', 'technical'].includes(template) ? 'uppercase' : 'none',
      letterSpacing: template === 'executive' ? 0.8 : 0,
      borderBottom: ['executive', 'academic'].includes(template) ? `1px solid ${colors.primary}` : 
                   template === 'modern' ? `2px solid ${colors.secondary}` : 'none',
      paddingBottom: ['executive', 'academic', 'modern'].includes(template) ? 3 : 0,
      backgroundColor: template === 'creative' ? colors.accent : 'transparent',
      paddingLeft: template === 'creative' ? 8 : 0,
      paddingRight: template === 'creative' ? 8 : 0,
      paddingTop: template === 'creative' ? 4 : 0,
    },
    
    subheading: {
      fontSize: settings.fontSize + 1,
      fontWeight: 'bold',
      color: colors.primary,
      marginBottom: 3,
      marginTop: 2,
    },
    
    // Text styles
    text: {
      fontSize: settings.fontSize,
      color: colors.primary,
      lineHeight: lineHeight,
      textAlign: 'left',
      marginBottom: template === 'compact' ? 1 : 3,
    },
    
    textJustified: {
      fontSize: settings.fontSize,
      color: colors.primary,
      lineHeight: lineHeight,
      textAlign: 'justify',
      marginBottom: template === 'compact' ? 2 : 4,
    },
    
    // Layout helpers
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 4,
      flexWrap: 'wrap',
    },
    
    rowItem: {
      flex: 1,
      marginRight: 8,
    },
    
    // Contact information
    contactInfo: {
      flexDirection: 'column',
      marginBottom: sectionGap,
      backgroundColor: template === 'modern' ? colors.accent : 'transparent',
      padding: template === 'modern' ? 10 : 0,
      borderRadius: template === 'modern' ? 4 : 0,
    },
    
    contactRow: {
      flexDirection: template === 'academic' ? 'column' : 'row',
      justifyContent: 'flex-start',
      marginBottom: 3,
      flexWrap: 'wrap',
    },
    
    contactItem: {
      fontSize: settings.fontSize - (template === 'compact' ? 0 : 1),
      color: colors.secondary,
      marginRight: template === 'academic' ? 0 : 15,
      marginBottom: 2,
      fontWeight: template === 'executive' ? 'bold' : 'normal',
    },
    
    // Skills styling
    skillsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginBottom: 6,
    },
    
    skillTag: {
      backgroundColor: template === 'creative' ? colors.secondary : 
                      template === 'modern' ? colors.accent : '#f5f5f5',
      color: template === 'creative' ? '#ffffff' : colors.primary,
      padding: template === 'compact' ? '1 4' : '3 8',
      marginRight: 6,
      marginBottom: 4,
      borderRadius: template === 'creative' ? 8 : 3,
      fontSize: settings.fontSize - 1,
      fontWeight: template === 'creative' ? 'bold' : 'normal',
    },
    
    // Experience and project styling
    experienceItem: {
      marginBottom: template === 'compact' ? 8 : 12,
      breakInside: 'avoid',
      borderLeft: template === 'creative' ? `3px solid ${colors.secondary}` : 'none',
      paddingLeft: template === 'creative' ? 10 : 0,
    },
    
    projectItem: {
      marginBottom: template === 'compact' ? 6 : 10,
      breakInside: 'avoid',
      backgroundColor: template === 'minimal' ? colors.accent : 'transparent',
      padding: template === 'minimal' ? 8 : 0,
      borderRadius: template === 'minimal' ? 4 : 0,
    },
    
    // Date and metadata styling
    dateText: {
      fontSize: settings.fontSize - 1,
      color: colors.secondary,
      fontStyle: template === 'academic' ? 'normal' : 'italic',
      fontWeight: template === 'executive' ? 'bold' : 'normal',
    },
    
    // Utility styles
    bold: { fontWeight: 'bold' },
    italic: { fontStyle: 'italic' },
    accent: { color: colors.secondary },
    
    // Template-specific elements
    divider: {
      height: 1,
      backgroundColor: colors.secondary,
      marginVertical: 8,
      width: '100%',
    },
    
    highlight: {
      backgroundColor: colors.accent,
      padding: 4,
      borderRadius: 2,
    }
  });
};

// Personal Info Section Component
const PersonalInfoSection = ({ data, styles, template }) => (
  <View style={styles.section}>
    <Text style={styles.nameHeader}>{data.fullName || 'Your Name'}</Text>
    <View style={styles.contactInfo}>
      <View style={styles.contactRow}>
        {data.email && <Text style={styles.contactItem}>{data.email}</Text>}
        {data.phone && <Text style={styles.contactItem}>{data.phone}</Text>}
      </View>
      <View style={styles.contactRow}>
        {data.location && <Text style={styles.contactItem}>{data.location}</Text>}
      </View>
      <View style={styles.contactRow}>
        {data.portfolio && <Text style={styles.contactItem}>Portfolio: {data.portfolio}</Text>}
      </View>
      <View style={styles.contactRow}>
        {data.linkedin && <Text style={styles.contactItem}>LinkedIn Profile</Text>}
        {data.github && <Text style={styles.contactItem}>GitHub Profile</Text>}
      </View>
    </View>
  </View>
);

// Summary Section Component
const SummarySection = ({ data, styles, template }) => {
  if (!data || data.trim().length === 0) return null;
  
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>
        {template === 'academic' ? 'Research Summary' : 
         template === 'executive' ? 'Executive Summary' : 
         'Professional Summary'}
      </Text>
      <Text style={styles.textJustified}>{data}</Text>
    </View>
  );
};

// Skills Section Component
const SkillsSection = ({ data, styles, pageLimit, template }) => {
  if (!data || data.length === 0) return null;
  
  // Apply intelligent content fitting based on page limit
  const processedData = fitContentToPages(data, pageLimit, 'skills');
  
  if (processedData.length === 0) return null;
  
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>
        {template === 'technical' ? 'Technical Skills' : 
         template === 'academic' ? 'Research Skills' : 
         'Core Competencies'}
      </Text>
      {processedData.map((skill, index) => (
        <View key={index} style={{ marginBottom: pageLimit === 1 ? 4 : 6 }}>
          {skill.category && <Text style={styles.subheading}>{skill.category}</Text>}
          {skill.skillList && (
            <View style={styles.skillsContainer}>
              {skill.skillList.split(',').map((skillItem, skillIndex) => (
                <View key={skillIndex} style={styles.skillTag}>
                  <Text style={{ fontSize: 9, color: template === 'creative' ? '#ffffff' : styles.text.color }}>
                    {skillItem.trim()}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      ))}
    </View>
  );
};

// Experience Section Component
const ExperienceSection = ({ data, styles, pageLimit, template }) => {
  if (!data || data.length === 0) return null;
  
  // Apply intelligent content fitting based on page limit
  const processedData = fitContentToPages(data, pageLimit, 'experience');
  
  if (processedData.length === 0) return null;
  
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Professional Experience</Text>
      {processedData.map((exp, index) => (
        <View key={index} style={styles.experienceItem}>
          <View style={styles.row}>
            <View style={styles.rowItem}>
              <Text style={styles.subheading}>{exp.jobTitle}</Text>
              {exp.company && (
                <Text style={[styles.text, styles.accent]}>{exp.company}</Text>
              )}
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.dateText}>
                {formatDateRange(exp.startDate, exp.endDate)}
              </Text>
              {exp.location && (
                <Text style={styles.dateText}>{exp.location}</Text>
              )}
            </View>
          </View>
          {exp.description && (
            <Text style={styles.textJustified}>{exp.description}</Text>
          )}
          {template === 'technical' && index < processedData.length - 1 && (
            <View style={styles.divider} />
          )}
        </View>
      ))}
    </View>
  );
};

// Projects Section Component
const ProjectsSection = ({ data, styles, pageLimit, template }) => {
  if (!data || data.length === 0) return null;
  
  // Apply intelligent content fitting based on page limit
  const processedData = fitContentToPages(data, pageLimit, 'projects');
  
  if (processedData.length === 0) return null;
  
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Key Projects</Text>
      {processedData.map((project, index) => (
        <View key={index} style={styles.projectItem}>
          <View style={styles.row}>
            <View style={styles.rowItem}>
              <Text style={styles.subheading}>{project.projectName}</Text>
            </View>
            {project.projectLink && (
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.dateText}>View Project</Text>
              </View>
            )}
          </View>
          {project.technologies && (
            <View style={template === 'creative' ? styles.highlight : {}}>
              <Text style={styles.text}>
                <Text style={styles.bold}>Tech Stack: </Text>
                {project.technologies}
              </Text>
            </View>
          )}
          {project.description && (
            <Text style={styles.textJustified}>{project.description}</Text>
          )}
        </View>
      ))}
    </View>
  );
};

// Education Section Component
const EducationSection = ({ data, styles, pageLimit, template }) => {
  if (!data || data.length === 0) return null;
  
  // Apply intelligent content fitting based on page limit
  const processedData = fitContentToPages(data, pageLimit, 'education');
  
  if (processedData.length === 0) return null;
  
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Education</Text>
      {processedData.map((edu, index) => (
        <View key={index} style={{ marginBottom: pageLimit === 1 ? 6 : 10 }}>
          <View style={styles.row}>
            <View style={styles.rowItem}>
              <Text style={styles.subheading}>{edu.degree}</Text>
              <Text style={[styles.text, styles.accent]}>{edu.institution}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.dateText}>
                {formatDate(edu.graduationDate)}
              </Text>
              {edu.gpa && (
                <Text style={styles.dateText}>GPA: {edu.gpa}</Text>
              )}
            </View>
          </View>
          {edu.modules && (
            <Text style={styles.text}>
              <Text style={styles.bold}>
                {template === 'academic' ? 'Dissertation/Thesis: ' : 'Key Coursework: '}
              </Text>
              {edu.modules}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
};

// Certifications Section Component
const CertificationsSection = ({ data, styles, pageLimit, template }) => {
  if (!data || data.length === 0) return null;
  
  // Apply intelligent content fitting based on page limit
  const processedData = fitContentToPages(data, pageLimit, 'certifications');
  
  if (processedData.length === 0) return null;
  
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>
        {template === 'academic' ? 'Certifications & Awards' : 'Professional Certifications'}
      </Text>
      {processedData.map((cert, index) => (
        <View key={index} style={{ marginBottom: pageLimit === 1 ? 4 : 6 }}>
          <View style={styles.row}>
            <View style={styles.rowItem}>
              <Text style={styles.subheading}>{cert.certName}</Text>
              {cert.issuer && <Text style={[styles.text, styles.accent]}>{cert.issuer}</Text>}
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              {cert.issueDate && (
                <Text style={styles.dateText}>{formatDate(cert.issueDate)}</Text>
              )}
              {cert.certLink && (
                <Text style={styles.dateText}>Credential Verified</Text>
              )}
            </View>
          </View>
        </View>
      ))}
    </View>
  );
};

// Extracurricular Section Component
const ExtracurricularSection = ({ data, styles, pageLimit, template }) => {
  // For 1-page limit, we might skip this section entirely
  if (pageLimit === 1 && (!data || data.trim().length === 0)) return null;
  
  if (!data || data.trim().length === 0) return null;
  
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>
        {template === 'academic' ? 'Additional Activities' : 
         template === 'executive' ? 'Leadership & Community' : 
         'Extracurricular Activities'}
      </Text>
      <Text style={styles.textJustified}>{data}</Text>
    </View>
  );
};

// Languages and Interests Section Component
const LanguagesInterestsSection = ({ languages, interests, styles, pageLimit, template }) => {
  // For 1-page limit, we might skip this section entirely
  if (pageLimit === 1 && !languages && !interests) return null;
  
  const hasLanguages = languages && languages.trim().length > 0;
  const hasInterests = interests && interests.trim().length > 0;
  
  if (!hasLanguages && !hasInterests) return null;
  
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Additional Information</Text>
      {hasLanguages && (
        <View style={{ marginBottom: 6 }}>
          <Text style={styles.subheading}>Languages</Text>
          <Text style={styles.text}>{languages}</Text>
        </View>
      )}
      {hasInterests && (
        <View>
          <Text style={styles.subheading}>
            {template === 'academic' ? 'Research Interests' : 'Personal Interests'}
          </Text>
          <Text style={styles.text}>{interests}</Text>
        </View>
      )}
    </View>
  );
};

// Main PDF Document Component with advanced template-specific layouts
const PDFDocument = ({ formData, settings }) => {
  const styles = createStyles(settings);
  const template = settings.template;
  const isTwoColumn = ['modern', 'creative'].includes(template);
  
  // Two-column layouts for modern and creative templates
  const renderTwoColumnLayout = () => (
    <View style={styles.page}>
      {/* Left Column - Contact info, skills, certifications */}
      <View style={styles.leftColumn}>
        <PersonalInfoSection 
          data={formData.personalInfo} 
          styles={styles} 
          template={template}
        />
        <SkillsSection 
          data={formData.skills} 
          styles={styles} 
          pageLimit={settings.pageLimit}
          template={template}
        />
        <CertificationsSection 
          data={formData.certifications} 
          styles={styles} 
          pageLimit={settings.pageLimit}
          template={template}
        />
        <LanguagesInterestsSection 
          languages={formData.languages} 
          interests={formData.interests} 
          styles={styles} 
          pageLimit={settings.pageLimit}
          template={template}
        />
      </View>
      
      {/* Right Column - Main content */}
      <View style={styles.rightColumn}>
        <SummarySection 
          data={formData.summary} 
          styles={styles}
          template={template}
        />
        <ExperienceSection 
          data={formData.experience} 
          styles={styles} 
          pageLimit={settings.pageLimit}
          template={template}
        />
        <ProjectsSection 
          data={formData.projects} 
          styles={styles} 
          pageLimit={settings.pageLimit}
          template={template}
        />
        <EducationSection 
          data={formData.education} 
          styles={styles} 
          pageLimit={settings.pageLimit}
          template={template}
        />
        <ExtracurricularSection 
          data={formData.extracurricular} 
          styles={styles} 
          pageLimit={settings.pageLimit}
          template={template}
        />
      </View>
    </View>
  );
  
  // Single column layout for other templates
  const renderSingleColumnLayout = () => (
    <View style={styles.singleColumn}>
      <PersonalInfoSection 
        data={formData.personalInfo} 
        styles={styles}
        template={template}
      />
      <SummarySection 
        data={formData.summary} 
        styles={styles}
        template={template}
      />
      <SkillsSection 
        data={formData.skills} 
        styles={styles} 
        pageLimit={settings.pageLimit}
        template={template}
      />
      <ExperienceSection 
        data={formData.experience} 
        styles={styles} 
        pageLimit={settings.pageLimit}
        template={template}
      />
      <ProjectsSection 
        data={formData.projects} 
        styles={styles} 
        pageLimit={settings.pageLimit}
        template={template}
      />
      <EducationSection 
        data={formData.education} 
        styles={styles} 
        pageLimit={settings.pageLimit}
        template={template}
      />
      <CertificationsSection 
        data={formData.certifications} 
        styles={styles} 
        pageLimit={settings.pageLimit}
        template={template}
      />
      <ExtracurricularSection 
        data={formData.extracurricular} 
        styles={styles} 
        pageLimit={settings.pageLimit}
        template={template}
      />
      <LanguagesInterestsSection 
        languages={formData.languages} 
        interests={formData.interests} 
        styles={styles} 
        pageLimit={settings.pageLimit}
        template={template}
      />
    </View>
  );
  
  return (
    <Document>
      <Page size="A4" style={styles.page} wrap>
        {isTwoColumn ? renderTwoColumnLayout() : renderSingleColumnLayout()}
      </Page>
    </Document>
  );
};

export default PDFDocument;