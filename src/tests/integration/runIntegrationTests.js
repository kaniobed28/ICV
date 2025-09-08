// Integration test runner and reporter

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

class IntegrationTestRunner {
  constructor() {
    this.results = {
      total: 0,
      passed: 0,
      failed: 0,
      skipped: 0,
      duration: 0,
      coverage: null,
      suites: []
    };
  }

  async runAllTests() {
    console.log('🚀 Starting Job Description CV Adaptation Integration Tests\n');
    
    const startTime = Date.now();
    
    try {
      // Run different test suites
      await this.runTestSuite('Job Description Workflow', 'jobDescriptionWorkflow.test.js');
      await this.runTestSuite('Performance Integration', 'performanceIntegration.test.js');
      await this.runTestSuite('Accessibility & Mobile', 'accessibilityMobile.test.js');
      
      this.results.duration = Date.now() - startTime;
      
      // Generate report
      this.generateReport();
      
      // Check if all tests passed
      if (this.results.failed === 0) {
        console.log('✅ All integration tests passed!');
        return true;
      } else {
        console.log(`❌ ${this.results.failed} test(s) failed`);
        return false;
      }
      
    } catch (error) {
      console.error('❌ Integration test runner failed:', error);
      return false;
    }
  }

  async runTestSuite(suiteName, testFile) {
    console.log(`📋 Running ${suiteName}...`);
    
    try {
      const command = `npm test -- --testPathPattern=${testFile} --verbose --coverage=false`;
      const output = execSync(command, { 
        encoding: 'utf8',
        cwd: process.cwd()
      });
      
      const suiteResults = this.parseTestOutput(output);
      suiteResults.name = suiteName;
      suiteResults.file = testFile;
      
      this.results.suites.push(suiteResults);
      this.results.total += suiteResults.total;
      this.results.passed += suiteResults.passed;
      this.results.failed += suiteResults.failed;
      this.results.skipped += suiteResults.skipped;
      
      console.log(`  ✅ ${suiteResults.passed} passed, ❌ ${suiteResults.failed} failed, ⏭️ ${suiteResults.skipped} skipped\n`);
      
    } catch (error) {
      console.error(`  ❌ ${suiteName} failed to run:`, error.message);
      
      this.results.suites.push({
        name: suiteName,
        file: testFile,
        total: 0,
        passed: 0,
        failed: 1,
        skipped: 0,
        error: error.message
      });
      
      this.results.failed += 1;
    }
  }

  parseTestOutput(output) {
    const results = {
      total: 0,
      passed: 0,
      failed: 0,
      skipped: 0,
      tests: []
    };

    // Parse Jest output for test results
    const lines = output.split('\n');
    
    for (const line of lines) {
      if (line.includes('✓') || line.includes('PASS')) {
        results.passed++;
        results.total++;
      } else if (line.includes('✗') || line.includes('FAIL')) {
        results.failed++;
        results.total++;
      } else if (line.includes('○') || line.includes('SKIP')) {
        results.skipped++;
        results.total++;
      }
    }

    return results;
  }

  generateReport() {
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        total: this.results.total,
        passed: this.results.passed,
        failed: this.results.failed,
        skipped: this.results.skipped,
        duration: this.results.duration,
        passRate: this.results.total > 0 ? (this.results.passed / this.results.total * 100).toFixed(2) : 0
      },
      suites: this.results.suites,
      environment: {
        node: process.version,
        platform: process.platform,
        arch: process.arch
      }
    };

    // Write JSON report
    const reportPath = path.join(process.cwd(), 'integration-test-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    // Write HTML report
    this.generateHtmlReport(report);

    // Console summary
    this.printSummary(report);
  }

  generateHtmlReport(report) {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Integration Test Report - Job Description CV Adaptation</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { background: #2563eb; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { padding: 20px; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .metric { background: #f8fafc; padding: 15px; border-radius: 6px; text-align: center; }
        .metric-value { font-size: 2em; font-weight: bold; margin-bottom: 5px; }
        .metric-label { color: #64748b; font-size: 0.9em; }
        .passed { color: #059669; }
        .failed { color: #dc2626; }
        .skipped { color: #d97706; }
        .suite { margin-bottom: 20px; border: 1px solid #e2e8f0; border-radius: 6px; }
        .suite-header { background: #f8fafc; padding: 15px; border-bottom: 1px solid #e2e8f0; }
        .suite-content { padding: 15px; }
        .status-badge { padding: 2px 8px; border-radius: 12px; font-size: 0.8em; font-weight: 500; }
        .status-pass { background: #dcfce7; color: #166534; }
        .status-fail { background: #fecaca; color: #991b1b; }
        .timestamp { color: #64748b; font-size: 0.9em; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Integration Test Report</h1>
            <p>Job Description CV Adaptation Feature</p>
            <p class="timestamp">Generated: ${new Date(report.timestamp).toLocaleString()}</p>
        </div>
        
        <div class="content">
            <div class="summary">
                <div class="metric">
                    <div class="metric-value">${report.summary.total}</div>
                    <div class="metric-label">Total Tests</div>
                </div>
                <div class="metric">
                    <div class="metric-value passed">${report.summary.passed}</div>
                    <div class="metric-label">Passed</div>
                </div>
                <div class="metric">
                    <div class="metric-value failed">${report.summary.failed}</div>
                    <div class="metric-label">Failed</div>
                </div>
                <div class="metric">
                    <div class="metric-value skipped">${report.summary.skipped}</div>
                    <div class="metric-label">Skipped</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${report.summary.passRate}%</div>
                    <div class="metric-label">Pass Rate</div>
                </div>
                <div class="metric">
                    <div class="metric-value">${(report.summary.duration / 1000).toFixed(2)}s</div>
                    <div class="metric-label">Duration</div>
                </div>
            </div>

            <h2>Test Suites</h2>
            ${report.suites.map(suite => `
                <div class="suite">
                    <div class="suite-header">
                        <h3>${suite.name}</h3>
                        <span class="status-badge ${suite.failed > 0 ? 'status-fail' : 'status-pass'}">
                            ${suite.failed > 0 ? 'FAILED' : 'PASSED'}
                        </span>
                    </div>
                    <div class="suite-content">
                        <p><strong>File:</strong> ${suite.file}</p>
                        <p><strong>Results:</strong> ${suite.passed} passed, ${suite.failed} failed, ${suite.skipped} skipped</p>
                        ${suite.error ? `<p><strong>Error:</strong> <code>${suite.error}</code></p>` : ''}
                    </div>
                </div>
            `).join('')}

            <h2>Environment</h2>
            <div class="suite">
                <div class="suite-content">
                    <p><strong>Node.js:</strong> ${report.environment.node}</p>
                    <p><strong>Platform:</strong> ${report.environment.platform}</p>
                    <p><strong>Architecture:</strong> ${report.environment.arch}</p>
                </div>
            </div>
        </div>
    </div>
</body>
</html>`;

    const htmlPath = path.join(process.cwd(), 'integration-test-report.html');
    fs.writeFileSync(htmlPath, html);
    
    console.log(`📊 HTML report generated: ${htmlPath}`);
  }

  printSummary(report) {
    console.log('\n📊 Integration Test Summary');
    console.log('═'.repeat(50));
    console.log(`Total Tests: ${report.summary.total}`);
    console.log(`✅ Passed: ${report.summary.passed}`);
    console.log(`❌ Failed: ${report.summary.failed}`);
    console.log(`⏭️ Skipped: ${report.summary.skipped}`);
    console.log(`📈 Pass Rate: ${report.summary.passRate}%`);
    console.log(`⏱️ Duration: ${(report.summary.duration / 1000).toFixed(2)}s`);
    console.log('═'.repeat(50));

    if (report.summary.failed > 0) {
      console.log('\n❌ Failed Suites:');
      report.suites.filter(suite => suite.failed > 0).forEach(suite => {
        console.log(`  • ${suite.name}: ${suite.failed} failed`);
        if (suite.error) {
          console.log(`    Error: ${suite.error}`);
        }
      });
    }

    console.log(`\n📋 Detailed reports saved to:`);
    console.log(`  • integration-test-report.json`);
    console.log(`  • integration-test-report.html`);
  }
}

// Test coverage analysis
class CoverageAnalyzer {
  static async generateCoverageReport() {
    console.log('📊 Generating coverage report...');
    
    try {
      const command = 'npm test -- --coverage --testPathPattern=integration --coverageDirectory=coverage/integration';
      execSync(command, { 
        encoding: 'utf8',
        stdio: 'inherit'
      });
      
      console.log('✅ Coverage report generated in coverage/integration/');
      
    } catch (error) {
      console.error('❌ Failed to generate coverage report:', error.message);
    }
  }

  static analyzeCoverage() {
    const coveragePath = path.join(process.cwd(), 'coverage/integration/coverage-summary.json');
    
    if (!fs.existsSync(coveragePath)) {
      console.log('⚠️ No coverage data found');
      return null;
    }

    const coverage = JSON.parse(fs.readFileSync(coveragePath, 'utf8'));
    
    console.log('\n📊 Coverage Summary:');
    console.log(`Lines: ${coverage.total.lines.pct}%`);
    console.log(`Functions: ${coverage.total.functions.pct}%`);
    console.log(`Branches: ${coverage.total.branches.pct}%`);
    console.log(`Statements: ${coverage.total.statements.pct}%`);
    
    return coverage;
  }
}

// Main execution
async function main() {
  const runner = new IntegrationTestRunner();
  
  console.log('🧪 Job Description CV Adaptation - Integration Test Suite');
  console.log('═'.repeat(60));
  
  // Run integration tests
  const success = await runner.runAllTests();
  
  // Generate coverage report
  await CoverageAnalyzer.generateCoverageReport();
  CoverageAnalyzer.analyzeCoverage();
  
  // Exit with appropriate code
  process.exit(success ? 0 : 1);
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    console.error('❌ Test runner failed:', error);
    process.exit(1);
  });
}

export { IntegrationTestRunner, CoverageAnalyzer };
export default IntegrationTestRunner;