from models.nlp_pipeline import NLPPipeline
from pymongo import MongoClient
from config import Config

class RedditService:
    def __init__(self):
        self.nlp = NLPPipeline()
        self.db = MongoClient(Config.MONGO_URI).reddit_analysis
    
    def analyze_submissions(self, submissions):
        """Analyze Reddit submissions with NLP pipeline."""
        texts = [sub['text'] for sub in submissions if sub['text']]
        
        # Perform analyses
        sentiments = self.nlp.analyze_sentiment(texts)
        topics, topic_info = self.nlp.extract_topics(texts)
        summaries = [self.nlp.generate_summary(text) for text in texts]
        
        # Store results
        analysis_results = []
        for i, submission in enumerate(submissions):
            if submission['text']:
                result = {
                    'submission_id': submission.get('id'),
                    'sentiment': sentiments[i],
                    'topic': topics[i],
                    'summary': summaries[i]
                }
                analysis_results.append(result)
                
                # Store in MongoDB
                self.db.analyses.insert_one(result)
        
        return analysis_results