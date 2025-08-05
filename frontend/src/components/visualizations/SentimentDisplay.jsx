// src/components/visualizations/SentimentDisplay.jsx
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';

const COLORS = {
  positive: '#4ade80',
  negative: '#f87171',
  neutral: '#94a3b8'
};

const SentimentDisplay = ({ data }) => {
  if (!data?.overall) return null;

  const chartData = [
    { name: 'Positive', value: data.overall.positive * 100 },
    { name: 'Negative', value: data.overall.negative * 100 },
    { name: 'Neutral', value: data.overall.neutral * 100 }
  ];

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Sentiment Analysis</CardTitle>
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
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default SentimentDisplay;