import React, { useState, useEffect } from 'react';

const WS_URL = 'ws://localhost:3001';
const API_URL = 'http://localhost:3001';

function getStatusIcon(busy) {
  return busy ? (
    <span style={{ color: 'red', fontSize: 24 }}>✗</span>
  ) : (
    <span style={{ color: 'limegreen', fontSize: 24 }}>✓</span>
  );
}

export default function App() {
  const [bots, setBots] = useState([]);
  const [input, setInput] = useState('');
  const [ws, setWs] = useState(null);

  useEffect(() => {
    const socket = new window.WebSocket(WS_URL);
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'bots') setBots(data.bots);
    };
    setWs(socket);
    return () => socket.close();
  }, []);

  const handleAddBots = async () => {
    const names = input.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (!names.length) return;
    await fetch(`${API_URL}/bots`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ names })
    });
    setInput('');
  };

  const handleBusy = async (name) => {
    await fetch(`${API_URL}/bots/busy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
  };

  return (
    <div className="container">
      <div className="column left">
        <h2>Список user bots</h2>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Вставьте список ботов, по одному на строку"
        />
        <button onClick={handleAddBots}>Добавить</button>
      </div>
      <div className="column right">
        <h2>Статус ботов</h2>
        <ul>
          {bots.map(bot => (
            <li key={bot.name} className="bot-row">
              <span>{bot.name}</span>
              <span className="status-icon">{getStatusIcon(bot.busy)}</span>
              {!bot.busy && (
                <button className="busy-btn" onClick={() => handleBusy(bot.name)}>
                  Занять
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
