# Influencer Scout Web Application

This project provides a minimal web application to help your team record
scouted influencer profiles in a Google Sheet. It presents a simple form where
colleagues can paste a profile URL, select the influencer’s language and
submit the data. The application then performs two tasks:

1. **Check for duplicates:** The app looks up the provided profile URL in
   the `Database` tab of your Google Sheet. If the link already exists (it
   compares case‑insensitively and ignores trailing slashes), the system
   returns “Already Exists”.
2. **Log new entries:** Regardless of whether the profile is a duplicate,
   the app appends the attempt to the `New` tab with three columns:
   `Profile Link`, `Language` and `Result`. This uses the Google Sheets
   API’s `append` method, which adds a new row at the bottom of the table
   【769056519902167†L257-L266】.

The front‑end displays a loading indicator while the lookup is in progress
and uses green or red colours to indicate success or duplication.

## Prerequisites

Before running the application you need to perform a few one‑time setup steps:

1. **Enable the Google Sheets API:**
   - Visit the [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
   - Navigate to **APIs & Services → Library** and enable the **Google Sheets API**.
2. **Create a Service Account:**
   - In the Cloud Console go to **APIs & Services → Credentials** and create a new service account.
   - Download the JSON key for this service account and save it in the root of this project (e.g. `service-account.json`).
3. **Share your spreadsheet:**
   - Open your Google Sheet in the browser.
   - Click **Share** and enter the email address of your service account with “Editor” rights.
4. **Set the credentials environment variable:**
   - When running the server locally, export the `GOOGLE_APPLICATION_CREDENTIALS` environment variable to point at your JSON key file:

     ```bash
     export GOOGLE_APPLICATION_CREDENTIALS=/path/to/your/service-account.json
     ```

   - This allows the Google APIs client library to authenticate using the
     downloaded key.

## Running locally

Clone or download this repository, navigate into the `influencer-landing-page`
folder and install the dependencies:

```bash
npm install
```

Start the server:

```bash
npm start
```

The application will be available at `http://localhost:3000`. When you submit
the form, the server uses the Sheets API to read data from the `Database` tab
【110862428587787†L243-L266】, append a new row to the `New` tab
【769056519902167†L257-L266】, and return the appropriate result.

## Deploying on GitHub

If you prefer a fully static site you can deploy the contents of the
`public` directory to GitHub Pages and host the Node.js server separately (for
example on Railway, Heroku or a VPS). Make sure to update the `fetch` URL in
`public/script.js` to point at the deployed API endpoint instead of `/submit`.

Alternatively, you can keep the entire project in this repository and deploy
both the front‑end and back‑end using a platform that supports Node.js
applications.

## Customisation

* **Spreadsheet ID:** The server reads data from the spreadsheet with ID
  `1SsHeaUyj7IFFu1AJAZtE4fkkmiCML89XQo-zTIuN7hs`. If you wish to change
  this, modify the `SPREADSHEET_ID` constant in `server.js`.
* **Languages:** To change or extend the language options, edit the
  `<select>` element in `public/index.html`. The selected value is recorded
  exactly as entered.
* **Styling:** Feel free to adjust `public/style.css` to match your
  company’s branding.

## How it works

The server uses Google’s official Node.js client library to talk to the
Sheets API. When the client submits a profile link, the server calls
`spreadsheets.values.get` to retrieve the first column of the `Database`
tab. This method returns an array of rows from the specified range
【110862428587787†L243-L266】. The server normalises the profile links and
performs a case‑insensitive comparison. It then appends the attempt to
the `New` sheet using `spreadsheets.values.append`, which appends values
to the next available row and requires the `spreadsheets` scope
【769056519902167†L257-L266】【769056519902167†L368-L374】.