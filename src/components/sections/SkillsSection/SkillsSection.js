import React from 'react';
import styles from './SkillsSection.module.css';
import SkillItem from '../../items/SkillItem/SkillItem';

const SkillsSection = ({ skills, onSkillsChange, onAddSkill }) => {
  const handleSkillChange = (index, updatedSkill) => {
    const newSkills = skills.map((skill, i) => i === index ? updatedSkill : skill);
    onSkillsChange(newSkills);
  };

  const handleRemoveSkill = (index) => {
    const newSkills = skills.filter((_, i) => i !== index);
    onSkillsChange(newSkills);
  };

  return (
    <section className={styles.container}>
      <h2 className="form-section">Technical Skills</h2>
      <div className={styles.itemsContainer}>
        {skills.map((skill, index) => (
          <SkillItem
            key={index}
            data={skill}
            index={index}
            onChange={handleSkillChange}
            onRemove={handleRemoveSkill}
          />
        ))}
      </div>
      <button
        type="button"
        className="btn btn-add"
        onClick={onAddSkill}
      >
        Add Skill Category
      </button>
    </section>
  );
};

export default SkillsSection;