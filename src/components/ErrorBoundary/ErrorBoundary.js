import React from 'react';
import styles from './ErrorBoundary.module.css';
import { createError, ERROR_TYPES, ERROR_SEVERITY, errorReporter } from '../../utils/errorHandling';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0
    };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Create standardized error
    const standardizedError = createError(
      ERROR_TYPES.UNKNOWN,
      'An unexpected error occurred in the application',
      ERROR_SEVERITY.HIGH,
      error,
      { 
        componentStack: errorInfo.componentStack,
        errorBoundary: this.props.name || 'Unknown'
      }
    );

    // Report error
    errorReporter.report(standardizedError);

    // Update state with error details
    this.setState({
      error: standardizedError,
      errorInfo
    });

    // Call optional error callback
    if (this.props.onError) {
      this.props.onError(standardizedError, errorInfo);
    }
  }

  handleRetry = () => {
    this.setState(prevState => ({
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: prevState.retryCount + 1
    }));
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.handleRetry);
      }

      // Default fallback UI
      return (
        <div className={styles.errorBoundary}>
          <div className={styles.errorContainer}>
            <div className={styles.errorIcon}>⚠️</div>
            <h2 className={styles.errorTitle}>Something went wrong</h2>
            <p className={styles.errorMessage}>
              {this.state.error?.message || 'An unexpected error occurred while processing your request.'}
            </p>
            
            {this.props.showDetails && this.state.error && (
              <details className={styles.errorDetails}>
                <summary className={styles.errorDetailsSummary}>
                  Technical Details
                </summary>
                <div className={styles.errorDetailsContent}>
                  <p><strong>Error Type:</strong> {this.state.error.type}</p>
                  <p><strong>Timestamp:</strong> {new Date(this.state.error.timestamp).toLocaleString()}</p>
                  {this.state.error.originalError && (
                    <p><strong>Original Error:</strong> {this.state.error.originalError.message}</p>
                  )}
                  {this.state.errorInfo?.componentStack && (
                    <div>
                      <strong>Component Stack:</strong>
                      <pre className={styles.stackTrace}>
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </div>
                  )}
                </div>
              </details>
            )}

            <div className={styles.errorActions}>
              <button 
                className={styles.retryButton}
                onClick={this.handleRetry}
              >
                Try Again
              </button>
              
              {this.state.retryCount > 2 && (
                <button 
                  className={styles.reloadButton}
                  onClick={this.handleReload}
                >
                  Reload Page
                </button>
              )}
            </div>

            {this.props.children && (
              <div className={styles.fallbackContent}>
                {this.props.children}
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;