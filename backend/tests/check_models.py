import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification, pipeline
from bertopic import BERTopic
from keybert import KeyBERT
import spacy

def check_models():
    print("Checking required models and dependencies...")
    
    try:
        # Check CUDA availability
        print("\nGPU Status:")
        print(f"CUDA available: {torch.cuda.is_available()}")
        if torch.cuda.is_available():
            print(f"Current device: {torch.cuda.get_device_name(0)}")

        # Check sentiment model
        print("\nChecking sentiment analysis model...")
        model_name = "finiteautomata/bertweet-base-sentiment-analysis"
        tokenizer = AutoTokenizer.from_pretrained(model_name)
        model = AutoModelForSequenceClassification.from_pretrained(model_name)
        print("✓ Sentiment analysis model loaded successfully")

        # Check summarization model
        print("\nChecking summarization model...")
        summarizer = pipeline("summarization", model="facebook/bart-large-cnn")
        print("✓ Summarization model loaded successfully")

        # Check BERTopic
        print("\nChecking BERTopic...")
        topic_model = BERTopic()
        print("✓ BERTopic initialized successfully")

        # Check KeyBERT
        print("\nChecking KeyBERT...")
        keyword_model = KeyBERT()
        print("✓ KeyBERT initialized successfully")

        # Check spaCy
        print("\nChecking spaCy...")
        nlp = spacy.load("en_core_web_sm")
        print("✓ spaCy model loaded successfully")

        print("\nAll models checked successfully!")
        return True

    except Exception as e:
        print(f"\nError during model check: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    check_models()