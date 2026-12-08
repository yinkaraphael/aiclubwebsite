const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

const ROOT_DIR = __dirname;
const CONTACT_FILES_DIR = path.join(ROOT_DIR, 'Contact Us - African Intelligence Club_files');

const PAGES = {
  home: path.join(ROOT_DIR, 'Home - African Intelligence Club.html'),
  contact: path.join(ROOT_DIR, 'Contact Us - African Intelligence Club.html'),
  gallery: path.join(ROOT_DIR, 'Gallery - African Intelligence Club.html'),
};

function serveHtmlPage(filePath, res, next) {
  fs.readFile(filePath, 'utf8', (err, html) => {
    if (err) return next(err);
    const rewritten = html
      .replace(/https:\/\/africanintelclub\.org\/index\.html/g, '/index.html')
      .replace(/https:\/\/africanintelclub\.org\/contact-us\.html/g, '/contact-us.html')
      .replace(/https:\/\/africanintelclub\.org\/gallery\.html/g, '/gallery.html');
    res.type('html').send(rewritten);
  });
}

app.get(['/', '/index.html', '/home', '/home.html'], (req, res, next) => {
  serveHtmlPage(PAGES.home, res, next);
});

app.get(['/contact-us', '/contact-us.html'], (req, res, next) => {
  serveHtmlPage(PAGES.contact, res, next);
});

app.get(['/gallery', '/gallery.html'], (req, res, next) => {
  serveHtmlPage(PAGES.gallery, res, next);
});

app.use(express.static(ROOT_DIR));

// Fallback for shared assets referenced by Gallery or Home pages
const FALLBACK_PREFIXES = [
  '/Gallery - African Intelligence Club_files/',
  '/Home - African Intelligence Club_files/',
];

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(req.path);
  } catch {
    return next();
  }
  const matchedPrefix = FALLBACK_PREFIXES.find((prefix) => decodedPath.startsWith(prefix));
  if (!matchedPrefix) return next();

  const relAsset = decodedPath.slice(matchedPrefix.length);
  const assetName = path.basename(relAsset);
  if (!assetName || relAsset !== assetName) return next();

  const fallbackPath = path.join(CONTACT_FILES_DIR, assetName);
  if (fallbackPath.startsWith(CONTACT_FILES_DIR) && fs.existsSync(fallbackPath)) {
    return res.sendFile(fallbackPath);
  }
  return next();
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
