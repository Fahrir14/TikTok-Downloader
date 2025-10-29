function downloadFile(url, filename) {
  window.location.href = `/api/download-video?url=${encodeURIComponent(url)}`;
}

document.getElementById('downloadBtn').addEventListener('click', async () => {
  const url = document.getElementById('urlInput').value.trim();
  const errorDiv = document.getElementById('error');
  const loadingDiv = document.getElementById('loading');
  const resultDiv = document.getElementById('result');

  errorDiv.style.display = 'none';
  resultDiv.style.display = 'none';
  loadingDiv.style.display = 'block';

  if (!url) {
    loadingDiv.style.display = 'none';
    errorDiv.textContent = '⚠️ Masukkan link TikTok!';
    errorDiv.style.display = 'block';
    return;
  }

  try {
    const response = await fetch('/api/download', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error);

    document.getElementById('title').textContent = data.title;
    document.getElementById('author').textContent = data.author;
    document.getElementById('previewVideo').src = data.videoUrl;

    document.getElementById('btnVideo').onclick = () => {
      downloadFile(data.videoUrl, `tiktok-${Date.now()}.mp4`);
    };

    if (data.audioUrl) {
      document.getElementById('btnAudio').onclick = () => {
        window.open(data.audioUrl, '_blank');
      };
    }

    loadingDiv.style.display = 'none';
    resultDiv.style.display = 'block';
  } catch (err) {
    loadingDiv.style.display = 'none';
    errorDiv.textContent = `❌ ${err.message}`;
    errorDiv.style.display = 'block';
  }
});