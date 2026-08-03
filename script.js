const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const startButton = document.getElementById('startButton');
const captureButton = document.getElementById('captureButton');
const downloadButton = document.getElementById('downloadButton');
const result = document.getElementById('result');
let stream;

startButton.addEventListener('click', async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    video.srcObject = stream;
    captureButton.disabled = false;
    startButton.textContent = 'Camera Ready';
    startButton.disabled = true;
    result.textContent = 'Camera is ready. Click Capture to take a photo.';
  } catch (err) {
    result.textContent = 'Unable to open your camera. Please allow webcam access.';
    console.error(err);
  }
});

captureButton.addEventListener('click', () => {
  if (!stream) {
    result.textContent = 'Start the camera first.';
    return;
  }

  const width = video.videoWidth;
  const height = video.videoHeight;

  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  context.drawImage(video, 0, 0, width, height);

  const imageData = context.getImageData(0, 0, width, height);
  const score = estimateHappinessIndex(imageData.data);

  result.innerHTML = `
    <strong>Happiness index:</strong> ${score}/100<br>
    The image has been captured successfully.
  `;

  downloadButton.disabled = false;
});

downloadButton.addEventListener('click', () => {
  const dataUrl = canvas.toDataURL('image/jpeg');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = 'happiness_capture.jpg';
  link.click();
});

function estimateHappinessIndex(pixelData) {
  let totalBrightness = 0;
  let totalWarmth = 0;
  let count = 0;

  for (let i = 0; i < pixelData.length; i += 4) {
    const red = pixelData[i];
    const green = pixelData[i + 1];
    const blue = pixelData[i + 2];
    const brightness = (red + green + blue) / 3;
    const warmth = red - blue;

    totalBrightness += brightness;
    totalWarmth += warmth;
    count += 1;
  }

  const averageBrightness = totalBrightness / count;
  const averageWarmth = totalWarmth / count;

  let score = 50;
  score += (averageBrightness / 255) * 30;
  score += (averageWarmth / 255) * 20;
  score = Math.round(Math.max(0, Math.min(100, score)));

  return score;
}
