import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # Reddit API Configuration
    REDDIT_CLIENT_ID = os.getenv('REDDIT_CLIENT_ID')
    REDDIT_CLIENT_SECRET = os.getenv('REDDIT_CLIENT_SECRET')
    REDDIT_USER_AGENT = os.getenv('REDDIT_USER_AGENT', 'RedditAnalysisDashboard/1.0')
    REDDIT_USERNAME = os.getenv('REDDIT_USERNAME')
    REDDIT_PASSWORD = os.getenv('REDDIT_PASSWORD')
    
    # API Configuration
    MAX_SUBMISSIONS = 25  # Maximum number of submissions to fetch
    CACHE_DURATION = 3600  # Cache duration in seconds (1 hour)
    
    @staticmethod
    def validate_config():
        required_vars = ['REDDIT_CLIENT_ID', 'REDDIT_CLIENT_SECRET']
        missing = [var for var in required_vars if not getattr(Config, var)]
        if missing:
            raise ValueError(f"Missing required environment variables: {', '.join(missing)}")