import re
from typing import List

class TextPreprocessor:
    @staticmethod
    def clean_reddit_text(text: str) -> str:
        """Clean Reddit-specific text content."""
        if not text:
            return ""
            
        # Remove URLs
        text = re.sub(r'http\S+|www\S+|https\S+', '', text, flags=re.MULTILINE)
        
        # Remove Reddit-style links [text](url)
        text = re.sub(r'\[([^\]]+)\]\([^\)]+\)', r'\1', text)
        
        # Remove markdown formatting
        text = re.sub(r'[*_~`]', '', text)
        
        # Remove multiple newlines
        text = re.sub(r'\n+', ' ', text)
        
        # Remove multiple spaces
        text = re.sub(r'\s+', ' ', text)
        
        return text.strip()

    @staticmethod
    def batch_clean_submissions(submissions: List[dict]) -> List[dict]:
        """Clean text in a batch of submissions."""
        for submission in submissions:
            submission['title'] = TextPreprocessor.clean_reddit_text(submission.get('title', ''))
            submission['text'] = TextPreprocessor.clean_reddit_text(submission.get('text', ''))
        return submissions