import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { BarChart2 } from 'lucide-react';

// Enhanced TopicDistribution Component
export const TopicDistribution = ({ data }) => {
  if (!data) return null;

  const { topics, distribution } = data;

  const chartData = topics.map(topic => ({
    name: topic.keywords.slice(0, 2).join(', '),
    value: (distribution[topic.id] * 100).toFixed(1),
    keywords: topic.keywords,
    score: topic.score
  }));

  return (
    <Card className="h-full transition-all hover:shadow-md">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-xl">
          <BarChart2 className="h-5 w-5 text-blue-500" />
          Topic Distribution
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barSize={24}>
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke="#e5e7eb"
              />
              <XAxis 
                dataKey="name"
                tick={{ fontSize: 12 }}
                interval={0}
                angle={-45}
                textAnchor="end"
                height={60}
                stroke="#6b7280"
              />
              <YAxis 
                stroke="#6b7280"
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload || !payload.length) return null;
                  const data = payload[0].payload;
                  return (
                    <div className="bg-white p-4 shadow-lg rounded-xl border">
                      <div className="font-medium text-gray-900 mb-2">Topic Keywords</div>
                      <div className="text-sm text-gray-600">{data.keywords.join(', ')}</div>
                      <div className="mt-3 pt-3 border-t">
                        <div className="text-sm">
                          <span className="font-medium text-gray-900">Distribution:</span>
                          <span className="ml-2 text-gray-600">{data.value}%</span>
                        </div>
                        <div className="text-sm">
                          <span className="font-medium text-gray-900">Coherence:</span>
                          <span className="ml-2 text-gray-600">{data.score.toFixed(3)}</span>
                        </div>
                      </div>
                    </div>
                  );
                }}
              />
              <Bar 
                dataKey="value" 
                fill="#3b82f6"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};



export default TopicDistribution;