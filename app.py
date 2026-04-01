from flask import Flask, render_template, request, jsonify, session
from werkzeug.utils import secure_filename
import os
import uuid
from ocr_helper import OCRextractor
from analyzer import ScamAnalyzer

app = Flask(__name__)
app.secret_key = 'your-secret-key-here-change-in-production'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size
app.config['UPLOAD_FOLDER'] = 'uploads'

# Create upload folder if it doesn't exist
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# Allowed file extensions
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp'}

# Initialize OCR and Analyzer
ocr = OCRextractor()
analyzer = ScamAnalyzer('scam_patterns.json')

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/')
def index():
    """Home page with upload form"""
    return render_template('index.html')

@app.route('/analyze', methods=['POST'])
def analyze():
    """Analyze text or image for scams"""
    
    # Case 1: Text input
    if 'text_input' in request.form and request.form['text_input'].strip():
        text = request.form['text_input']
        results = analyzer.analyze(text)
        
        if results.get('error'):
            return render_template('index.html', error=results['message'])
        
        return render_template('result.html', results=results, input_type='text')
    
    # Case 2: Image upload
    elif 'image_input' in request.files:
        file = request.files['image_input']
        
        if file.filename == '':
            return render_template('index.html', error='No file selected')
        
        if file and allowed_file(file.filename):
            # Generate unique filename
            filename = str(uuid.uuid4()) + '_' + secure_filename(file.filename)
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(filepath)
            
            # Extract text from image
            extracted_text = ocr.extract_text(filepath)
            
            # Clean up - remove file after processing
            os.remove(filepath)
            
            if extracted_text.startswith('Error'):
                return render_template('index.html', error=extracted_text)
            
            if not extracted_text.strip():
                return render_template('index.html', error='No text found in image')
            
            # Analyze extracted text
            results = analyzer.analyze(extracted_text)
            results['extracted_text'] = extracted_text
            
            return render_template('result.html', results=results, input_type='image')
        
        return render_template('index.html', error='Invalid file type. Please upload PNG, JPG, or JPEG')
    
    else:
        return render_template('index.html', error='Please enter text or upload an image')

@app.route('/api/analyze', methods=['POST'])
def api_analyze():
    """API endpoint for analysis"""
    data = request.get_json()
    
    if not data or 'text' not in data:
        return jsonify({'error': 'No text provided'}), 400
    
    results = analyzer.analyze(data['text'])
    return jsonify(results)

@app.route('/api/upload', methods=['POST'])
def api_upload():
    """API endpoint for image upload"""
    if 'image' not in request.files:
        return jsonify({'error': 'No image provided'}), 400
    
    file = request.files['image']
    
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if file and allowed_file(file.filename):
        filename = str(uuid.uuid4()) + '_' + secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        extracted_text = ocr.extract_text(filepath)
        os.remove(filepath)
        
        if extracted_text.startswith('Error'):
            return jsonify({'error': extracted_text}), 500
        
        results = analyzer.analyze(extracted_text)
        results['extracted_text'] = extracted_text
        
        return jsonify(results)
    
    return jsonify({'error': 'Invalid file type'}), 400

@app.route('/health')
def health():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'ocr_available': True})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)