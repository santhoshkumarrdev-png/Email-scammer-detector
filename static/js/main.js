// DOM Elements
const textInput = document.getElementById('textInput');
const charCount = document.getElementById('charCount');
const analyzeTextBtn = document.getElementById('analyzeTextBtn');
const uploadBox = document.getElementById('uploadBox');
const imageInput = document.getElementById('imageInput');
const fileInfo = document.getElementById('fileInfo');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const imagePreview = document.getElementById('imagePreview');
const themeToggle = document.getElementById('themeToggle');

// Character count listener
if (textInput) {
    textInput.addEventListener('input', function() {
        charCount.textContent = this.value.length;
        analyzeTextBtn.disabled = this.value.length < 10;
    });
}

// Theme toggle
if (themeToggle) {
    themeToggle.addEventListener('click', function() {
        document.body.classList.toggle('dark-mode');
        this.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
        localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
    });

    // Load saved theme
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    }
}

// File upload handling
if (uploadBox) {
    uploadBox.addEventListener('click', () => {
        imageInput.click();
    });

    // Drag and drop
    uploadBox.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadBox.style.borderColor = '#3498db';
        uploadBox.style.backgroundColor = 'rgba(52, 152, 219, 0.1)';
    });

    uploadBox.addEventListener('dragleave', () => {
        uploadBox.style.borderColor = '#ddd';
        uploadBox.style.backgroundColor = 'transparent';
    });

    uploadBox.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadBox.style.borderColor = '#ddd';
        uploadBox.style.backgroundColor = 'transparent';

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            imageInput.files = files;
            handleFileSelect({ target: { files: files } });
        }
    });
}

if (imageInput) {
    imageInput.addEventListener('change', handleFileSelect);
}

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        // Check file size (16MB limit)
        if (file.size > 16 * 1024 * 1024) {
            alert('File is too large. Maximum 16MB allowed.');
            return;
        }

        // Check file type
        const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/bmp'];
        if (!validTypes.includes(file.type)) {
            alert('Invalid file type. Please upload PNG, JPG, JPEG, GIF, or BMP.');
            return;
        }

        // Display file info
        fileName.textContent = file.name;
        fileSize.textContent = (file.size / 1024).toFixed(2) + ' KB';
        fileInfo.style.display = 'block';

        // Show preview
        const reader = new FileReader();
        reader.onload = (event) => {
            imagePreview.src = event.target.result;
            imagePreview.style.display = 'block';
            imagePreview.style.maxWidth = '300px';
            imagePreview.style.marginTop = '10px';
            imagePreview.style.borderRadius = '8px';
        };
        reader.readAsDataURL(file);
    }
}

// Modal functions
function showWordInfo(word) {
    const modal = document.getElementById('wordModal');
    const modalWord = document.getElementById('modalWord');
    const modalInfo = document.getElementById('modalInfo');

    modalWord.textContent = word;
    modalInfo.textContent = 'This word is commonly found in scam messages.';

    if (modal) {
        modal.style.display = 'flex';
    }
}

function closeModal() {
    const modal = document.getElementById('wordModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    const modal = document.getElementById('wordModal');
    if (modal && e.target === modal) {
        modal.style.display = 'none';
    }
});

// Initialize animations for progress ring
function updateProgressRing() {
    const rings = document.querySelectorAll('.progress-ring-circle');
    rings.forEach(ring => {
        const radius = ring.r.baseVal.value;
        const circumference = radius * 2 * Math.PI;
        ring.style.strokeDasharray = circumference + ' ' + circumference;
        ring.style.strokeDashoffset = circumference;

        // Get risk score from badge
        const badge = document.querySelector('.risk-badge');
        if (badge) {
            const text = badge.textContent;
            const scoreMatch = text.match(/(\d+)%/);
            if (scoreMatch) {
                const score = parseInt(scoreMatch[1]);
                const offset = circumference - (score / 100) * circumference;
                ring.style.strokeDashoffset = offset;
                ring.style.transition = 'stroke-dashoffset 0.35s';

                // Color based on risk
                if (badge.classList.contains('danger')) {
                    ring.style.stroke = '#ef4444';
                } else if (badge.classList.contains('warning')) {
                    ring.style.stroke = '#f59e0b';
                } else {
                    ring.style.stroke = '#10b981';
                }
            }
        }
    });
}

// Run on page load
document.addEventListener('DOMContentLoaded', () => {
    updateProgressRing();
});

// Highlight suspicious words in result page
function highlightSuspiciousWords() {
    const highlights = document.querySelectorAll('.highlight-scam');
    highlights.forEach(highlight => {
        highlight.addEventListener('click', function() {
            showWordInfo(this.textContent);
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    highlightSuspiciousWords();
});
