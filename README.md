## Mock API for 3D Printing Production Tracking

This is a file-backed mock API built with json-server + Express.

### Features
- On-disk JSON data (`db.json`) you can edit directly
- CRUD at `/api/*` for `production_builds` and `parts`
- Static binary files served from `/files` (e.g., `.stl`, `.obj`, `.pwmb`)
- Upload endpoint to attach a slice file and mark a build as `BUILT`
- Single endpoint that joins builds with part summaries for each batch

### Install & Run
1. Open a terminal in this folder: `mock_api/`
2. Install dependencies:
   ```bash
   npm install
   ```
3. (Optional) Create placeholder files referenced by `db.json`:
   ```bash
   npm run seed:files
   ```
4. Start the API:
   ```bash
   npm start
   ```

Server runs at `http://localhost:3001`.

### Endpoints
- Health: `GET /api/health`
- Builds CRUD: `GET/POST/PATCH/PUT/DELETE /api/production_builds`
- Parts CRUD: `GET/POST/PATCH/PUT/DELETE /api/parts`
- Joined view (builds with part summaries):
  - `GET /api/builds/withParts?startTime_gte=...&startTime_lte=...&status=NEW&_sort=startTime&_order=asc`
- Upload slice and mark build `BUILT`:
  - `POST /api/production_builds/:id/slice` (multipart/form-data, field name: `file`)
  - On success: `{ id, slicePath, status: "BUILT" }`

### Static files
- Served from `/files` (mapped to `mock_api/files/`)
- Example paths (from `db.json`):
  - `/files/parts/<partId>/ORIGINAL.stl`
  - `/files/parts/<partId>/FIXED.obj`
  - `/files/parts/<partId>/PRE_SUPPORTED.stl`
  - `/files/slices/<buildId>.pwmb`

### Filtering examples
```bash
curl "http://localhost:3001/api/production_builds?startTime_gte=2025-10-24T00:00:00Z&startTime_lte=2025-10-24T23:59:59Z&_sort=startTime&_order=asc"

curl "http://localhost:3001/api/builds/withParts?startTime_gte=2025-10-24T00:00:00Z&status=NEW&_sort=startTime&_order=asc"
```

### Uploading a slice
```bash
curl -F "file=@./example.pwmb" http://localhost:3001/api/production_builds/bld_001/slice
```

This will store the file under `files/slices/` and update the build's `slicePath` and `status` to `BUILT`.

### Editing data
- Modify `db.json` while the server runs. json-server hot-reloads changes.


