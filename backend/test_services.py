from src.services.reddit_service import RedditService
from src.services.nlp_service import NLPService
from src.config import Config

def test_services():
    try:
        # Test Reddit Service
        reddit = RedditService()
        submissions = reddit.search_reddit(
            query="python programming",
            limit=5
        )
        print(f"Found {len(submissions)} submissions")

        # Test NLP Service
        nlp = NLPService()
        analysis = nlp.analyze_submissions(submissions, "python programming")
        print("Analysis type:", analysis.get('content_type'))
        print("Analysis completed successfully")

    except Exception as e:
        print(f"Error during testing: {str(e)}")

if __name__ == "__main__":
    test_services()