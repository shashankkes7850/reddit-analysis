import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { FileText } from 'lucide-react';

export const SummaryDisplay = ({ data, metadata }) => {
  if (!data) return null;

  return (
    <Card className="h-full transition-all hover:shadow-md">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-xl">
          <FileText className="h-5 w-5 text-blue-500" />
          Discussion Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100">
            <p className="text-gray-800 leading-relaxed">{data}</p>
          </div>
          {metadata && (
            <div className="grid grid-cols-2 gap-4">
              {[
                {
                  label: 'Analyzed Posts',
                  value: metadata.analyzed_submissions,
                  color: 'blue'
                },
                {
                  label: 'Total Posts',
                  value: metadata.total_submissions,
                  color: 'indigo'
                }
              ].map(({ label, value, color }) => (
                <div 
                  key={label}
                  className={`
                    bg-${color}-50 p-4 rounded-xl border border-${color}-100
                    flex flex-col justify-center items-center
                  `}
                >
                  <div className={`text-${color}-600 text-2xl font-semibold`}>
                    {value}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">{label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default SummaryDisplay;