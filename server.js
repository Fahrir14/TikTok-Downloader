const express = require('express');
const cors = require('cors');
const axios = require('axios');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ✅ Endpoint utama: gunakan TikWM API
app.post('/api/download', async (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ error: 'URL tidak boleh kosong' });
  }

  try {
    // Kirim langsung ke TikWM — support vt.tiktok.com!
    const apiUrl = `https://tikwm.com/api/`;
    const response = await axios.get(apiUrl, {
      params: { url: url },
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      timeout: 10000
    });

    const data = response.data;

    if (data.code !== 0 || !data.data?.play) {
      return res.status(500).json({ 
        error: data.msg || 'Video tidak ditemukan. Pastikan link publik dan valid.' 
      });
    }

    res.json({
      success: true,
      title: data.data.title || 'Tanpa judul',
      author: data.data.author || 'unknown',
      videoUrl: data.data.play, // tanpa watermark
      audioUrl: data.data.music ? `/api/proxy-audio?url=${encodeURIComponent(data.data.music)}` : null,
      cover: data.data.cover || '',
      duration: data.data.duration || 0
    });
  } catch (err) {
    console.error('TikWM API error:', err.message);
    res.status(500).json({ 
      error: 'Gagal menghubungi TikWM API. Coba lagi nanti.' 
    });
  }
});

// ✅ Proxy download video
app.get('/api/download-video', async (req, res) => {
  const videoUrl = decodeURIComponent(req.query.url);
  if (!videoUrl) return res.status(400).send('URL diperlukan');

  try {
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Disposition', `attachment; filename="tiktok-${Date.now()}.mp4"`);
    const stream = await axios({
      url: videoUrl,
      method: 'GET',
      responseType: 'stream'
    });
    stream.data.pipe(res);
  } catch (err) {
    res.status(500).send('Gagal mengunduh video');
  }
});

// ✅ Proxy audio (opsional)
app.get('/api/proxy-audio', async (req, res) => {
  const audioUrl = decodeURIComponent(req.query.url);
  if (!audioUrl) return res.status(400).send('URL diperlukan');

  try {
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Disposition', 'inline; filename="tiktok-audio.mp3"');
    const stream = await axios({
      url: audioUrl,
      method: 'GET',
      responseType: 'stream'
    });
    stream.data.pipe(res);
  } catch (err) {
    res.status(500).send('Gagal memutar audio');
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server berjalan di http://localhost:${PORT}`);
});