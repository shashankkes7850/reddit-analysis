from flask import Flask, request, jsonify
from flask_cors import CORS
from services.reddit_service import RedditService
from services.nlp_service import NLPService
from config import Config
import time
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Initialize services
try:
    logger.info("Initializing services...")
    Config.validate_config()
    reddit_service = RedditService()
    nlp_service = NLPService()
    logger.info("Services initialized successfully")
except Exception as e:
    logger.error(f"Error initializing services: {str(e)}")
    exit(1)

@app.route('/api/test', methods=['GET'])
def test_endpoint():
    """Test endpoint to verify API is working."""
    return jsonify({
        'status': 'success',
        'message': 'Backend is working!'
    })

@app.route('/api/analyze', methods=['POST'])
def analyze_reddit():
    """
    Main endpoint for Reddit content analysis.
    Expects JSON with:
    - query: search term (required)
    - subreddit: specific subreddit to search (optional)
    - limit: maximum number of posts to analyze (optional)
    """
    try:
        start_time = time.time()
        data = request.get_json()
        
        # Validate input
        query = data.get('query')
        subreddit = data.get('subreddit')
        limit = data.get('limit', Config.MAX_SUBMISSIONS)
        
        if not query:
            return jsonify({
                'success': False,
                'error': 'Query is required'
            }), 400
            
        logger.info(f"Processing analysis request for query: {query}, subreddit: {subreddit}")
        
        # Fetch submissions
        submissions = reddit_service.search_reddit(query, subreddit, limit)
        
        if not submissions:
            return jsonify({
                'success': True,
                'data': {
                    'submissions': [],
                    'analysis': None,
                    'message': 'No submissions found'
                }
            })
        
        # Perform analysis
        analysis_results = nlp_service.analyze_submissions(submissions)
        
        processing_time = time.time() - start_time
        logger.info(f"Analysis completed in {processing_time:.2f} seconds")
        
        return jsonify({
            'success': True,
            'data': {
                'submissions': submissions,
                'analysis': analysis_results,
                'metadata': {
                    'query': query,
                    'subreddit': subreddit,
                    'timestamp': time.time(),
                    'processing_time': processing_time,
                    'submission_count': len(submissions)
                }
            }
        })
        
    except Exception as e:
        logger.error(f"Error processing request: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.errorhandler(404)
def not_found(e):
    return jsonify({'error': 'Not found'}), 404

@app.errorhandler(500)
def server_error(e):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    logger.info("Starting Flask server...")
    app.run(debug=True)