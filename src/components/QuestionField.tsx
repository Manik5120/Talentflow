import { Upload } from 'lucide-react';
import type { Question } from '@/types';

interface QuestionFieldProps {
  question: Question;
  questionNumber: number;
  value: string | string[] | number | null | undefined;
  error?: string;
  onChange: (value: string | string[] | number | null) => void;
}

export default function QuestionField({
  question,
  questionNumber,
  value,
  error,
  onChange,
}: QuestionFieldProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onChange(`[File: ${file.name}]`);
    }
  };

  return (
    <div className="pl-4">
      <label className="block text-sm font-medium text-gray-900 mb-2">
        {questionNumber}. {question.text}
        {question.required && <span className="text-red-500 ml-1">*</span>}
      </label>

      {question.type === 'single-choice' && question.options && (
        <div className="space-y-2">
          {question.options.map((option, idx) => (
            <label key={idx} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name={question.id}
                checked={value === option}
                onChange={() => onChange(option)}
                className="text-primary-600"
              />
              <span className="text-gray-700">{option}</span>
            </label>
          ))}
        </div>
      )}

      {question.type === 'multi-choice' && question.options && (
        <div className="space-y-2">
          {question.options.map((option, idx) => {
            const currentValue = Array.isArray(value) ? value : [];
            return (
              <label key={idx} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={currentValue.includes(option)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      onChange([...currentValue, option]);
                    } else {
                      onChange(currentValue.filter(v => v !== option));
                    }
                  }}
                  className="rounded text-primary-600"
                />
                <span className="text-gray-700">{option}</span>
              </label>
            );
          })}
        </div>
      )}

      {question.type === 'short-text' && (
        <input
          type="text"
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          className={`input ${error ? 'border-red-500' : ''}`}
          placeholder="Your answer..."
          maxLength={question.maxLength}
        />
      )}

      {question.type === 'long-text' && (
        <div>
          <textarea
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => onChange(e.target.value)}
            className={`input ${error ? 'border-red-500' : ''}`}
            rows={4}
            placeholder="Your answer..."
            maxLength={question.maxLength}
          />
          {question.maxLength && (
            <p className="text-xs text-gray-500 mt-1">
              {typeof value === 'string' ? value.length : 0} / {question.maxLength} characters
            </p>
          )}
        </div>
      )}

      {question.type === 'numeric' && (
        <input
          type="number"
          value={typeof value === 'number' ? value : ''}
          onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
          className={`input ${error ? 'border-red-500' : ''}`}
          placeholder="Enter a number..."
          min={question.minValue}
          max={question.maxValue}
        />
      )}

      {question.type === 'file-upload' && (
        <div>
          <label className="block">
            <div className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
              error ? 'border-red-500' : 'border-gray-300 hover:border-primary-500'
            }`}>
              <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
              {value ? (
                <p className="text-sm text-primary-600 font-medium">{value}</p>
              ) : (
                <>
                  <p className="text-sm text-gray-600">Click to upload or drag and drop</p>
                  <p className="text-xs text-gray-500 mt-1">PDF, DOC, DOCX (max 10MB)</p>
                </>
              )}
            </div>
            <input
              type="file"
              onChange={handleFileChange}
              className="hidden"
              accept=".pdf,.doc,.docx"
            />
          </label>
        </div>
      )}

      {error && (
        <p className="text-red-500 text-sm mt-1">{error}</p>
      )}

      {question.type === 'numeric' && (question.minValue !== undefined || question.maxValue !== undefined) && (
        <p className="text-xs text-gray-500 mt-1">
          {question.minValue !== undefined && question.maxValue !== undefined
            ? `Value must be between ${question.minValue} and ${question.maxValue}`
            : question.minValue !== undefined
            ? `Minimum value: ${question.minValue}`
            : `Maximum value: ${question.maxValue}`}
        </p>
      )}
    </div>
  );
}

