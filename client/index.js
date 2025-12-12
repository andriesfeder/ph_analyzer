// Redirect to the Vite web app served on port 5000
if (typeof window !== 'undefined') {
  const currentUrl = new URL(window.location.href);
  const port5000Url = currentUrl.origin.replace(':80', ':5000').replace(':8081', ':5000');
  if (!currentUrl.origin.includes(':5000')) {
    window.location.href = port5000Url + currentUrl.pathname;
  }
}

// Export nothing - this is a placeholder for package.json's "main" field
// The ABG Analyzer is now a web-only Vite + React application
// See client/src/ for the actual web app source code
export {};
