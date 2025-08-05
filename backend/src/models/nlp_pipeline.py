from transformers import (
    pipeline,
    AutoModelForSequenceClassification,
    AutoTokenizer,
    BartForConditionalGeneration
)
from bertopic import BERTopic
from keybert import KeyBERT
import torch
import numpy as np
from typing import List, Dict, Tuple
import spacy
import logging

logger = logging.getLogger(__name__)

class NLPPipeline:
    def __init__(self):
        # Initialize tokenizers
        self.sentiment_tokenizer = AutoTokenizer.from_pretrained("cardiffnlp/twitter-roberta-base-sentiment-latest")
        self.bart_tokenizer = AutoTokenizer.from_pretrained("facebook/bart-large-cnn")
        
        # Initialize sentiment analysis
        self.sentiment_model = pipeline(
            "sentiment-analysis",
            model="cardiffnlp/twitter-roberta-base-sentiment-latest",
            tokenizer=self.sentiment_tokenizer,
            device=0 if torch.cuda.is_available() else -1
        )

        # Initialize summarization
        self.summarizer = pipeline(
            "summarization",
            model="facebook/bart-large-cnn",
            tokenizer=self.bart_tokenizer,
            device=0 if torch.cuda.is_available() else -1
        )

        # Initialize topic modeling
        self.topic_model = BERTopic(
            embedding_model="all-MiniLM-L6-v2",
            min_topic_size=2,
            n_gram_range=(1, 2),
            calculate_probabilities=True,
            verbose=True
        )

        # Initialize keyword extraction
        self.keyword_model = KeyBERT(model="all-MiniLM-L6-v2")

        # Initialize Spacy for text preprocessing
        self.nlp = spacy.load("en_core_web_sm")

        # Set maximum token limits
        self.max_sentiment_tokens = 512  # RoBERTa limit
        self.max_summary_tokens = 1024   # BART limit

    def truncate_text(self, text: str, max_tokens: int, tokenizer) -> str:
        """Truncate text to maximum token length."""
        if not text:
            return ""
        
        tokens = tokenizer.encode(text, truncation=False)
        if len(tokens) > max_tokens:
            tokens = tokens[:max_tokens - 2]  # Leave room for special tokens
            return tokenizer.decode(tokens, skip_special_tokens=True)
        return text

    def chunk_long_text(self, text: str, max_chunk_size: int = 512) -> List[str]:
        """Split long text into smaller chunks at sentence boundaries."""
        if not text:
            return []
            
        doc = self.nlp(text)
        chunks = []
        current_chunk = []
        current_length = 0
        
        for sent in doc.sents:
            sent_text = sent.text.strip()
            sent_length = len(self.sentiment_tokenizer.encode(sent_text))
            
            if current_length + sent_length > max_chunk_size and current_chunk:
                chunks.append(" ".join(current_chunk))
                current_chunk = [sent_text]
                current_length = sent_length
            else:
                current_chunk.append(sent_text)
                current_length += sent_length
        
        if current_chunk:
            chunks.append(" ".join(current_chunk))
        
        return chunks

    def preprocess_text(self, text: str) -> str:
        """Clean and preprocess text."""
        if not isinstance(text, str):
            return ""
        
        # Basic cleaning
        text = text.replace('\n', ' ').replace('\r', ' ')
        text = ' '.join(text.split())
        
        doc = self.nlp(text)
        tokens = [
            token.text.lower() for token in doc 
            if not token.is_stop and not token.is_punct and not token.like_url
        ]
        return " ".join(tokens)

    def analyze_sentiment(self, texts: List[str]) -> Dict:
        """Perform sentiment analysis on a list of texts."""
        results = []
        statistics = {"positive": 0, "negative": 0, "neutral": 0}
        
        for text in texts:
            try:
                if not isinstance(text, str) or not text.strip():
                    continue
                
                # Handle long texts by chunking and averaging
                chunks = self.chunk_long_text(text)
                if not chunks:
                    chunks = [text[:1000]]  # Fallback if chunking fails
                
                chunk_sentiments = []
                for chunk in chunks:
                    truncated_chunk = self.truncate_text(
                        chunk, 
                        self.max_sentiment_tokens, 
                        self.sentiment_tokenizer
                    )
                    sentiment = self.sentiment_model(truncated_chunk)[0]
                    chunk_sentiments.append(sentiment)
                
                # Average the sentiments (using the most common label)
                if chunk_sentiments:
                    labels = [s["label"].lower() for s in chunk_sentiments]
                    scores = [s["score"] for s in chunk_sentiments]
                    
                    from collections import Counter
                    final_label = Counter(labels).most_common(1)[0][0]
                    final_score = sum(scores) / len(scores)
                    
                    results.append({
                        "sentiment": final_label,
                        "confidence": final_score,
                        "text": text[:200]
                    })
                    
                    statistics[final_label] += 1
                
            except Exception as e:
                logger.error(f"Error in sentiment analysis: {str(e)}")
                continue
        
        return {
            "individual_results": results,
            "statistics": statistics
        }

    def extract_keywords(self, text: str, top_n: int = 10) -> List[Dict]:
        """Extract key terms with scores."""
        try:
            if not isinstance(text, str) or not text.strip():
                return []

            # Preprocess and truncate text
            cleaned_text = self.preprocess_text(text)
            truncated_text = self.truncate_text(
                cleaned_text,
                self.max_sentiment_tokens,
                self.sentiment_tokenizer
            )

            keywords = self.keyword_model.extract_keywords(
                truncated_text,
                keyphrase_ngram_range=(1, 2),
                stop_words="english",
                top_n=top_n,
                use_maxsum=True,
                diversity=0.7
            )
            
            return [
                {"keyword": keyword, "score": float(score)}
                for keyword, score in keywords
            ]
        except Exception as e:
            logger.error(f"Error in keyword extraction: {str(e)}")
            return []

    def generate_summary(self, text: str, max_length: int = 150) -> str:
        """Generate concise summary of text."""
        try:
            if not isinstance(text, str) or len(text.split()) < 50:
                return text or ""

            # Truncate text to BART's maximum length
            truncated_text = self.truncate_text(
                text,
                self.max_summary_tokens,
                self.bart_tokenizer
            )

            summary = self.summarizer(
                truncated_text,
                max_length=max_length,
                min_length=30,
                do_sample=False
            )[0]["summary_text"]
            
            return summary
        except Exception as e:
            logger.error(f"Error in summarization: {str(e)}")
            return (text or "")[:200] + "..."

    def extract_topics(self, texts: List[str]) -> Tuple[List[Dict], Dict]:
        """Perform topic modeling on texts."""
        try:
            # Input validation
            valid_texts = []
            for text in texts:
                if not isinstance(text, str) or not text.strip():
                    continue
                    
                # Preprocess and truncate each text
                cleaned_text = self.preprocess_text(text)
                truncated_text = self.truncate_text(
                    cleaned_text,
                    self.max_sentiment_tokens,
                    self.sentiment_tokenizer
                )
                valid_texts.append(truncated_text)
            
            if len(valid_texts) < 2:
                logger.warning("Not enough valid texts for topic modeling")
                return [], {"0": 1.0}

            # Fit topic model
            topics, probs = self.topic_model.fit_transform(valid_texts)
            
            # Convert topics to numpy array
            topics_array = np.array(topics)
            
            # Get unique topics and their counts
            unique_topics, topic_counts = np.unique(topics_array, return_counts=True)
            total_docs = len(topics_array)
            
            topic_info = []
            distribution = {}
            
            for topic_idx, topic_id in enumerate(unique_topics):
                if topic_id != -1:
                    try:
                        keywords = self.topic_model.get_topic(topic_id)
                        topic_freq = float(topic_counts[topic_idx] / total_docs)
                        
                        topic_info.append({
                            "id": int(topic_id),
                            "keywords": [word for word, _ in keywords[:10]],
                            "score": topic_freq
                        })
                        
                        distribution[str(int(topic_id))] = topic_freq
                    except Exception as e:
                        logger.error(f"Error processing topic {topic_id}: {str(e)}")
                        continue
            
            if not topic_info:
                return [], {"0": 1.0}
            
            return topic_info, distribution

        except Exception as e:
            logger.error(f"Error in topic extraction: {str(e)}")
            return [], {"0": 1.0}