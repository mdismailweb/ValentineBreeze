/**
 * Valentine's Quiz - Google Apps Script Backend
 * 
 * SETUP INSTRUCTIONS:
 * 1. Go to https://script.google.com/
 * 2. Create a new project
 * 3. Paste this entire code
 * 4. Click "Deploy" > "New deployment"
 * 5. Select type: "Web app"
 * 6. Set "Execute as" to "Me"
 * 7. Set "Who has access" to "Anyone"
 * 8. Click "Deploy" and copy the URL
 * 9. Paste the URL in script.js (replace YOUR_APPS_SCRIPT_WEB_APP_URL_HERE)
 */

// Sheet configuration
const SPREADSHEET_ID = ''; // Leave empty to auto-create, or paste your Sheet ID
const SHEET_NAME = 'Leaderboard';

/**
 * Get or create the spreadsheet and sheet
 */
function getSheet() {
  let spreadsheet;
  
  if (SPREADSHEET_ID) {
    spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  } else {
    // Create new spreadsheet if none exists
    const files = DriveApp.getFilesByName('Valentine Quiz Leaderboard');
    if (files.hasNext()) {
      spreadsheet = SpreadsheetApp.open(files.next());
    } else {
      spreadsheet = SpreadsheetApp.create('Valentine Quiz Leaderboard');
      // Log the URL for easy access
      Logger.log('Created new spreadsheet: ' + spreadsheet.getUrl());
    }
  }
  
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
    // Add headers
    sheet.appendRow(['Name', 'Score', 'Date', 'Timestamp']);
    // Format header row
    sheet.getRange(1, 1, 1, 4).setFontWeight('bold').setBackground('#ff6b9d').setFontColor('white');
    sheet.setFrozenRows(1);
  }
  
  return sheet;
}

/**
 * Handle GET requests - retrieve leaderboard
 */
function doGet(e) {
  const action = e.parameter.action || 'getScores';
  
  if (action === 'getScores') {
    return getScores();
  }
  
  return ContentService.createTextOutput(JSON.stringify({ error: 'Unknown action' }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Handle POST requests - save score
 */
function doPost(e) {
  try {
    let data;
    
    // Handle different content types
    if (e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    } else if (e.parameter) {
      data = e.parameter;
    }
    
    if (data.action === 'saveScore') {
      return saveScore(data.name, data.score);
    }
    
    return ContentService.createTextOutput(JSON.stringify({ error: 'Unknown action' }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ error: error.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Save a new score to the sheet
 */
function saveScore(name, score) {
  const sheet = getSheet();
  const timestamp = new Date();
  const dateStr = Utilities.formatDate(timestamp, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
  
  // Sanitize name
  const cleanName = String(name).substring(0, 50).replace(/[<>]/g, '');
  const cleanScore = parseInt(score) || 0;
  
  // Add new row
  sheet.appendRow([cleanName, cleanScore, dateStr, timestamp.getTime()]);
  
  return ContentService.createTextOutput(JSON.stringify({
    success: true,
    message: 'Score saved!',
    name: cleanName,
    score: cleanScore
  })).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Get all scores, sorted by score descending
 */
function getScores() {
  const sheet = getSheet();
  const lastRow = sheet.getLastRow();
  
  if (lastRow <= 1) {
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      scores: []
    })).setMimeType(ContentService.MimeType.JSON);
  }
  
  // Get all data except header
  const data = sheet.getRange(2, 1, lastRow - 1, 4).getValues();
  
  // Map to objects and sort
  const scores = data
    .filter(row => row[0] && row[1]) // Filter empty rows
    .map(row => ({
      name: row[0],
      score: parseInt(row[1]) || 0,
      date: row[2]
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 50); // Top 50
  
  return ContentService.createTextOutput(JSON.stringify({
    success: true,
    scores: scores
  })).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Test function - run this to verify setup
 */
function testSetup() {
  const sheet = getSheet();
  Logger.log('Sheet created/found: ' + sheet.getParent().getUrl());
  
  // Add a test entry
  sheet.appendRow(['Test User', 100, new Date().toISOString(), Date.now()]);
  Logger.log('Test entry added successfully!');
}

/**
 * Clear all test data (optional utility)
 */
function clearAllData() {
  const sheet = getSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.deleteRows(2, lastRow - 1);
  }
  Logger.log('All data cleared!');
}
