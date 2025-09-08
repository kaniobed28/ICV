import React, { useState, useMemo } from 'react';
import styles from './SavedJobDescriptions.module.css';
import { generateJobSummary } from '../../services/jobDescriptionService';

const SavedJobDescriptions = ({ 
  savedDescriptions = [], 
  onLoad = () => {}, 
  onDelete = () => {}, 
  currentDescription = null 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('lastUsed'); // 'lastUsed', 'name', 'createdAt', 'usageCount'
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [hoveredDescription, setHoveredDescription] = useState(null);

  // Filter and sort descriptions
  const filteredAndSortedDescriptions = useMemo(() => {
    // Ensure savedDescriptions is an array
    const descriptions = Array.isArray(savedDescriptions) ? savedDescriptions : [];
    
    let filtered = descriptions.filter(desc => 
      desc && desc.name && desc.description &&
      (desc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      desc.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (desc.company && desc.company.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (desc.position && desc.position.toLowerCase().includes(searchTerm.toLowerCase())))
    );

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'createdAt':
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        case 'usageCount':
          return (b.usageCount || 0) - (a.usageCount || 0);
        case 'lastUsed':
        default:
          // Put never used items at the end
          if (!a.lastUsed && !b.lastUsed) return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
          if (!a.lastUsed) return 1;
          if (!b.lastUsed) return -1;
          return new Date(b.lastUsed) - new Date(a.lastUsed);
      }
    });
  }, [savedDescriptions, searchTerm, sortBy]);

  const handleLoad = (description) => {
    onLoad(description);
  };

  const handleDeleteClick = (id, event) => {
    event.stopPropagation();
    setShowDeleteConfirm(id);
  };

  const handleDeleteConfirm = () => {
    if (showDeleteConfirm) {
      onDelete(showDeleteConfirm);
      setShowDeleteConfirm(null);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(null);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    if (diffDays <= 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  const isCurrentDescription = (description) => {
    return currentDescription && description.description === currentDescription;
  };

  // Ensure savedDescriptions is an array and check if empty
  const descriptions = Array.isArray(savedDescriptions) ? savedDescriptions : [];
  
  if (descriptions.length === 0) {
    return (
      <div className={styles.container}>
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>📋</div>
          <h3 className={styles.emptyTitle}>No Saved Job Descriptions</h3>
          <p className={styles.emptyMessage}>
            Save job descriptions to quickly reuse them for CV adaptation.
            Use the input tab to create and save your first job description.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.searchSection}>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search job descriptions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className={styles.sortSection}>
          <label htmlFor="sort-select" className={styles.sortLabel}>
            Sort by:
          </label>
          <select
            id="sort-select"
            className={styles.sortSelect}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="lastUsed">Last Used</option>
            <option value="name">Name</option>
            <option value="createdAt">Date Created</option>
            <option value="usageCount">Usage Count</option>
          </select>
        </div>
      </div>

      <div className={styles.stats}>
        <span className={styles.totalCount}>
          {filteredAndSortedDescriptions.length} of {descriptions.length} descriptions
        </span>
        {searchTerm && (
          <button
            className={styles.clearSearch}
            onClick={() => setSearchTerm('')}
          >
            Clear search
          </button>
        )}
      </div>

      <div className={styles.descriptionsList}>
        {filteredAndSortedDescriptions.map((description) => (
          <div
            key={description.id}
            className={`${styles.descriptionCard} ${isCurrentDescription(description) ? styles.current : ''}`}
            onClick={() => handleLoad(description)}
            onMouseEnter={() => setHoveredDescription(description)}
            onMouseLeave={() => setHoveredDescription(null)}
          >
            <div className={styles.cardHeader}>
              <h3 className={styles.descriptionName}>
                {description.name}
                {isCurrentDescription(description) && (
                  <span className={styles.currentBadge}>Current</span>
                )}
              </h3>
              <button
                className={styles.deleteButton}
                onClick={(e) => handleDeleteClick(description.id, e)}
                title="Delete job description"
              >
                ×
              </button>
            </div>

            <div className={styles.cardContent}>
              {(description.company || description.position) && (
                <div className={styles.jobInfo}>
                  {description.position && (
                    <span className={styles.position}>{description.position}</span>
                  )}
                  {description.company && (
                    <span className={styles.company}>at {description.company}</span>
                  )}
                </div>
              )}

              <div className={styles.descriptionPreview}>
                {description.description.length > 150
                  ? `${description.description.substring(0, 150)}...`
                  : description.description
                }
              </div>

              {description.keywords && description.keywords.length > 0 && (
                <div className={styles.keywords}>
                  {description.keywords.slice(0, 3).map((keyword, index) => (
                    <span key={index} className={styles.keyword}>
                      {keyword}
                    </span>
                  ))}
                  {description.keywords.length > 3 && (
                    <span className={styles.moreKeywords}>
                      +{description.keywords.length - 3} more
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className={styles.cardFooter}>
              <div className={styles.metadata}>
                <span className={styles.lastUsed}>
                  Last used: {formatDate(description.lastUsed)}
                </span>
                <span className={styles.usageCount}>
                  Used {description.usageCount || 0} times
                </span>
              </div>
              <div className={styles.createdDate}>
                Created {formatDate(description.createdAt)}
              </div>
            </div>
          </div>
        ))}
      </div>

      {hoveredDescription && (
        <div className={styles.preview}>
          <div className={styles.previewContent}>
            <h4 className={styles.previewTitle}>Preview: {hoveredDescription.name}</h4>
            <div className={styles.previewText}>
              {hoveredDescription.description}
            </div>
            <div className={styles.previewSummary}>
              <strong>Summary:</strong> {generateJobSummary(hoveredDescription.description)}
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirm && (
        <div className={styles.deleteDialog}>
          <div className={styles.dialogContent}>
            <h3 className={styles.dialogTitle}>Delete Job Description</h3>
            <p className={styles.dialogMessage}>
              Are you sure you want to delete this job description? This action cannot be undone.
            </p>
            <div className={styles.dialogActions}>
              <button
                className={styles.deleteConfirmButton}
                onClick={handleDeleteConfirm}
              >
                Delete
              </button>
              <button
                className={styles.deleteCancelButton}
                onClick={handleDeleteCancel}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SavedJobDescriptions;