import pytesseract
from PIL import Image
import cv2
import numpy as np
import os
import re

class OCRextractor:
    """Extract text from images using Tesseract OCR"""
    
    def __init__(self):
        # Configure Tesseract path (change this based on your installation)
        # Windows example: r'C:\Program Files\Tesseract-OCR\tesseract.exe'
        # Mac: usually in PATH automatically
        # Linux: usually in PATH automatically
        if os.name == 'nt':  # Windows
            tesseract_path = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
            if os.path.exists(tesseract_path):
                pytesseract.pytesseract.tesseract_cmd = tesseract_path
    
    def preprocess_image(self, image_path):
        """Preprocess image for better OCR accuracy"""
        try:
            # Read image
            img = cv2.imread(image_path)
            
            # Convert to grayscale
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            
            # Apply threshold to get black and white image
            _, thresh = cv2.threshold(gray, 150, 255, cv2.THRESH_BINARY_INV)
            
            # Denoise
            denoised = cv2.medianBlur(thresh, 1)
            
            # Dilate to connect text
            kernel = np.ones((1, 1), np.uint8)
            dilated = cv2.dilate(denoised, kernel, iterations=1)
            
            return dilated
            
        except Exception as e:
            print(f"Image preprocessing error: {e}")
            return None
    
    def extract_text(self, image_path):
        """Extract text from image"""
        try:
            # Preprocess image
            processed = self.preprocess_image(image_path)
            
            if processed is not None:
                # Extract text with multiple configurations
                # Configuration for better text extraction
                custom_config = r'--oem 3 --psm 6 -c tessedit_char_whitelist=abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@.,!?$%&*()_-+=[]{}|:;"<>/~` '
                
                # Try with processed image
                text = pytesseract.image_to_string(processed, config=custom_config)
                
                # If text is empty, try original image
                if not text.strip():
                    text = pytesseract.image_to_string(Image.open(image_path))
                
                # Clean text
                text = self.clean_text(text)
                
                return text.strip()
            else:
                # Fallback to original image
                text = pytesseract.image_to_string(Image.open(image_path))
                return self.clean_text(text).strip()
                
        except Exception as e:
            print(f"OCR Error: {e}")
            return f"Error extracting text: {str(e)}"
    
    def clean_text(self, text):
        """Clean extracted text"""
        # Remove extra whitespace
        text = re.sub(r'\s+', ' ', text)
        
        # Remove special characters but keep basic punctuation
        text = re.sub(r'[^\w\s@.,!?$%&*()\-+=]', '', text)
        
        return text
    
    def extract_from_upload(self, file):
        """Extract text from uploaded file"""
        # Save temporarily
        temp_path = "temp_upload.jpg"
        file.save(temp_path)
        
        # Extract text
        text = self.extract_text(temp_path)
        
        # Clean up
        if os.path.exists(temp_path):
            os.remove(temp_path)
        
        return text