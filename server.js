const path = require('path');
const fs = require('fs');
const express = require('express');
const multer = require('multer');
const jsonServer = require('json-server');

const app = express();

// json-server setup
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const middlewares = jsonServer.defaults();

app.use('/files', express.static(path.join(__dirname, 'files')));
app.use(middlewares);
app.use(express.json({ limit: '10mb' }));

// Ensure base dirs exist
const filesDir = path.join(__dirname, 'files');
const slicesDir = path.join(filesDir, 'slices');
fs.mkdirSync(slicesDir, { recursive: true });

// Multer storage for .pwmb uploads
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, slicesDir),
  filename: (req, file, cb) => {
    const buildId = req.params.id;
    const ext = path.extname(file.originalname) || '.pwmb';
    cb(null, `${buildId}${ext}`);
  }
});
const upload = multer({ storage });

// Health
app.get('/api/health', (_req, res) => res.json({ ok: true }));

// Joined endpoint: builds with part summary for each batch
// GET /api/builds/withParts?startTime_gte=...&startTime_lte=...&status=NEW&_sort=startTime&_order=asc
app.get('/api/builds/withParts', (req, res) => {
  const db = router.db; // lowdb instance
  const { startTime_gte, startTime_lte, status, _sort = 'startTime', _order = 'asc' } = req.query;

  let builds = db.get('production_builds').value() || [];

  if (startTime_gte) builds = builds.filter(b => String(b.startTime) >= String(startTime_gte));
  if (startTime_lte) builds = builds.filter(b => String(b.startTime) <= String(startTime_lte));
  if (status) builds = builds.filter(b => String(b.status).toUpperCase() === String(status).toUpperCase());

  builds = builds.sort((a, b) => {
    const va = a[_sort];
    const vb = b[_sort];
    if (va === vb) return 0;
    const cmp = va > vb ? 1 : -1;
    return _order === 'desc' ? -cmp : cmp;
  });

  const partsIndex = Object.fromEntries((db.get('parts').value() || []).map(p => [p.id, p]));

  const result = builds.map(build => ({
    ...build,
    batches: (build.batches || []).map(batch => {
      const part = partsIndex[batch.partId];
      let partSummary = null;
      if (part) {
        // Exclude file path fields
        const { files, ...rest } = part;
        partSummary = rest;
      }
      return { ...batch, part: partSummary };
    })
  }));

  res.json(result);
});

// Upload slice and mark build as BUILT
// POST /api/production_builds/:id/slice  (multipart/form-data; field name: file)
app.post('/api/production_builds/:id/slice', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const db = router.db;
  const buildId = req.params.id;
  const build = db.get('production_builds').find({ id: buildId }).value();
  if (!build) return res.status(404).json({ error: 'Build not found' });

  const relPath = `/files/slices/${path.basename(req.file.path)}`;
  db.get('production_builds')
    .find({ id: buildId })
    .assign({ slicePath: relPath, status: 'BUILT' })
    .write();

  return res.status(200).json({ id: buildId, slicePath: relPath, status: 'BUILT' });
});

// Mount json-server router at /api for standard CRUD
app.use('/api', router);

const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`Mock API running on http://localhost:${port}`);
  console.log(`REST at /api, joined view at /api/builds/withParts, files at /files`);
});


