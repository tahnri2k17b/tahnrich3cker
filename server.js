const express = require('express');
const cors = require('cors');
const path = require('path');
const { google } = require('googleapis');

/*
 * This small server exposes a simple API endpoint at `/submit` for your
 * colleagues to use when scouting influencer profiles. The endpoint accepts
 * a JSON payload containing a `profileLink` and a `language`. It then
 * connects to the Google Sheets API to determine whether the provided
 * profile link already exists in the `Database` tab of your spreadsheet.
 * Regardless of whether the profile exists, the call appends the attempt
 * to the `New` tab, recording the profile link, chosen language, and the
 * result (`Already Exists` or `Data Captured`). The server finally
 * responds to the browser with the result so the front‑end can display
 * feedback to the user.
 *
 * To use this server you'll need to create a Google service account and
 * grant it access to your spreadsheet (share the sheet with the service
 * account's email address). Place the service account credentials JSON
 * file in the root of this project and set the `GOOGLE_APPLICATION_CREDENTIALS`
 * environment variable to point at it, or adjust the auth loading code
 * below accordingly.
 */

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS so that the front‑end served from GitHub Pages or another
// domain can make requests to this API without running into cross‑origin
// restrictions.
app.use(cors());

// Parse JSON bodies on incoming requests.
app.use(express.json());

// Serve static files from the `public` directory. This allows the HTML,
// CSS and client‑side JavaScript to be hosted by the same server when
// developing locally. When deploying to GitHub Pages you can ignore
// this behaviour and instead build the `public` directory as the root of
// your pages site.
app.use(express.static(path.join(__dirname, 'public')));

/**
 * Helper function to obtain an authenticated Google Sheets client. This
 * function reads service account credentials from the environment and
 * initialises a Sheets API client with the `spreadsheets` scope so
 * reading and writing is permitted. See the docs for details about
 * required scopes【110862428587787†L306-L314】 and the append method【769056519902167†L257-L266】.
 */
async function getSheetsClient() {
  // If the environment variable is set, the Google APIs library will
  // automatically read the JSON file and construct an auth client. This
  // behaviour matches the recommended quickstart for Node.js.
  const auth = new google.auth.GoogleAuth({
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  const authClient = await auth.getClient();
  return google.sheets({ version: 'v4', auth: authClient });
}

/**
 * Checks whether a given profile link exists in the Database tab of the
 * spreadsheet. If the profile exists, the function returns true, otherwise
 * false. The comparison is case‑insensitive and ignores trailing slashes
 * to reduce accidental duplicates.
 *
 * @param {object} sheets An authenticated Google Sheets client.
 * @param {string} spreadsheetId The ID of the spreadsheet.
 * @param {string} profileLink The profile link to search for.
 */
async function profileExists(sheets, spreadsheetId, profileLink) {
  const trimmed = profileLink.trim().replace(/\/+$/, '').toLowerCase();
  // Retrieve column A of the Database tab. According to the Sheets API
  // documentation, spreadsheets.values.get returns the values within the
  // specified range【110862428587787†L243-L266】.
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'Database!A:A',
  });
  const rows = res.data.values || [];
  // Flatten the rows and compare each cell value.
  for (const row of rows) {
    const cell = (row[0] || '').trim().replace(/\/+$/, '').toLowerCase();
    if (cell && cell === trimmed) {
      return true;
    }
  }
  return false;
}

/**
 * Appends a new row to the New tab containing the profile link, language
 * and result. The Sheets API uses the `append` method to add new rows
 * after the existing table【769056519902167†L257-L266】. By using the
 * `INSERT_ROWS` option we ensure a new row is inserted regardless of
 * any existing data below the table.
 *
 * @param {object} sheets An authenticated Google Sheets client.
 * @param {string} spreadsheetId The ID of the spreadsheet.
 * @param {string} profileLink The profile link to record.
 * @param {string} language The selected language.
 * @param {string} result The result to record (Already Exists/Data Captured).
 */
async function appendToNewTab(sheets, spreadsheetId, profileLink, language, result) {
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: 'New!A:C',
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    resource: {
      values: [[profileLink, language, result]],
    },
  });
}

// Replace this with your actual spreadsheet ID. It can be extracted from
// the Google Sheets URL; for example, in
// https://docs.google.com/spreadsheets/d/1SsHeaUyj7IFFu1AJAZtE4fkkmiCML89XQo-zTIuN7hs/edit?usp=sharing
// the ID is everything between `/d/` and `/edit`.
const SPREADSHEET_ID = '1SsHeaUyj7IFFu1AJAZtE4fkkmiCML89XQo-zTIuN7hs';

/**
 * POST /submit
 *
 * Receives a profileLink and language from the client, checks for
 * duplicates, logs the attempt to the Google Sheet and returns the
 * result. The response JSON has the shape: { result: 'Already Exists' }
 * or { result: 'Data Captured' }.
 */
app.post('/submit', async (req, res) => {
  try {
    const { profileLink, language } = req.body;
    if (!profileLink || !language) {
      return res.status(400).json({ error: 'profileLink and language are required.' });
    }
    const sheets = await getSheetsClient();
    const exists = await profileExists(sheets, SPREADSHEET_ID, profileLink);
    const result = exists ? 'Already Exists' : 'Data Captured';
    // Append to the New tab regardless of existence
    await appendToNewTab(sheets, SPREADSHEET_ID, profileLink, language, result);
    return res.json({ result });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'An internal error occurred.' });
  }
});

// Start the server.
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});