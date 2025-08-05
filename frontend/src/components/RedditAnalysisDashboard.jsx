import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Loader2, BarChart3, MessageCircle, TrendingUp, RefreshCcw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import Alert from './ui/alert';
import SentimentAnalysis from './visualizations/SentimentAnalysis';
import TopicDistribution from './visualizations/TopicDistribution';
import KeywordsDisplay from './visualizations/KeywordsDisplay';
import SummaryDisplay from './visualizations/SummaryDisplay';

const API_BASE_URL = 'http://localhost:5000/api';

const RedditAnalysisDashboard = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [subreddit, setSubreddit] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [activeTab, setActiveTab] = useState('analysis');

  // Create axios instance with default config
  const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 120000, // 60 second timeout
  });

  // Add response interceptor for error handling
  api.interceptors.response.use(
    response => response,
    error => {
      let errorMessage = 'An unexpected error occurred';
      
      if (error.response) {
        // Server responded with error
        const status = error.response.status;
        const data = error.response.data;
        
        switch (status) {
          case 400:
            errorMessage = data.error || 'Invalid request. Please check your input.';
            break;
          case 404:
            errorMessage = 'No results found. Try different keywords.';
            break;
          case 429:
            errorMessage = 'Too many requests. Please wait a moment and try again.';
            break;
          case 500:
            errorMessage = 'Server error. Please try again later.';
            break;
          default:
            errorMessage = data.error || errorMessage;
        }
      } else if (error.request) {
        // Request made but no response
        errorMessage = 'Unable to reach the server. Please check your connection.';
      }
      
      return Promise.reject(errorMessage);
    }
  );

  // Check backend status
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await api.get('/test');
        if (response.data.status === 'success') {
          setBackendStatus('connected');
        }
      } catch (err) {
        setBackendStatus('disconnected');
        setError('Cannot connect to backend server');
      }
    };

    checkBackend();
    const interval = setInterval(checkBackend, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setResults(null);
    
    try {
      // Input validation
      if (!searchTerm.trim()) {
        throw new Error('Please enter a search term');
      }

      const response = await api.post('/analyze', {
        query: searchTerm,
        subreddit: subreddit || null
      });
      
      if (response.data.success) {
        setResults(response.data.data);
      } else {
        throw new Error(response.data.error || 'Failed to fetch results');
      }
    } catch (err) {
      setError(typeof err === 'string' ? err : err.message);
      console.error('Search failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header Section */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-blue-600" />
              <h1 className="ml-3 text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Reddit Insights
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <span className={`flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                backendStatus === 'connected' ? 'bg-green-100 text-green-800' :
                backendStatus === 'disconnected' ? 'bg-red-100 text-red-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  backendStatus === 'connected' ? 'bg-green-500' :
                  backendStatus === 'disconnected' ? 'bg-red-500' :
                  'bg-yellow-500'
                }`} />
                {backendStatus}
              </span>
              <button 
                onClick={() => window.location.reload()}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <RefreshCcw className="h-5 w-5 text-gray-500" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Card */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <form onSubmit={handleSearch} className="space-y-4">
              {error && (
                <Alert 
                  type="error" 
                  message={error}
                  onClose={() => setError(null)}
                />
              )}
              
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Analyze any topic on Reddit..."
                    className="w-full px-4 py-3 pl-12 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50"
                  />
                  <Search className="absolute left-4 top-3.5 text-gray-400" size={20} />
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value={subreddit}
                    onChange={(e) => setSubreddit(e.target.value)}
                    placeholder="Subreddit"
                    className="w-48 px-4 py-3 pl-12 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50"
                  />
                  <MessageCircle className="absolute left-4 top-3.5 text-gray-400" size={20} />
                </div>
                <button
                  type="submit"
                  disabled={isLoading || backendStatus !== 'connected'}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed flex items-center gap-2 shadow-sm"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <BarChart3 className="w-5 h-5" />
                      Analyze
                    </>
                  )}
                </button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Results Section */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Loader2 className="w-12 h-12 animate-spin mx-auto text-blue-500" />
              <p className="mt-4 text-gray-600 font-medium">Analyzing Reddit discussions...</p>
              <p className="text-sm text-gray-500">This may take a moment</p>
            </div>
          </div>
        ) : results ? (
          <div className="space-y-6">
            {/* Tabs */}
            <div className="border-b">
              <div className="flex space-x-8">
                <button
                  onClick={() => setActiveTab('analysis')}
                  className={`py-4 px-1 relative ${
                    activeTab === 'analysis'
                      ? 'text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <span className="font-medium">Analysis Results</span>
                  {activeTab === 'analysis' && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('submissions')}
                  className={`py-4 px-1 relative ${
                    activeTab === 'submissions'
                      ? 'text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <span className="font-medium">Reddit Submissions</span>
                  {activeTab === 'submissions' && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
                  )}
                </button>
              </div>
            </div>

            {/* Analysis Grid */}
            {activeTab === 'analysis' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SentimentAnalysis data={results.analysis.sentiment} />
                <TopicDistribution data={results.analysis.topics} />
                <KeywordsDisplay data={results.analysis.keywords} />
                <SummaryDisplay 
                  data={results.analysis.summary}
                  metadata={results.analysis.metadata}
                />
              </div>
            )}

            {/* Submissions List */}
            {activeTab === 'submissions' && (
              <div className="space-y-4">
                {results.submissions.map((submission) => (
                  <Card
                    key={submission.id}
                    className="hover:shadow-md transition-shadow"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-medium text-lg text-gray-900">
                            {submission.title}
                          </h3>
                          {submission.text && (
                            <p className="mt-2 text-gray-600 line-clamp-3">
                              {typeof submission.text === 'string' ? submission.text : ''}
                            </p>
                          )}
                          <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <MessageCircle className="w-4 h-4" />
                              {submission.num_comments} comments
                            </span>
                            <span>Score: {submission.score}</span>
                            <span>r/{submission.subreddit}</span>
                          </div>
                        </div>
                        {submission.analysis && (
                          <div className="ml-6 flex flex-col items-end gap-2">
                            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                              submission.analysis.sentiment === 'positive'
                                ? 'bg-green-100 text-green-800'
                                : submission.analysis.sentiment === 'negative'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {typeof submission.analysis.sentiment === 'object' 
                                ? submission.analysis.sentiment.sentiment 
                                : submission.analysis.sentiment}
                            </div>
                            {submission.analysis.confidence && (
                              <div className="text-sm text-gray-500">
                                Confidence: {(submission.analysis.confidence * 100).toFixed(1)}%
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      {submission.analysis && submission.analysis.keywords && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {submission.analysis.keywords.map((keyword, idx) => (
                            <span 
                              key={idx}
                              className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full"
                            >
                              {typeof keyword === 'object' ? keyword.keyword : keyword}
                            </span>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </main>
    </div>
  );
};

export default RedditAnalysisDashboard;