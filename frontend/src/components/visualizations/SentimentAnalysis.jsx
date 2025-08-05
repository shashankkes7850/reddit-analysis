import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { PieChart as PieChartIcon } from 'lucide-react';

// Enhanced SentimentAnalysis Component
export const SentimentAnalysis = ({ data }) => {
  if (!data) return null;

  const { statistics } = data;
  
  const chartData = [
    { name: 'Positive', value: statistics.positive },
    { name: 'Negative', value: statistics.negative },
    { name: 'Neutral', value: statistics.neutral }
  ];

  const COLORS = {
    positive: '#22c55e',  // Green-500
    negative: '#ef4444',  // Red-500
    neutral: '#64748b'    // Slate-500
  };

  const totalPosts = statistics.positive + statistics.negative + statistics.neutral;

  return (
    <Card className="h-full transition-all hover:shadow-md">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-xl">
          <PieChartIcon className="h-5 w-5 text-blue-500" />
          Sentiment Distribution
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={COLORS[entry.name.toLowerCase()]}
                    className="hover:opacity-80 transition-opacity"
                  />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  padding: '12px'
                }}
              />
              <Legend 
                verticalAlign="bottom" 
                height={36}
                formatter={(value) => (
                  <span className="text-sm text-gray-600">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4">
          {[
            { label: 'Positive', color: 'green', value: statistics.positive },
            { label: 'Negative', color: 'red', value: statistics.negative },
            { label: 'Neutral', color: 'slate', value: statistics.neutral }
          ].map(({ label, color, value }) => (
            <div 
              key={label}
              className={`bg-${color}-50 p-4 rounded-xl border border-${color}-100`}
            >
              <div className={`text-${color}-600 text-lg font-semibold`}>
                {((value / totalPosts) * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-gray-600">{label}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default SentimentAnalysis;