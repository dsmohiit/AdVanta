function getPublicApiUrl() {
  if (process.env.API_URL) {
    return process.env.API_URL;
  }

  if (process.env.RENDER_EXTERNAL_URL) {
    return process.env.RENDER_EXTERNAL_URL;
  }

  const port = process.env.PORT || 5000;
  return `http://localhost:${port}`;
}

module.exports = {
  getPublicApiUrl,
};