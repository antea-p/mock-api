const fs = require('fs');
const path = require('path');

const root = __dirname;
const filesRoot = path.join(root, 'files');
fs.mkdirSync(filesRoot, { recursive: true });

const db = JSON.parse(fs.readFileSync(path.join(root, 'db.json'), 'utf8'));

function ensureFile(filePath, content) {
  const full = path.join(root, filePath.replace(/^\/+/, ''));
  fs.mkdirSync(path.dirname(full), { recursive: true });
  if (!fs.existsSync(full)) {
    fs.writeFileSync(full, content);
    // eslint-disable-next-line no-console
    console.log('Created', filePath);
  }
}

function placeholderForExt(ext) {
  switch (ext.toLowerCase()) {
    case '.stl':
      return 'solid placeholder\nendsolid\n';
    case '.obj':
      return '# OBJ placeholder\n';
    case '.pwmb':
      return 'PWMB placeholder\n';
    default:
      return 'placeholder\n';
  }
}

// Parts files
(db.parts || []).forEach(part => {
  const files = part.files || {};
  Object.values(files).forEach(rel => {
    const ext = path.extname(rel) || '';
    ensureFile(rel, placeholderForExt(ext));
  });
});

// Slice files from builds
(db.production_builds || []).forEach(build => {
  if (build.slicePath) {
    const ext = path.extname(build.slicePath) || '';
    ensureFile(build.slicePath, placeholderForExt(ext));
  }
});

// eslint-disable-next-line no-console
console.log('Done.');


