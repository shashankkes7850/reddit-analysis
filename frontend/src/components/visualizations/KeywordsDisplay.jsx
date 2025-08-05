import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Tag } from 'lucide-react';

export const KeywordsDisplay = ({ data }) => {
  if (!data) return null;

  return (
    <Card className="h-full transition-all hover:shadow-md">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-xl">
          <Tag className="h-5 w-5 text-blue-500" />
          Key Terms
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {data.map((keyword, index) => {
            const opacity = 1 - (index * 0.05);
            const isLight = index > 5;
            
            return (
              <div
                key={keyword.keyword}
                className={`
                  px-4 py-2 rounded-xl text-sm font-medium transition-all
                  hover:transform hover:scale-105 cursor-default
                  ${isLight 
                    ? 'bg-blue-50 text-blue-700 border border-blue-100' 
                    : 'bg-blue-500 text-white'
                  }
                `}
                style={{ opacity }}
              >
                <span>{keyword.keyword}</span>
                <span className="ml-2 opacity-75">
                  {(keyword.score * 100).toFixed(0)}%
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default KeywordsDisplay;