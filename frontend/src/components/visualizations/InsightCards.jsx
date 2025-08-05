// src/components/visualizations/InsightCards.jsx
import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';

const InsightCards = ({ insights, contentType }) => {
  if (!insights) return null;

  const renderInsightContent = () => {
    switch (contentType) {
      case 'product':
        return (
          <div className="grid gap-4">
            {insights.pros_cons?.pros.length > 0 && (
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-medium text-green-800 mb-2">Pros</h4>
                <ul className="list-disc pl-4 space-y-1">
                  {insights.pros_cons.pros.map((pro, i) => (
                    <li key={i} className="text-green-700">{pro}</li>
                  ))}
                </ul>
              </div>
            )}
            {insights.pros_cons?.cons.length > 0 && (
              <div className="bg-red-50 p-4 rounded-lg">
                <h4 className="font-medium text-red-800 mb-2">Cons</h4>
                <ul className="list-disc pl-4 space-y-1">
                  {insights.pros_cons.cons.map((con, i) => (
                    <li key={i} className="text-red-700">{con}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );

      case 'media':
        return (
          <div className="space-y-4">
            {Object.entries(insights.aspects || {}).map(([aspect, content]) => (
              <div key={aspect} className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2 capitalize">{aspect}</h4>
                <ul className="space-y-2">
                  {content.map((item, i) => (
                    <li key={i} className="text-blue-700">
                      {item.text}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        );

      case 'event':
        return (
          <div className="space-y-4">
            {insights.key_points?.length > 0 && (
              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-medium text-purple-800 mb-2">Key Points</h4>
                <ul className="list-disc pl-4 space-y-1">
                  {insights.key_points.map((point, i) => (
                    <li key={i} className="text-purple-700">{point}</li>
                  ))}
                </ul>
              </div>
            )}
            {insights.developments?.length > 0 && (
              <div className="bg-indigo-50 p-4 rounded-lg">
                <h4 className="font-medium text-indigo-800 mb-2">Latest Developments</h4>
                <ul className="list-disc pl-4 space-y-1">
                  {insights.developments.map((dev, i) => (
                    <li key={i} className="text-indigo-700">{dev}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );

      default:
        return (
          <div className="space-y-4">
            {insights.main_topics?.map((topic, i) => (
              <div key={i} className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Topic {i + 1}</h4>
                <p>{topic.topic}</p>
                <p className="text-sm text-gray-500">
                  Mentioned in {topic.count} discussions
                </p>
              </div>
            ))}
          </div>
        );
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Key Insights</CardTitle>
      </CardHeader>
      <CardContent>
        {renderInsightContent()}
      </CardContent>
    </Card>
  );
};

export default InsightCards;