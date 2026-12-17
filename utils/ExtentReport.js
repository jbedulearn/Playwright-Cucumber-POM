const fs = require('fs');
const path = require('path');
const os = require('os');

const FEATURE_FOLDERS = ['ContactUs', 'CourseDetails', 'HomePage', 'MyProfile', 'Resources'];

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeFileName(value, fallback = 'TestCase') {
  let name = String(value || '')
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 100);
  if (!name || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(name)) name = fallback;
  return name;
}

function formatDuration(ms) {
  const val = Number(ms) || 0;
  if (val < 1000) return `${Math.round(val)} ms`;
  const secs = val / 1000;
  if (secs < 60) return `${secs.toFixed(2)} s`;
  const mins = Math.floor(secs / 60);
  const rem = (secs % 60).toFixed(1);
  return `${mins}m ${rem}s`;
}

function normalizeStatus(rawStatus) {
  const s = String(rawStatus || 'skipped').toLowerCase();
  if (s === 'passed') return 'passed';
  if (s === 'failed' || s === 'ambiguous' || s === 'undefined') return 'failed';
  return 'skipped';
}

function extractFeatureFolder(featureFile) {
  const normalized = String(featureFile || '').replace(/\\/g, '/');
  const match = normalized.match(/(?:^|\/)BDD\/features\/([^/]+)\//i);
  if (match) {
    const found = FEATURE_FOLDERS.find((f) => f.toLowerCase() === match[1].toLowerCase());
    if (found) return found;
    return sanitizeFileName(match[1], 'General');
  }
  return 'General';
}

class ExtentReport {
  constructor(rootDir) {
    this.rootDir = rootDir;
    this.reportsDir = path.join(rootDir, 'reports');
    this.stateDir = path.join(this.reportsDir, '.state');
    this.historyFile = path.join(this.stateDir, 'history.json');
    this.screenshotsDir = path.join(this.reportsDir, 'screenshots');
    this.videosDir = path.join(this.reportsDir, 'videos');
    this.ensureStructure();
  }

  ensureStructure() {
    fs.mkdirSync(this.reportsDir, { recursive: true });
    fs.mkdirSync(this.stateDir, { recursive: true });
    fs.mkdirSync(this.screenshotsDir, { recursive: true });
    fs.mkdirSync(this.videosDir, { recursive: true });
    for (const folder of FEATURE_FOLDERS) {
      fs.mkdirSync(path.join(this.reportsDir, folder), { recursive: true });
    }
  }

  loadHistory() {
    try {
      if (fs.existsSync(this.historyFile)) {
        const parsed = JSON.parse(fs.readFileSync(this.historyFile, 'utf8'));
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch {
      // Ignore corrupt history
    }
    return [];
  }

  saveHistory(records) {
    fs.mkdirSync(this.stateDir, { recursive: true });
    const tmpFile = `${this.historyFile}.${process.pid}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(records, null, 2), 'utf8');
    fs.renameSync(tmpFile, this.historyFile);
  }

  copyAttachments(pathsList = [], destDir, relPrefix) {
    const result = [];
    for (const src of pathsList) {
      if (!src) continue;
      const absSrc = path.isAbsolute(src) ? src : path.resolve(this.rootDir, src);
      if (!fs.existsSync(absSrc)) continue;
      const base = path.basename(absSrc);
      const absDest = path.join(destDir, base);
      try {
        if (absSrc !== absDest) {
          fs.copyFileSync(absSrc, absDest);
        }
        result.push(`${relPrefix}/${base}`);
      } catch {
        // Ignore copy error
      }
    }
    return result;
  }

  recordAndUpdate(reportRecord) {
    this.ensureStructure();

    const featureFolder = extractFeatureFolder(reportRecord.featureFile);
    const status = normalizeStatus(reportRecord.status);
    const browser = String(reportRecord.browser || 'chrome').toLowerCase();
    const scenarioName = reportRecord.scenarioName || 'Unnamed Scenario';
    const testCaseId = reportRecord.testCaseId || '';

    const screenshots = this.copyAttachments(
      reportRecord.screenshots || [],
      this.screenshotsDir,
      'screenshots'
    );
    const videos = this.copyAttachments(
      reportRecord.recordings || [],
      this.videosDir,
      'videos'
    );

    const normalizedRecord = {
      key: `${reportRecord.featureFile || ''}::${scenarioName}::${browser}`,
      testCaseId,
      scenarioName,
      featureName: reportRecord.featureName || 'Unnamed Feature',
      featureFile: reportRecord.featureFile || '',
      featureFolder,
      scenarioLine: reportRecord.scenarioLine || '',
      browser,
      status,
      durationMs: Number(reportRecord.durationMs) || 0,
      executedAt: new Date().toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      }),
      errorMessage: reportRecord.errorMessage || '',
      stackTrace: reportRecord.failedStep?.stackTrace || '',
      steps: Array.isArray(reportRecord.steps) ? reportRecord.steps : [],
      screenshots,
      videos,
    };

    const history = this.loadHistory();
    const idx = history.findIndex((r) => r.key === normalizedRecord.key);
    if (idx >= 0) {
      history[idx] = normalizedRecord;
    } else {
      history.push(normalizedRecord);
    }
    this.saveHistory(history);

    this.writeCommonReport(history);
    this.writeFailedReport(history);
    this.writeIndividualReport(history, normalizedRecord);
  }

  writeCommonReport(history) {
    const html = this.renderHtml({
      title: 'Edureka — Common Extent Report',
      subtitle: 'All Executed Test Cases Across All Feature Folders',
      records: history,
      relPrefix: '',
    });
    fs.writeFileSync(path.join(this.reportsDir, 'ExtentReport.html'), html, 'utf8');
  }

  writeFailedReport(history) {
    const failed = history.filter((r) => r.status === 'failed');
    const html = this.renderHtml({
      title: 'Edureka — Failed Test Cases Report',
      subtitle: failed.length === 0 ? 'Zero Failures Recorded' : `${failed.length} Failed Test Case(s)`,
      records: failed,
      relPrefix: '',
      emptyMessage: 'No failed test cases recorded. All executed test cases passed!',
    });
    fs.writeFileSync(path.join(this.reportsDir, 'FailedTestCases.html'), html, 'utf8');
  }

  writeIndividualReport(history, currentRecord) {
    const folderDir = path.join(this.reportsDir, currentRecord.featureFolder);
    fs.mkdirSync(folderDir, { recursive: true });

    const baseName = sanitizeFileName(
      currentRecord.testCaseId && currentRecord.testCaseId !== 'SCENARIO'
        ? `${currentRecord.testCaseId}_${currentRecord.scenarioName}`
        : currentRecord.scenarioName,
      'TestCase'
    );
    const filePath = path.join(folderDir, `${baseName}.html`);

    const matchingRecords = history.filter(
      (r) =>
        r.featureFile === currentRecord.featureFile &&
        r.scenarioName === currentRecord.scenarioName
    );

    const html = this.renderHtml({
      title: `${currentRecord.scenarioName} — Extent Report`,
      subtitle: `Feature Folder: ${currentRecord.featureFolder} | Feature: ${currentRecord.featureName}`,
      records: matchingRecords,
      relPrefix: '../',
    });
    fs.writeFileSync(filePath, html, 'utf8');
  }

  renderHtml({ title, subtitle, records, relPrefix = '', emptyMessage = 'No test cases recorded yet.' }) {
    const total = records.length;
    const passed = records.filter((r) => r.status === 'passed').length;
    const failed = records.filter((r) => r.status === 'failed').length;
    const skipped = records.filter((r) => r.status === 'skipped').length;
    const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : '0.0';
    const totalDurationMs = records.reduce((sum, r) => sum + (r.durationMs || 0), 0);

    const browsers = [...new Set(records.map((r) => r.browser))];
    const browserRows = browsers
      .map((b) => {
        const bRecs = records.filter((r) => r.browser === b);
        const bPass = bRecs.filter((r) => r.status === 'passed').length;
        const bFail = bRecs.filter((r) => r.status === 'failed').length;
        const bSkip = bRecs.filter((r) => r.status === 'skipped').length;
        return `<div class="browser-row"><strong>${escapeHtml(b)}</strong><span>Total: ${bRecs.length} | Pass: ${bPass} | Fail: ${bFail} | Skip: ${bSkip}</span></div>`;
      })
      .join('');

    const cardsHtml =
      records.length === 0
        ? `<div class="empty-card">${escapeHtml(emptyMessage)}</div>`
        : records
            .map((r, idx) => {
              const shotsHtml =
                r.screenshots && r.screenshots.length > 0
                  ? `<div class="attachments"><strong>Screenshots:</strong><div class="shot-grid">${r.screenshots
                      .map(
                        (s) =>
                          `<a href="${escapeHtml(relPrefix + s)}" target="_blank"><img src="${escapeHtml(
                            relPrefix + s
                          )}" alt="Screenshot" /></a>`
                      )
                      .join('')}</div></div>`
                  : '';

              const videosHtml =
                r.videos && r.videos.length > 0
                  ? `<div class="attachments"><strong>Videos:</strong> ${r.videos
                      .map(
                        (v) =>
                          `<a class="video-link" href="${escapeHtml(relPrefix + v)}" target="_blank">${escapeHtml(
                            path.basename(v)
                          )}</a>`
                      )
                      .join(' ')}</div>`
                  : '';

              const errorHtml = r.errorMessage
                ? `<pre class="error-pre">${escapeHtml(r.errorMessage)}${
                    r.stackTrace ? `\n\n${escapeHtml(r.stackTrace)}` : ''
                  }</pre>`
                : '';

              return `
              <details class="card status-${r.status}" data-status="${r.status}" open>
                <summary class="card-header">
                  <div>
                    <span class="badge badge-${r.status}">${r.status.toUpperCase()}</span>
                    <span class="card-title">${idx + 1}. ${escapeHtml(r.scenarioName)}</span>
                    <div class="card-sub">Folder: <strong>${escapeHtml(
                      r.featureFolder
                    )}</strong> · Feature: ${escapeHtml(r.featureName)} · Browser: ${escapeHtml(
                r.browser
              )} · Executed: ${escapeHtml(r.executedAt)}</div>
                  </div>
                  <div class="dur-pill">${escapeHtml(formatDuration(r.durationMs))}</div>
                </summary>
                <div class="card-body">
                  ${errorHtml}
                  ${shotsHtml}
                  ${videosHtml}
                </div>
              </details>`;
            })
            .join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { margin: 0; padding: 24px; background: #0b1120; color: #e2e8f0; font-family: 'Segoe UI', system-ui, sans-serif; }
    .container { max-width: 1280px; margin: 0 auto; }
    .hero { background: #131c31; border: 1px solid #22304a; border-radius: 12px; padding: 20px 24px; margin-bottom: 18px; }
    .hero h1 { margin: 0 0 6px; font-size: 22px; color: #f8fafc; }
    .hero p { margin: 0; color: #94a3b8; font-size: 13px; }
    .metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin-bottom: 18px; }
    .metric { background: #131c31; border: 1px solid #22304a; border-radius: 10px; padding: 14px; }
    .metric-label { font-size: 11px; text-transform: uppercase; color: #94a3b8; }
    .metric-val { font-size: 24px; font-weight: 700; margin-top: 4px; }
    .pass { color: #10b981; } .fail { color: #ef4444; } .skip { color: #f59e0b; } .accent { color: #38bdf8; }
    .panel { background: #131c31; border: 1px solid #22304a; border-radius: 10px; padding: 14px 18px; margin-bottom: 18px; }
    .browser-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #22304a; font-size: 13px; }
    .browser-row:last-child { border-bottom: none; }
    .toolbar { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 16px; align-items: center; }
    .btn { background: #131c31; color: #94a3b8; border: 1px solid #22304a; border-radius: 8px; padding: 6px 12px; cursor: pointer; font-size: 12.5px; }
    .btn.active { background: #38bdf8; color: #082f49; font-weight: 600; border-color: #38bdf8; }
    .search { background: #0f172a; color: #e2e8f0; border: 1px solid #22304a; border-radius: 8px; padding: 7px 12px; min-width: 240px; }
    .card { background: #131c31; border: 1px solid #22304a; border-left: 4px solid #22304a; border-radius: 10px; margin-bottom: 12px; }
    .card.status-passed { border-left-color: #10b981; }
    .card.status-failed { border-left-color: #ef4444; }
    .card.status-skipped { border-left-color: #f59e0b; }
    .card-header { list-style: none; display: flex; justify-content: space-between; align-items: center; padding: 14px 18px; cursor: pointer; }
    .card-title { font-weight: 600; font-size: 15px; margin-left: 8px; }
    .card-sub { font-size: 12px; color: #94a3b8; margin-top: 4px; }
    .card-body { padding: 0 18px 16px; border-top: 1px solid #22304a; }
    .badge { font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 999px; }
    .badge-passed { background: rgba(16,185,129,0.15); color: #10b981; }
    .badge-failed { background: rgba(239,68,68,0.15); color: #ef4444; }
    .badge-skipped { background: rgba(245,158,11,0.15); color: #f59e0b; }
    .dur-pill { font-size: 12px; padding: 3px 9px; border-radius: 999px; background: #0f172a; border: 1px solid #22304a; }
    .error-pre { background: #090e1a; border: 1px solid rgba(239,68,68,0.4); border-radius: 8px; padding: 10px; color: #fca5a5; font-size: 12px; white-space: pre-wrap; overflow-x: auto; }
    .attachments { margin-top: 10px; font-size: 13px; }
    .shot-grid { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px; }
    .shot-grid img { max-width: 240px; max-height: 150px; border-radius: 6px; border: 1px solid #22304a; }
    .video-link { color: #38bdf8; margin-left: 8px; }
    .empty-card { background: #131c31; border: 1px dashed #22304a; border-radius: 10px; padding: 32px; text-align: center; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="container">
    <div class="hero">
      <h1>${escapeHtml(title)}</h1>
      <p>${escapeHtml(subtitle)} &bull; OS: ${escapeHtml(os.type())} ${escapeHtml(os.release())}</p>
    </div>
    <div class="metrics">
      <div class="metric"><div class="metric-label">Total</div><div class="metric-val accent">${total}</div></div>
      <div class="metric"><div class="metric-label">Passed</div><div class="metric-val pass">${passed}</div></div>
      <div class="metric"><div class="metric-label">Failed</div><div class="metric-val fail">${failed}</div></div>
      <div class="metric"><div class="metric-label">Skipped</div><div class="metric-val skip">${skipped}</div></div>
      <div class="metric"><div class="metric-label">Pass Rate</div><div class="metric-val">${escapeHtml(passRate)}%</div></div>
      <div class="metric"><div class="metric-label">Duration</div><div class="metric-val">${escapeHtml(formatDuration(totalDurationMs))}</div></div>
    </div>
    ${browserRows ? `<div class="panel">${browserRows}</div>` : ''}
    <div class="toolbar">
      <button class="btn active" onclick="filterStatus('all', this)">All (${total})</button>
      <button class="btn" onclick="filterStatus('passed', this)">Passed (${passed})</button>
      <button class="btn" onclick="filterStatus('failed', this)">Failed (${failed})</button>
      <button class="btn" onclick="filterStatus('skipped', this)">Skipped (${skipped})</button>
      <input type="search" class="search" placeholder="Search test cases..." oninput="searchCards(this.value)" />
    </div>
    <div id="cards">${cardsHtml}</div>
  </div>
  <script>
    let currentStatus = 'all';
    let currentQuery = '';
    function apply() {
      document.querySelectorAll('.card').forEach((c) => {
        const st = c.getAttribute('data-status');
        const txt = c.textContent.toLowerCase();
        c.style.display = (currentStatus === 'all' || st === currentStatus) && (!currentQuery || txt.includes(currentQuery)) ? '' : 'none';
      });
    }
    function filterStatus(st, btn) {
      currentStatus = st;
      document.querySelectorAll('.btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      apply();
    }
    function searchCards(q) {
      currentQuery = String(q || '').toLowerCase().trim();
      apply();
    }
  </script>
</body>
</html>`;
  }
}

module.exports = ExtentReport;
