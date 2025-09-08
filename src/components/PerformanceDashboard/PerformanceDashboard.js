// Performance monitoring dashboard for development

import React, { useState, useEffect, useCallback } from 'react';
import styles from './PerformanceDashboard.module.css';
import { cacheManager } from '../../services/optimizedAiService';
import { performanceMonitor } from '../../utils/performanceOptimizations';

const PerformanceDashboard = ({ isVisible = false, onClose }) => {
  const [cacheStats, setCacheStats] = useState({});
  const [performanceMetrics, setPerformanceMetrics] = useState([]);
  const [isMonitoring, setIsMonitoring] = useState(false);

  // Update cache stats
  const updateCacheStats = useCallback(() => {
    const stats = cacheManager.getCacheStats();
    setCacheStats(stats);
  }, []);

  // Monitor performance metrics
  useEffect(() => {
    if (!isVisible) return;

    const interval = setInterval(updateCacheStats, 1000);
    return () => clearInterval(interval);
  }, [isVisible, updateCacheStats]);

  // Clear all caches
  const handleClearCaches = useCallback(() => {
    cacheManager.clearAllCaches();
    updateCacheStats();
  }, [updateCacheStats]);

  // Start performance monitoring
  const handleStartMonitoring = useCallback(() => {
    setIsMonitoring(true);
    setPerformanceMetrics([]);
    
    // Override console.log to capture performance logs
    const originalLog = console.log;
    console.log = (...args) => {
      if (args[0] && args[0].includes('Performance:')) {
        const metric = {
          timestamp: new Date().toLocaleTimeString(),
          message: args.join(' ')
        };
        setPerformanceMetrics(prev => [...prev.slice(-19), metric]); // Keep last 20
      }
      originalLog(...args);
    };

    // Restore after 30 seconds
    setTimeout(() => {
      console.log = originalLog;
      setIsMonitoring(false);
    }, 30000);
  }, []);

  // Calculate cache efficiency
  const getCacheEfficiency = (cache) => {
    if (!cache.size) return 0;
    return Math.round((cache.size / cache.maxSize) * 100);
  };

  if (!isVisible) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.dashboard}>
        <div className={styles.header}>
          <h2 className={styles.title}>Performance Dashboard</h2>
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>

        <div className={styles.content}>
          {/* Cache Statistics */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Cache Statistics</h3>
            <div className={styles.cacheGrid}>
              <div className={styles.cacheCard}>
                <h4 className={styles.cacheTitle}>CV Parsing Cache</h4>
                <div className={styles.cacheStats}>
                  <div className={styles.statItem}>
                    <span className={styles.statLabel}>Size:</span>
                    <span className={styles.statValue}>
                      {cacheStats.cvParsing?.size || 0} / {cacheStats.cvParsing?.maxSize || 0}
                    </span>
                  </div>
                  <div className={styles.progressBar}>
                    <div 
                      className={styles.progressFill}
                      style={{ width: `${getCacheEfficiency(cacheStats.cvParsing || {})}%` }}
                    />
                  </div>
                  <div className={styles.efficiency}>
                    {getCacheEfficiency(cacheStats.cvParsing || {})}% full
                  </div>
                </div>
              </div>

              <div className={styles.cacheCard}>
                <h4 className={styles.cacheTitle}>Job Adaptation Cache</h4>
                <div className={styles.cacheStats}>
                  <div className={styles.statItem}>
                    <span className={styles.statLabel}>Size:</span>
                    <span className={styles.statValue}>
                      {cacheStats.jobAdaptation?.size || 0} / {cacheStats.jobAdaptation?.maxSize || 0}
                    </span>
                  </div>
                  <div className={styles.progressBar}>
                    <div 
                      className={styles.progressFill}
                      style={{ width: `${getCacheEfficiency(cacheStats.jobAdaptation || {})}%` }}
                    />
                  </div>
                  <div className={styles.efficiency}>
                    {getCacheEfficiency(cacheStats.jobAdaptation || {})}% full
                  </div>
                </div>
              </div>

              <div className={styles.cacheCard}>
                <h4 className={styles.cacheTitle}>Analysis Cache</h4>
                <div className={styles.cacheStats}>
                  <div className={styles.statItem}>
                    <span className={styles.statLabel}>Size:</span>
                    <span className={styles.statValue}>
                      {cacheStats.analysis?.size || 0} / {cacheStats.analysis?.maxSize || 0}
                    </span>
                  </div>
                  <div className={styles.progressBar}>
                    <div 
                      className={styles.progressFill}
                      style={{ width: `${getCacheEfficiency(cacheStats.analysis || {})}%` }}
                    />
                  </div>
                  <div className={styles.efficiency}>
                    {getCacheEfficiency(cacheStats.analysis || {})}% full
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.cacheActions}>
              <button 
                className={styles.clearButton}
                onClick={handleClearCaches}
              >
                Clear All Caches
              </button>
              <button 
                className={styles.refreshButton}
                onClick={updateCacheStats}
              >
                Refresh Stats
              </button>
            </div>
          </div>

          {/* Performance Monitoring */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Performance Monitoring</h3>
            <div className={styles.monitoringControls}>
              <button 
                className={`${styles.monitorButton} ${isMonitoring ? styles.monitoring : ''}`}
                onClick={handleStartMonitoring}
                disabled={isMonitoring}
              >
                {isMonitoring ? 'Monitoring... (30s)' : 'Start Monitoring'}
              </button>
            </div>

            <div className={styles.metricsContainer}>
              {performanceMetrics.length === 0 ? (
                <div className={styles.noMetrics}>
                  No performance metrics captured yet. Start monitoring and perform some operations.
                </div>
              ) : (
                <div className={styles.metricsList}>
                  {performanceMetrics.map((metric, index) => (
                    <div key={index} className={styles.metricItem}>
                      <span className={styles.metricTime}>{metric.timestamp}</span>
                      <span className={styles.metricMessage}>{metric.message}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Performance Tips */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Performance Tips</h3>
            <div className={styles.tipsList}>
              <div className={styles.tip}>
                <span className={styles.tipIcon}>💡</span>
                <span className={styles.tipText}>
                  Cache hit rates above 70% indicate good performance optimization
                </span>
              </div>
              <div className={styles.tip}>
                <span className={styles.tipIcon}>⚡</span>
                <span className={styles.tipText}>
                  Operations under 100ms provide the best user experience
                </span>
              </div>
              <div className={styles.tip}>
                <span className={styles.tipIcon}>🔄</span>
                <span className={styles.tipText}>
                  Request deduplication prevents duplicate API calls for identical inputs
                </span>
              </div>
              <div className={styles.tip}>
                <span className={styles.tipIcon}>📊</span>
                <span className={styles.tipText}>
                  Monitor cache sizes to ensure they don't grow too large
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceDashboard;