import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const BLOCKED_PREFIXES = [
    '/server.js',
    '/package.json',
    '/package-lock.json',
    '/metadata.json',
    '/node_modules',
    '/planner/scripts',
    '/planner/setup',
];

app.use((req, res, next) => {
    const p = req.path.toLowerCase();
    if (BLOCKED_PREFIXES.some(prefix => p === prefix || p.startsWith(prefix + '/'))) {
        return res.status(404).end();
    }
    next();
});

app.use(express.static(__dirname, {
    index: 'index.html',
    extensions: ['html'],
    dotfiles: 'ignore',
    redirect: true,
    setHeaders(res, filePath) {
        if (filePath.endsWith('.webmanifest')) {
            res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
        } else if (filePath.endsWith('.ics')) {
            res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
        } else if (filePath.endsWith('/data/planner.json') || filePath.endsWith('/data/canvas.json') || filePath.endsWith('/version.json')) {
            res.setHeader('Cache-Control', 'no-store');
        }
    },
}));

app.use((req, res) => {
    res.status(404).sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
    console.log(`Roman's Game Lab running at http://${HOST}:${PORT}`);
});
