// PDFDocument.js - Main PDF document component for CV generation
import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import { getColorFromScheme } from './pdfUtils';

// Register fonts if needed (example)
// Font.register({
//   family: 'Open Sans',
//   src: 'https://fonts.gstatic.com/s/opensans/v17/mem8YaGs126MiZpBA-UFVZ0e.woff'
// });

// Create styles
const createStyles = (settings) => {
  const textColor = getColorFromScheme(settings.colorScheme);
  
  return StyleSheet.create({
    page: {
      flexDirection: 'column',
      backgroundColor: '#ffffff',
      padding: settings.margins.top,
      paddingTop: settings.margins.top,
      paddingBottom: settings.margins.bottom,
      paddingLeft: settings.margins.left,
      paddingRight: settings.margins.right,
    },
    section: {
      marginVertical: settings.spacing.sectionGap,
    },
    heading: {
      fontSize: settings.fontSize + 2,
      fontWeight: 'bold',
      color: textColor,
      marginBottom: 5,
      textTransform: 'uppercase',
    },
    subheading: {
      fontSize: settings.fontSize + 1,
      fontWeight: 'bold',
      color: textColor,
      marginBottom: 3,
    },
    text: {
      fontSize: settings.fontSize,
      color: textColor,
      lineHeight: settings.spacing.lineHeight,
      textAlign: 'justify',
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 2,
    },
    bold: {
      fontWeight: 'bold',
    },
    italic: {
      fontStyle: 'italic',
    },
    list: {
      marginLeft: 10,
    },
    listItem: {
      fontSize: settings.fontSize,
      color: textColor,
      lineHeight: settings.spacing.lineHeight,
      textAlign: 'justify',
    },
    // Template-specific styles
    classic: {
      // Classic template styles
    },
    modern: {
      // Modern template styles
    },
    minimal: {
      // Minimal template styles
    },
    executive: {
      // Executive template styles
    }
  });
};

// Personal Info Section Component
const PersonalInfoSection = ({ data, styles }) => (
  <View style={styles.section}>
    <Text style={styles.heading}>{data.fullName}</Text>
    <View style={styles.row}>
      <Text style={styles.text}>{data.location}</Text>
      <Text style={styles.text}>{data.phone}</Text>
    </View>
    <View style={styles.row}>
      <Text style={styles.text}>{data.email}</Text>
      <Text style={styles.text}>{data.portfolio}</Text>
    </View>
    <View style={styles.row}>
      <Text style={styles.text}>{data.linkedin}</Text>
      <Text style={styles.text}>{data.github}</Text>
    </View>
  </View>
);

// Summary Section Component
const SummarySection = ({ data, styles }) => {
  if (!data || data.trim().length === 0) return null;
  
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Summary</Text>
      <Text style={styles.text}>{data}</Text>
    </View>
  );
};

// Skills Section Component
const SkillsSection = ({ data, styles }) => {
  if (!data || data.length === 0 || (data.length === 1 && !data[0].category && !data[0].skillList)) return null;
  
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Skills</Text>
      {data.map((skill, index) => (
        <View key={index} style={{ marginBottom: 3 }}>
          {skill.category && <Text style={styles.subheading}>{skill.category}</Text>}
          <Text style={styles.text}>{skill.skillList}</Text>
        </View>
      ))}
    </View>
  );
};

// Experience Section Component
const ExperienceSection = ({ data, styles }) => {
  if (!data || data.length === 0 || (data.length === 1 && !data[0].titleCompany && !data[0].locationDates && !data[0].description)) return null;
  
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Experience</Text>
      {data.map((exp, index) => (
        <View key={index} style={{ marginBottom: 8 }}>
          <View style={styles.row}>
            <Text style={styles.subheading}>{exp.titleCompany}</Text>
            <Text style={styles.text}>{exp.locationDates}</Text>
          </View>
          <Text style={styles.text}>{exp.description}</Text>
        </View>
      ))}
    </View>
  );
};

// Projects Section Component
const ProjectsSection = ({ data, styles }) => {
  if (!data || data.length === 0 || (data.length === 1 && !data[0].projectName && !data[0].projectLink && !data[0].description)) return null;
  
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Projects</Text>
      {data.map((project, index) => (
        <View key={index} style={{ marginBottom: 8 }}>
          <View style={styles.row}>
            <Text style={styles.subheading}>{project.projectName}</Text>
            <Text style={styles.text}>{project.projectLink}</Text>
          </View>
          <Text style={styles.text}>{project.description}</Text>
        </View>
      ))}
    </View>
  );
};

// Education Section Component
const EducationSection = ({ data, styles }) => {
  if (!data || data.length === 0 || (data.length === 1 && !data[0].degree && !data[0].institution && !data[0].modules)) return null;
  
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Education</Text>
      {data.map((edu, index) => (
        <View key={index} style={{ marginBottom: 8 }}>
          <View style={styles.row}>
            <Text style={styles.subheading}>{edu.degree}</Text>
            <Text style={styles.text}>{edu.institution}</Text>
          </View>
          <Text style={styles.text}>{edu.modules}</Text>
        </View>
      ))}
    </View>
  );
};

// Certifications Section Component
const CertificationsSection = ({ data, styles }) => {
  if (!data || data.length === 0 || (data.length === 1 && !data[0].certName && !data[0].certLink)) return null;
  
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Certifications</Text>
      {data.map((cert, index) => (
        <View key={index} style={{ marginBottom: 3 }}>
          <View style={styles.row}>
            <Text style={styles.subheading}>{cert.certName}</Text>
            <Text style={styles.text}>{cert.certLink}</Text>
          </View>
        </View>
      ))}
    </View>
  );
};

// Extracurricular Section Component
const ExtracurricularSection = ({ data, styles }) => {
  if (!data || data.trim().length === 0) return null;
  
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Extracurricular</Text>
      <Text style={styles.text}>{data}</Text>
    </View>
  );
};

// Languages and Interests Section Component
const LanguagesInterestsSection = ({ languages, interests, styles }) => {
  const hasLanguages = languages && languages.trim().length > 0;
  const hasInterests = interests && interests.trim().length > 0;
  
  if (!hasLanguages && !hasInterests) return null;
  
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Languages & Interests</Text>
      {hasLanguages && (
        <View style={{ marginBottom: 5 }}>
          <Text style={styles.subheading}>Languages</Text>
          <Text style={styles.text}>{languages}</Text>
        </View>
      )}
      {hasInterests && (
        <View>
          <Text style={styles.subheading}>Interests</Text>
          <Text style={styles.text}>{interests}</Text>
        </View>
      )}
    </View>
  );
};

// Main PDF Document Component
const PDFDocument = ({ formData, settings }) => {
  const styles = createStyles(settings);
  
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <PersonalInfoSection data={formData.personalInfo} styles={styles} />
        <SummarySection data={formData.summary} styles={styles} />
        <SkillsSection data={formData.skills} styles={styles} />
        <ExperienceSection data={formData.experience} styles={styles} />
        <ProjectsSection data={formData.projects} styles={styles} />
        <EducationSection data={formData.education} styles={styles} />
        <CertificationsSection data={formData.certifications} styles={styles} />
        <ExtracurricularSection data={formData.extracurricular} styles={styles} />
        <LanguagesInterestsSection 
          languages={formData.languages} 
          interests={formData.interests} 
          styles={styles} 
        />
      </Page>
    </Document>
  );
};

export default PDFDocument;