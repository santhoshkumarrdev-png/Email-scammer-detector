// Theme Toggle
document.addEventListener('DOMContentLoaded', function() {
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;
    
    // Check for saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        body.classList.add('light-mode');
        themeToggle.innerHTML = '🌞';
    }
    
    themeToggle.addEventListener('click', function() {
        body.classList.toggle('light-mode');
        
        if (body.classList.contains('light-mode')) {
            localStorage.setItem('theme', 'light');
            themeToggle.innerHTML = '🌞';
        } else {
            localStorage.setItem('theme', 'dark');
            themeToggle.innerHTML = '🌙';
        }
        
        // Show toast notification
        showToast(`Switched to ${body.classList.contains('light-mode') ? 'Light' : 'Dark'} mode`);
    });
});

// Image Upload Handling
function setupImageUpload() {
    const uploadBox = document.getElementById('uploadBox');
    const imageInput = document.getElementById('imageInput');
    const fileInfo = document.getElementById('fileInfo');
    const preview = document.getElementById('imagePreview');
    const uploadForm = document.getElementById('uploadForm');
    
    if (!uploadBox) return;
    
    // Click to upload
    uploadBox.addEventListener('click', () => {
        imageInput.click();
    });
    
    // Drag and drop
    uploadBox.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadBox.style.borderColor = 'var(--primary)';
        uploadBox.style.background = 'rgba(102, 126, 234, 0.1)';
    });
    
    uploadBox.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadBox.style.borderColor = '';
        uploadBox.style.background = '';
    });
    
    uploadBox.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadBox.style.borderColor = '';
        uploadBox.style.background = '';
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            imageInput.files = files;
            handleFileSelect(files[0]);
        }
    });
    
    // File selection
    imageInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileSelect(e.target.files[0]);
        }
    });
    
    function handleFileSelect(file) {
        // Check file type
        const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/bmp'];
        if (!validTypes.includes(file.type)) {
            showToast('❌ Please upload a valid image file (PNG, JPG, JPEG)', 5000);
            imageInput.value = '';
            return;
        }
        
        // Check file size (16MB max)
        if (file.size > 16 * 1024 * 1024) {
            showToast('❌ File too large. Maximum size is 16MB', 5000);
            imageInput.value = '';
            return;
        }
        
        // Show file info
        fileInfo.classList.add('active');
        document.getElementById('fileName').textContent = file.name;
        document.getElementById('fileSize').textContent = (file.size / 1024).toFixed(2) + ' KB';
        
        // Show preview
        const reader = new FileReader();
        reader.onload = (e) => {
            preview.src = e.target.result;
            preview.style.display = 'block';
        };
        reader.readAsDataURL(file);
        
        // Auto submit form
        setTimeout(() => {
            uploadForm.submit();
        }, 500);
    }
}

// Text Input Handling
function setupTextInput() {
    const textarea = document.getElementById('textInput');
    const charCount = document.getElementById('charCount');
    const analyzeBtn = document.getElementById('analyzeTextBtn');
    
    if (!textarea) return;
    
    textarea.addEventListener('input', function() {
        const count = this.value.length;
        charCount.textContent = count;
        
        if (count > 0) {
            analyzeBtn.disabled = true;
        } else {
            analyzeBtn.disabled = true;
        }
    });
}

// Word Info Modal
function showWordInfo(word) {
    const modal = document.getElementById('wordModal');
    const wordDisplay = document.getElementById('modalWord');
    const infoDisplay = document.getElementById('modalInfo');
    
    wordDisplay.textContent = `"${word}"`;
    
    // Get word info from patterns
    fetch('/api/word-info', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ word: word })
    })
    .then(response => response.json())
    .then(data => {
        if (data.found) {
            infoDisplay.innerHTML = `
                <strong>Category:</strong> ${data.category}<br>
                <strong>Why it's suspicious:</strong> ${data.reason}<br>
                <strong>Risk weight:</strong> ${data.weight}/100
            `;
        } else {
            infoDisplay.innerHTML = 'This word is commonly associated with scams. Be cautious!';
        }
    })
    .catch(() => {
        infoDisplay.innerHTML = 'This word appears in our scam database. Exercise caution.';
    });
    
    modal.classList.add('active');
}

// Close modal
function closeModal() {
    document.getElementById('wordModal').classList.remove('active');
}

// Click outside modal to close
window.addEventListener('click', (e) => {
    const modal = document.getElementById('wordModal');
    if (e.target === modal) {
        closeModal();
    }
});

// Toast notifications
function showToast(message, duration = 3000) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, duration);
}

// Copy results to clipboard
function copyResults() {
    const results = document.getElementById('highlightedText').innerText;
    navigator.clipboard.writeText(results).then(() => {
        showToast('✅ Results copied to clipboard!');
    });
}

// Download report
function downloadReport() {
    const results = document.getElementById('highlightedText').innerText;
    const riskLevel = document.querySelector('.risk-badge')?.textContent || 'Unknown';
    
    const report = `
AI SCAM DETECTOR REPORT
Generated: ${new Date().toLocaleString()}
Risk Level: ${riskLevel}

ANALYZED TEXT:
${results}

This report was generated by AI Scam Detector. Always verify independently.
    `;
    
    const blob = new Blob([report], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scam-report-${Date.now()}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    showToast('📄 Report downloaded!');
}

// Share results
function shareResults() {
    if (navigator.share) {
        navigator.share({
            title: 'AI Scam Detector Results',
            text: `Risk Level: ${document.querySelector('.risk-badge')?.textContent || 'Unknown'}`,
            url: window.location.href
        });
    } else {
        copyResults();
    }
}

// Animate progress ring
function animateProgressRing(score) {
    const circle = document.querySelector('.progress-ring-circle');
    if (!circle) return;
    
    const radius = circle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    circle.style.strokeDashoffset = circumference;
    
    const offset = circumference - (score / 100) * circumference;
    circle.style.strokeDashoffset = offset;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    setupImageUpload();
    setupTextInput();
    
    // Animate progress ring on results page
    const scoreElement = document.querySelector('.risk-score');
    if (scoreElement) {
        const score = parseInt(scoreElement.textContent);
        animateProgressRing(score);
    }
    
    // Add animation to pattern cards
    const patternCards = document.querySelectorAll('.pattern-card');
    patternCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
    });
});