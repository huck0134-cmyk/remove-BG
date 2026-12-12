import { removeBackground } from 'https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.4.5/+esm';

// DOM Elements
const uploadSection = document.getElementById('uploadSection');
const loaderSection = document.getElementById('loaderSection');
const editorSection = document.getElementById('editorSection');

const dropZone = document.getElementById('dropZone');
const imageInput = document.getElementById('imageInput');
const uploadTriggerBtn = document.getElementById('uploadTriggerBtn');
const newUploadBtn = document.getElementById('newUploadBtn');
const resetLogo = document.getElementById('resetLogo');

const progressBar = document.getElementById('progressBar');
const loaderTitle = document.getElementById('loaderTitle');

const previewCanvas = document.getElementById('previewCanvas');
const ctx = previewCanvas.getContext('2d');
const originalCompareImg = document.getElementById('originalCompareImg');
const toggleCompareBtn = document.getElementById('toggleCompareBtn');
const downloadBtn = document.getElementById('downloadBtn');
const imageDimensions = document.getElementById('imageDimensions');

// Background Controls
const tabBtns = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');
const setTransparentBtn = document.getElementById('setTransparentBtn');
const customColorPicker = document.getElementById('customColorPicker');
const colorHexLabel = document.getElementById('colorHexLabel');
const colorSwatchesContainer = document.getElementById('colorSwatches');
const gradientSwatchesContainer = document.getElementById('gradientSwatches');

const bgImageInput = document.getElementById('bgImageInput');
const uploadBgBtn = document.getElementById('uploadBgBtn');
const bgBlurControl = document.getElementById('bgBlurControl');
const bgBlurRange = document.getElementById('bgBlurRange');
const blurValueText = document.getElementById('blurValueText');

// App State
let foregroundImage = null; // HTMLImageElement of transparent subject
let originalImageURL = null;
let bgState = {
  type: 'transparent', // 'transparent' | 'color' | 'gradient' | 'image'
  color: '#ffffff',
  gradient: ['#4f46e5', '#ec4899'],
  bgImage: null,
  blur: 0
};

// Preset Solid Colors
const presetColors = [
  '#ffffff', '#000000', '#ef4444', '#f97316', '#eab308',
  '#22c55e', '#06b6d4', '#3b82f6', '#6366f1', '#a855f7',
  '#ec4899', '#f43f5e', '#fde047', '#bbf7d0', '#bae6fd'
];

// Preset Gradients
const presetGradients = [
  ['#4f46e5', '#06b6d4'],
  ['#ec4899', '#f59e0b'],
  ['#10b981', '#3b82f6'],
  ['#8b5cf6', '#ec4899'],
  ['#0f172a', '#334155'],
  ['#ff512f', '#dd2476'],
  ['#11998e', '#38ef7d'],
  ['#fc466b', '#3f5efb'],
  ['#f7971e', '#ffd200'],
  ['#00c6ff', '#0072ff']
];

// Initialize Swatches
function initSwatches() {
  presetColors.forEach((hex) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-item';
    btn.style.backgroundColor = hex;
    btn.title = hex;
    btn.addEventListener('click', () => {
      clearActiveSwatches();
      btn.classList.add('active-swatch');
      bgState.type = 'color';
      bgState.color = hex;
      customColorPicker.value = hex;
      colorHexLabel.textContent = hex.toUpperCase();
      renderCanvas();
    });
    colorSwatchesContainer.appendChild(btn);
  });

  presetGradients.forEach((pair) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-item';
    btn.style.background = `linear-gradient(135deg, ${pair[0]}, ${pair[1]})`;
    btn.addEventListener('click', () => {
      clearActiveSwatches();
      btn.classList.add('active-swatch');
      bgState.type = 'gradient';
      bgState.gradient = pair;
      renderCanvas();
    });
    gradientSwatchesContainer.appendChild(btn);
  });
}

function clearActiveSwatches() {
  document.querySelectorAll('.swatch-item').forEach((el) => el.classList.remove('active-swatch'));
  setTransparentBtn.classList.remove('selected-option');
}

// Upload Triggers
uploadTriggerBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  imageInput.click();
});

dropZone.addEventListener('click', () => {
  imageInput.click();
});

newUploadBtn.addEventListener('click', () => {
  imageInput.value = '';
  imageInput.click();
});

resetLogo.addEventListener('click', (e) => {
  e.preventDefault();
  editorSection.classList.add('hidden');
  loaderSection.classList.add('hidden');
  uploadSection.classList.remove('hidden');
});

// Drag and Drop Support
dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', () => {
  dropZone.classList.remove('drag-over');
});

dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('drag-over');
  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
    processImageFile(e.dataTransfer.files[0]);
  }
});

imageInput.addEventListener('change', (e) => {
  if (e.target.files && e.target.files[0]) {
    processImageFile(e.target.files[0]);
  }
});

// Main Automatic Background Removal Flow
async function processImageFile(file) {
  if (!file.type.startsWith('image/')) {
    alert('Please upload a valid image file (JPG, PNG, or WEBP).');
    return;
  }

  // Show loader
  uploadSection.classList.add('hidden');
  editorSection.classList.add('hidden');
  loaderSection.classList.remove('hidden');
  progressBar.style.width = '20%';
  loaderTitle.textContent = 'Removing Background Automatically...';

  // Store original image for comparison
  if (originalImageURL) URL.revokeObjectURL(originalImageURL);
  originalImageURL = URL.createObjectURL(file);
  originalCompareImg.src = originalImageURL;

  try {
    // Run client-side AI background removal
    const resultBlob = await removeBackground(file, {
      progress: (key, current, total) => {
        if (total > 0) {
          const percent = Math.min(95, Math.max(20, Math.round((current / total) * 100)));
          progressBar.style.width = `${percent}%`;
        }
      }
    });

    progressBar.style.width = '100%';

    const resultURL = URL.createObjectURL(resultBlob);
    const img = new Image();
    img.onload = () => {
      foregroundImage = img;
      // Reset background to transparent by default so user can download transparent right away
      bgState.type = 'transparent';
      clearActiveSwatches();
      setTransparentBtn.classList.add('selected-option');
      activateTab('transparent');

      // Setup canvas dimensions
      previewCanvas.width = img.naturalWidth;
      previewCanvas.height = img.naturalHeight;
      imageDimensions.textContent = `${img.naturalWidth} × ${img.naturalHeight} px`;

      renderCanvas();

      loaderSection.classList.add('hidden');
      editorSection.classList.remove('hidden');
    };
    img.src = resultURL;
  } catch (error) {
    console.error('Background removal failed:', error);
    alert('Something went wrong while removing the background. Please try another photo or check your internet connection for first-time model load.');
    loaderSection.classList.add('hidden');
    uploadSection.classList.remove('hidden');
  }
}

// Render Foreground + Selected Background on Canvas
function renderCanvas() {
  if (!foregroundImage) return;

  const w = previewCanvas.width;
  const h = previewCanvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.save();

  if (bgState.type === 'color') {
    ctx.fillStyle = bgState.color;
    ctx.fillRect(0, 0, w, h);
  } else if (bgState.type === 'gradient') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, bgState.gradient[0]);
    grad.addColorStop(1, bgState.gradient[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (bgState.type === 'image' && bgState.bgImage) {
    if (bgState.blur > 0) {
      ctx.filter = `blur(${bgState.blur}px)`;
    }
    drawImageCover(ctx, bgState.bgImage, 0, 0, w, h);
    ctx.filter = 'none';
  }

  ctx.restore();

  // Draw transparent subject on top
  ctx.drawImage(foregroundImage, 0, 0, w, h);
}

// Helper: Cover fit for custom background photo
function drawImageCover(context, img, x, y, w, h) {
  const imgRatio = img.width / img.height;
  const canvasRatio = w / h;
  let drawWidth, drawHeight, offsetX, offsetY;

  if (imgRatio > canvasRatio) {
    drawHeight = h;
    drawWidth = img.width * (h / img.height);
    offsetX = (w - drawWidth) / 2;
    offsetY = 0;
  } else {
    drawWidth = w;
    drawHeight = img.height * (w / img.width);
    offsetX = 0;
    offsetY = (h - drawHeight) / 2;
  }

  context.drawImage(img, x + offsetX, y + offsetY, drawWidth, drawHeight);
}

// Tabs Navigation
function activateTab(tabName) {
  tabBtns.forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === tabName);
  });
  tabPanels.forEach((panel) => {
    panel.classList.toggle('active', panel.id === `tab-${tabName}`);
  });
}

tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    activateTab(btn.dataset.tab);
  });
});

// Transparent Option Click
setTransparentBtn.addEventListener('click', () => {
  clearActiveSwatches();
  setTransparentBtn.classList.add('selected-option');
  bgState.type = 'transparent';
  renderCanvas();
});

// Custom Color Picker
customColorPicker.addEventListener('input', (e) => {
  clearActiveSwatches();
  const hex = e.target.value;
  colorHexLabel.textContent = hex.toUpperCase();
  bgState.type = 'color';
  bgState.color = hex;
  renderCanvas();
});

// Custom Background Image Upload
uploadBgBtn.addEventListener('click', () => {
  bgImageInput.click();
});

bgImageInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    const bgImg = new Image();
    bgImg.onload = () => {
      clearActiveSwatches();
      bgState.type = 'image';
      bgState.bgImage = bgImg;
      bgBlurControl.classList.remove('hidden');
      renderCanvas();
    };
    bgImg.src = event.target.result;
  };
  reader.readAsDataURL(file);
});

// Blur Slider for Custom Background Image
bgBlurRange.addEventListener('input', (e) => {
  const val = Number(e.target.value);
  bgState.blur = val;
  blurValueText.textContent = `${val}px`;
  renderCanvas();
});

// Hold to Compare Original Image
const showOriginal = () => originalCompareImg.classList.remove('hidden');
const hideOriginal = () => originalCompareImg.classList.add('hidden');

toggleCompareBtn.addEventListener('mousedown', showOriginal);
toggleCompareBtn.addEventListener('mouseup', hideOriginal);
toggleCompareBtn.addEventListener('mouseleave', hideOriginal);
toggleCompareBtn.addEventListener('touchstart', (e) => {
  e.preventDefault();
  showOriginal();
});
toggleCompareBtn.addEventListener('touchend', hideOriginal);

// Download Edited / Transparent PNG
downloadBtn.addEventListener('click', () => {
  if (!foregroundImage) return;

  const link = document.createElement('a');
  const suffix = bgState.type === 'transparent' ? 'no-bg' : 'edited-bg';
  link.download = `change-bg-${suffix}-${Date.now()}.png`;
  link.href = previewCanvas.toDataURL('image/png');
  link.click();
});

// Initialize
initSwatches();
