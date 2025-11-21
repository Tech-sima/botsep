import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import { WebSocketServer } from 'ws';

const app = express();
app.use(cors());
app.use(express.json());

let db;

async function initDb() {
  db = await open({
    filename: './bots.db',
    driver: sqlite3.Database
  });
  await db.run(`CREATE TABLE IF NOT EXISTS bots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    busy INTEGER DEFAULT 0
  )`);
}

initDb();

app.get('/bots', async (req, res) => {
  const bots = await db.all('SELECT * FROM bots');
  res.json(bots);
});

app.post('/bots', async (req, res) => {
  const { names } = req.body;
  let results = [];
  for (const name of names) {
    try {
      await db.run('INSERT OR IGNORE INTO bots (name) VALUES (?)', name);
      results.push({ name, status: 'added' });
    } catch {
      results.push({ name, status: 'error' });
    }
  }
  broadcastBots();
  res.json(results);
});

app.post('/bots/busy', async (req, res) => {
  const { name } = req.body;
  await db.run('UPDATE bots SET busy = 1 WHERE name = ?', name);
  broadcastBots();
  res.json({ name, busy: true });
});

const server = app.listen(3001, () => {
  console.log('Backend running on http://localhost:3001');
});

const wss = new WebSocketServer({ server });

function broadcastBots() {
  db.all('SELECT * FROM bots').then(bots => {
    wss.clients.forEach(client => {
      if (client.readyState === 1) {
        client.send(JSON.stringify({ type: 'bots', bots }));
      }
    });
  });
}

wss.on('connection', ws => {
  db.all('SELECT * FROM bots').then(bots => {
    ws.send(JSON.stringify({ type: 'bots', bots }));
  });
});
