from models.nlp_pipeline import NLPPipeline
from typing import List, Dict, Any
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

class NLPService:
    def __init__(self):
        """Initialize NLP service with our pipeline."""
        try:
            self.pipeline = NLPPipeline()
            logger.info("NLP Pipeline initialized successfully")
        except Exception as e:
            logger.error(f"Error initializing NLP Pipeline: {str(e)}")
            raise

    def analyze_submissions(self, submissions: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Analyze Reddit submissions using our NLP pipeline.
        
        Args:
            submissions: List of Reddit submission dictionaries
            
        Returns:
            Dictionary containing all analysis results
        """
        try:
            # Extract text content from submissions
            texts = [
                f"{sub['title']} {sub['text']}"
                for sub in submissions
                if sub['title'] or sub['text']
            ]
            
            if not texts:
                return {
                    'sentiment': None,
                    'topics': None,
                    'keywords': None,
                    'summary': None,
                    'metadata': {
                        'analyzed_submissions': 0,
                        'total_submissions': len(submissions),
                        'timestamp': datetime.now().isoformat()
                    }
                }

            # Perform all analyses
            sentiment_results = self.pipeline.analyze_sentiment(texts)
            topics, topic_distribution = self.pipeline.extract_topics(texts)
            
            # Get keywords from combined text for overall discussion themes
            combined_text = " ".join(texts)
            keywords = self.pipeline.extract_keywords(combined_text, top_n=15)
            
            # Generate overall summary
            summary = self.pipeline.generate_summary(
                combined_text,
                max_length=200
            )

            # Compile results
            analysis_results = {
                'sentiment': sentiment_results,
                'topics': {
                    'topics': topics,
                    'distribution': topic_distribution
                },
                'keywords': keywords,
                'summary': summary,
                'metadata': {
                    'analyzed_submissions': len(texts),
                    'total_submissions': len(submissions),
                    'timestamp': datetime.now().isoformat()
                }
            }

            # Add individual submission analysis
            for i, submission in enumerate(submissions):
                if submission.get('text'):
                    submission['analysis'] = {
                        'sentiment': sentiment_results['individual_results'][i],
                        'keywords': self.pipeline.extract_keywords(
                            submission['text'],
                            top_n=5
                        )
                    }

            return analysis_results

        except Exception as e:
            logger.error(f"Error in analyze_submissions: {str(e)}")
            raise Exception(f"Analysis failed: {str(e)}")

    def analyze_single_submission(self, submission: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analyze a single Reddit submission.
        Useful for real-time analysis of new submissions.
        """
        try:
            text = f"{submission['title']} {submission['text']}"
            
            return {
                'sentiment': self.pipeline.analyze_sentiment([text])['individual_results'][0],
                'keywords': self.pipeline.extract_keywords(text, top_n=5),
                'summary': self.pipeline.generate_summary(text, max_length=100)
            }
        except Exception as e:
            logger.error(f"Error in analyze_single_submission: {str(e)}")
            raise Exception(f"Analysis failed: {str(e)}")