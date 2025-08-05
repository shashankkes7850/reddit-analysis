import React from 'react';

const Alert = ({ type = 'error', message, onClose }) => {
  const styles = {
    error: 'bg-red-50 text-red-700 border-red-200',
    warning: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    success: 'bg-green-50 text-green-700 border-green-200',
    info: 'bg-blue-50 text-blue-700 border-blue-200'
  };

  return (
    <div className={`p-4 mb-4 rounded-lg border ${styles[type]} flex justify-between items-start`}>
      <div>{message}</div>
      {onClose && (
        <button 
          onClick={onClose}
          className="ml-4 text-sm hover:opacity-75"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default Alert;