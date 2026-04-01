import re
import json
from collections import Counter

class ScamAnalyzer:
    def __init__(self, patterns_file='scam_patterns.json'):
        self.patterns = self.load_patterns(patterns_file)
        
    def load_patterns(self, filename):
        try:
            with open(filename, 'r', encoding='utf-8') as f:
                return json.load(f)
        except:
            return {"patterns": {}}
    
    def analyze(self, text):
        """Main analysis function"""
        if not text or len(text.strip()) < 10:
            return self.get_error("Text too short for analysis")
        
        results = {
            'original_text': text,
            'risk_score': 0,
            'risk_level': 'LOW',
            'risk_color': 'success',
            'detected_patterns': [],
            'suspicious_words': [],
            'word_positions': [],
            'statistics': {},
            'recommendations': [],
            'safety_tips': self.patterns.get('safety_tips', [])
        }
        
        text_lower = text.lower()
        total_weight = 0
        max_weight = 0
        
        # Check each pattern
        for pattern_id, pattern_data in self.patterns['patterns'].items():
            weight = pattern_data.get('weight', 10)
            max_weight += weight
            
            matches = self.find_matches(text_lower, pattern_data['keywords'])
            
            if matches:
                total_weight += weight
                results['detected_patterns'].append({
                    'category': pattern_data['category'],
                    'icon': pattern_data['icon'],
                    'color': pattern_data['color'],
                    'description': pattern_data['description'],
                    'matches': matches,
                    'count': len(matches),
                    'weight': weight
                })
                
                # Add to suspicious words
                for match in matches:
                    if match not in results['suspicious_words']:
                        results['suspicious_words'].append(match)
        
        # Calculate risk score (0-100)
        if max_weight > 0:
            results['risk_score'] = min(100, int((total_weight / max_weight) * 100))
        
        # Determine risk level
        if results['risk_score'] >= 70:
            results['risk_level'] = 'HIGH'
            results['risk_color'] = 'danger'
        elif results['risk_score'] >= 40:
            results['risk_level'] = 'MEDIUM'
            results['risk_color'] = 'warning'
        
        # Calculate statistics
        results['statistics'] = {
            'total_patterns': len(results['detected_patterns']),
            'unique_keywords': len(results['suspicious_words']),
            'sentence_count': len(re.split(r'[.!?]+', text)),
            'exclamation_count': text.count('!'),
            'question_count': text.count('?'),
            'caps_percentage': self.caps_percentage(text)
        }
        
        # Generate highlighted HTML
        results['highlighted_html'] = self.highlight_text(text, results['suspicious_words'])
        
        # Generate recommendations
        results['recommendations'] = self.generate_recommendations(results['risk_level'])
        
        return results
    
    def find_matches(self, text_lower, keywords):
        """Find keyword matches in text"""
        matches = []
        for keyword in keywords:
            pattern = r'\b' + re.escape(keyword.lower()) + r'\b'
            if re.search(pattern, text_lower):
                matches.append(keyword)
        return matches
    
    def caps_percentage(self, text):
        """Calculate percentage of capital letters"""
        if not text:
            return 0
        caps = sum(1 for c in text if c.isupper())
        letters = sum(1 for c in text if c.isalpha())
        return int((caps / letters * 100)) if letters > 0 else 0
    
    def highlight_text(self, text, suspicious_words):
        """Generate HTML with highlighted suspicious words"""
        if not suspicious_words:
            return text
        
        highlighted = text
        for word in suspicious_words:
            # Case-insensitive replacement with highlight span
            pattern = re.compile(re.escape(word), re.IGNORECASE)
            highlighted = pattern.sub(
                f'<span class="highlight-scam" onclick="showWordInfo(\'{word}\')" title="Click for details">{word}</span>',
                highlighted
            )
        
        return highlighted
    
    def generate_recommendations(self, risk_level):
        """Generate recommendations based on risk level"""
        if risk_level == 'HIGH':
            return [
                "🚨 DO NOT RESPOND to this message",
                "🔒 Do not click any links or download attachments",
                "📞 Verify the sender through official channels",
                "🚫 Never send money or personal information",
                "📱 Block and report the sender",
                "⚠️ This is likely a scam attempt"
            ]
        elif risk_level == 'MEDIUM':
            return [
                "⚠️ Exercise caution with this message",
                "🔍 Verify the source independently",
                "📧 Check for grammatical errors",
                "🛡️ Don't share personal information",
                "💭 Trust your instincts - if unsure, delete"
            ]
        else:
            return [
                "✅ Message appears legitimate",
                "👀 Still verify unexpected requests",
                "🔐 Practice general online safety",
                "📱 Stay vigilant against new scams"
            ]
    
    def get_error(self, message):
        """Return error response"""
        return {
            'error': True,
            'message': message,
            'risk_level': 'ERROR',
            'risk_color': 'secondary'
        }
    