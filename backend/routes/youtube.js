const express = require('express');
const ytsr = require('ytsr');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Cache results so the same exercise is only searched once per server run
const cache = new Map();

// GET /api/youtube/exercise?name=Barbell+Bench+Press
router.get('/exercise', authenticateToken, async (req, res) => {
  const { name } = req.query;
  if (!name) return res.status(400).json({ message: 'name is required' });

  if (cache.has(name)) return res.json(cache.get(name));

  try {
    const results = await ytsr(`${name} exercise proper form tutorial`, { limit: 5 });
    const video = results.items.find(i => i.type === 'video' && !i.isLive);
    if (!video) return res.status(404).json({ message: 'No video found' });

    const result = { videoId: video.id, title: video.title };
    cache.set(name, result);
    res.json(result);
  } catch (err) {
    console.error('YouTube search error:', err.message);
    res.status(500).json({ message: 'Failed to fetch video' });
  }
});

module.exports = router;
