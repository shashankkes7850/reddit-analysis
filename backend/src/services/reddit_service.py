import praw
from typing import List, Dict, Any
import time
from config import Config
from prawcore.exceptions import PrawcoreException

class RedditService:
    def __init__(self):
        self.reddit = praw.Reddit(
            client_id=Config.REDDIT_CLIENT_ID,
            client_secret=Config.REDDIT_CLIENT_SECRET,
            user_agent=Config.REDDIT_USER_AGENT,
            username=Config.REDDIT_USERNAME,
            password=Config.REDDIT_PASSWORD
        )
        self.cache = {}
        self.cache_duration = Config.CACHE_DURATION

    def _is_cached(self, cache_key: str) -> bool:
        """Check if data is cached and not expired."""
        if cache_key in self.cache:
            if time.time() - self.cache[cache_key]['timestamp'] < self.cache_duration:
                return True
        return False

    def _format_submission(self, submission) -> Dict[str, Any]:
        """Format a Reddit submission into a standardized dictionary."""
        return {
            'id': submission.id,
            'title': submission.title,
            'text': submission.selftext,
            'score': submission.score,
            'upvote_ratio': submission.upvote_ratio,
            'num_comments': submission.num_comments,
            'created_utc': submission.created_utc,
            'subreddit': submission.subreddit.display_name,
            'url': f"https://reddit.com{submission.permalink}",
            'author': str(submission.author) if submission.author else '[deleted]'
        }

    def search_reddit(self, query: str, subreddit: str = None, limit: int = None) -> List[Dict[str, Any]]:
        """
        Search Reddit for submissions matching the query.
        
        Args:
            query: Search query string
            subreddit: Optional subreddit to search in
            limit: Maximum number of submissions to return
            
        Returns:
            List of formatted submission dictionaries
        """
        try:
            cache_key = f"search:{query}:{subreddit}:{limit}"
            
            if self._is_cached(cache_key):
                return self.cache[cache_key]['data']
            
            limit = limit or Config.MAX_SUBMISSIONS
            submissions = []
            
            if subreddit:
                search_results = self.reddit.subreddit(subreddit).search(
                    query, 
                    sort='relevance', 
                    time_filter='month', 
                    limit=limit
                )
            else:
                search_results = self.reddit.subreddit('all').search(
                    query, 
                    sort='relevance', 
                    time_filter='month', 
                    limit=limit
                )
            
            for submission in search_results:
                submissions.append(self._format_submission(submission))
            
            # Cache the results
            self.cache[cache_key] = {
                'data': submissions,
                'timestamp': time.time()
            }
            
            return submissions
            
        except PrawcoreException as e:
            raise Exception(f"Reddit API error: {str(e)}")
        except Exception as e:
            raise Exception(f"Error searching Reddit: {str(e)}")

    def get_subreddit_posts(self, subreddit: str, sort: str = 'hot', limit: int = None) -> List[Dict[str, Any]]:
        """
        Get posts from a specific subreddit.
        
        Args:
            subreddit: Subreddit name
            sort: Sort method ('hot', 'new', 'top', 'rising')
            limit: Maximum number of posts to return
            
        Returns:
            List of formatted submission dictionaries
        """
        try:
            cache_key = f"subreddit:{subreddit}:{sort}:{limit}"
            
            if self._is_cached(cache_key):
                return self.cache[cache_key]['data']
            
            limit = limit or Config.MAX_SUBMISSIONS
            submissions = []
            
            subreddit_obj = self.reddit.subreddit(subreddit)
            
            if sort == 'hot':
                posts = subreddit_obj.hot(limit=limit)
            elif sort == 'new':
                posts = subreddit_obj.new(limit=limit)
            elif sort == 'top':
                posts = subreddit_obj.top(limit=limit)
            elif sort == 'rising':
                posts = subreddit_obj.rising(limit=limit)
            else:
                raise ValueError(f"Invalid sort method: {sort}")
            
            for submission in posts:
                submissions.append(self._format_submission(submission))
            
            # Cache the results
            self.cache[cache_key] = {
                'data': submissions,
                'timestamp': time.time()
            }
            
            return submissions
            
        except PrawcoreException as e:
            raise Exception(f"Reddit API error: {str(e)}")
        except Exception as e:
            raise Exception(f"Error fetching subreddit posts: {str(e)}")