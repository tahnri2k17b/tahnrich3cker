// script.js

// Wait for the DOM to be fully loaded before attaching handlers
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('scoutForm');
  const loading = document.getElementById('loading');
  const resultDiv = document.getElementById('result');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    // Hide previous result and show the loading indicator
    resultDiv.style.display = 'none';
    loading.style.display = 'block';

    const profileLink = document.getElementById('profileLink').value.trim();
    const language = document.getElementById('language').value;

    try {
      const response = await fetch('/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ profileLink, language }),
      });
      const data = await response.json();
      loading.style.display = 'none';
      if (response.ok) {
        resultDiv.textContent = data.result;
        if (data.result === 'Already Exists') {
          resultDiv.className = 'result error';
        } else {
          resultDiv.className = 'result success';
        }
        resultDiv.style.display = 'block';
      } else {
        resultDiv.textContent = data.error || 'An unexpected error occurred.';
        resultDiv.className = 'result error';
        resultDiv.style.display = 'block';
      }
    } catch (err) {
      loading.style.display = 'none';
      resultDiv.textContent = 'An error occurred while contacting the server.';
      resultDiv.className = 'result error';
      resultDiv.style.display = 'block';
      console.error(err);
    }
  });
});