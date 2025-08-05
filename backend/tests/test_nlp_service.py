import sys
import os

# Add the project root directory to Python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.services.nlp_service import NLPService
import time
import json

def print_section(title):
    print("\n" + "="*50)
    print(title)
    print("="*50)

def test_nlp_service():
    print_section("Starting NLP Service Tests")
    
    # Extended sample Reddit data
    sample_submissions = [
        {
            'title': 'I love this new Python library! It makes coding so much easier',
            'text': 'After using this library for a week, I can say it has improved my productivity significantly. The documentation is great and the community is very helpful.'
        },
        {
            'title': 'Having issues with the latest update',
            'text': 'The new version is causing crashes and is very slow. Anyone else experiencing these problems? This is really frustrating.'
        },
        {
            'title': 'Neutral review of the framework',
            'text': 'Here are my observations after using it for a month. There are both good and bad aspects. The performance is decent but there is room for improvement.'
        },
        {
            'title': 'Great features in the new release',
            'text': 'The latest version includes amazing improvements to performance and usability. The new API is much cleaner and easier to use.'
        },
        {
            'title': 'Need help with installation',
            'text': 'Getting some errors during setup. Has anyone encountered these installation issues? The documentation is not clear about the dependencies.'
        }
    ]

    try:
        # Initialize NLP Service
        print("Initializing NLP Service...")
        start_time = time.time()
        nlp_service = NLPService()
        print(f"Initialization took {time.time() - start_time:.2f} seconds")

        # Test text preprocessing
        print_section("Testing Text Preprocessing")
        sample_text = "Check out this cool library at https://example.com! It's AMAZING... #python #coding"
        processed_text = nlp_service.preprocess_text(sample_text)
        print(f"Original text: {sample_text}")
        print(f"Processed text: {processed_text}")

        # Test sentiment analysis
        print_section("Testing Sentiment Analysis")
        texts = [f"{sub['title']} {sub['text']}" for sub in sample_submissions]
        sentiment_results = nlp_service.analyze_sentiment(texts)
        print(json.dumps(sentiment_results, indent=2))

        # Test topic modeling
        print_section("Testing Topic Modeling")
        topic_results = nlp_service.extract_topics(texts)
        print(json.dumps(topic_results, indent=2))

        # Test keyword extraction
        print_section("Testing Keyword Extraction")
        keyword_results = nlp_service.extract_keywords(texts)
        print(json.dumps(keyword_results, indent=2))

        # Test summarization
        print_section("Testing Summarization")
        summary = nlp_service.generate_summary(texts)
        print("Summary:", summary)

        # Test full submission analysis
        print_section("Testing Full Submission Analysis")
        start_time = time.time()
        full_analysis = nlp_service.analyze_submissions(sample_submissions)
        analysis_time = time.time() - start_time
        print(f"Full analysis took {analysis_time:.2f} seconds")
        print(json.dumps(full_analysis, indent=2))

        print_section("All Tests Completed Successfully!")
        return True

    except Exception as e:
        print(f"\nError during testing: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    test_nlp_service()