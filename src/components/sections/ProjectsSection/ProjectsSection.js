import React from 'react';
import styles from './ProjectsSection.module.css';
import ProjectItem from '../../items/ProjectItem/ProjectItem';

const ProjectsSection = ({ projects, onProjectsChange, onAddProject }) => {
  const handleProjectChange = (index, updatedProject) => {
    const newProjects = projects.map((project, i) => i === index ? updatedProject : project);
    onProjectsChange(newProjects);
  };

  const handleRemoveProject = (index) => {
    const newProjects = projects.filter((_, i) => i !== index);
    onProjectsChange(newProjects);
  };

  return (
    <section className={styles.container}>
      <h2 className="form-section">Personal Projects</h2>
      <div className={styles.itemsContainer}>
        {projects.map((project, index) => (
          <ProjectItem
            key={index}
            data={project}
            index={index}
            onChange={handleProjectChange}
            onRemove={handleRemoveProject}
          />
        ))}
      </div>
      <button
        type="button"
        className="btn btn-add"
        onClick={onAddProject}
      >
        Add Project
      </button>
    </section>
  );
};

export default ProjectsSection;