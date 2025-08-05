// src/components/visualizations/ContentSummary.jsx
import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { FileText, Clock } from 'lucide-react';

const ContentSummary = ({ summary, contentType, metadata }) => {
  if (!summary) return null;

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Content Summary
          </CardTitle>
          <div className="text-sm text-gray-500 flex items-center gap-2">
            <Clock className="h-4 w-4" />
            {new Date(metadata.timestamp).toLocaleString()}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-gray-800">{summary}</p>
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="text-gray-600">Content Type</div>
              <div className="font-medium capitalize">{contentType}</div>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="text-gray-600">Posts Analyzed</div>
              <div className="font-medium">{metadata.submission_count}</div>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="text-gray-600">Comments Analyzed</div>
              <div className="font-medium">{metadata.comment_count}</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ContentSummary;