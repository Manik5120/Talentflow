import { Trash2 } from 'lucide-react';
import type { Question, QuestionType } from '@/types';

interface QuestionEditorProps {
  question: Question;
  questionNumber: number;
  allQuestions: Question[];
  onUpdate: (updates: Partial<Question>) => void;
  onDelete: () => void;
}

const questionTypes: { value: QuestionType; label: string }[] = [
  { value: 'single-choice', label: 'Single Choice' },
  { value: 'multi-choice', label: 'Multiple Choice' },
  { value: 'short-text', label: 'Short Text' },
  { value: 'long-text', label: 'Long Text' },
  { value: 'numeric', label: 'Numeric' },
  { value: 'file-upload', label: 'File Upload' },
];

export default function QuestionEditor({
  question,
  questionNumber,
  allQuestions,
  onUpdate,
  onDelete,
}: QuestionEditorProps) {
  return (
    <div className="border-2 border-gray-200 rounded-xl p-5 bg-gradient-to-br from-white to-gray-50/50 hover:border-primary-200 transition-all duration-300 hover:shadow-md">
      <div className="flex justify-between items-start mb-3">
        <span className="text-sm font-medium text-gray-500">Q{questionNumber}</span>
        <button onClick={onDelete} className="text-red-600 hover:text-red-700">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Question Type
          </label>
          <select
            value={question.type}
            onChange={(e) => onUpdate({ type: e.target.value as QuestionType })}
            className="input text-sm"
          >
            {questionTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={question.required}
              onChange={(e) => onUpdate({ required: e.target.checked })}
              className="rounded text-primary-600"
            />
            <span className="text-sm text-gray-700">Required</span>
          </label>
        </div>
      </div>

      <div className="mb-3">
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Question Text
        </label>
        <input
          type="text"
          value={question.text}
          onChange={(e) => onUpdate({ text: e.target.value })}
          className="input text-sm"
          placeholder="Enter your question..."
        />
      </div>

      {/* Type-specific fields */}
      {(question.type === 'single-choice' || question.type === 'multi-choice') && (
        <div className="mb-3">
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Options (one per line)
          </label>
          <textarea
            value={question.options?.join('\n') || ''}
            onChange={(e) => onUpdate({ options: e.target.value.split('\n').filter(Boolean) })}
            className="input text-sm"
            rows={4}
            placeholder="Option 1&#10;Option 2&#10;Option 3"
          />
        </div>
      )}

      {question.type === 'numeric' && (
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Min Value
            </label>
            <input
              type="number"
              value={question.minValue || ''}
              onChange={(e) => onUpdate({ minValue: e.target.value ? Number(e.target.value) : undefined })}
              className="input text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Max Value
            </label>
            <input
              type="number"
              value={question.maxValue || ''}
              onChange={(e) => onUpdate({ maxValue: e.target.value ? Number(e.target.value) : undefined })}
              className="input text-sm"
            />
          </div>
        </div>
      )}

      {(question.type === 'short-text' || question.type === 'long-text') && (
        <div className="mb-3">
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Max Length
          </label>
          <input
            type="number"
            value={question.maxLength || ''}
            onChange={(e) => onUpdate({ maxLength: e.target.value ? Number(e.target.value) : undefined })}
            className="input text-sm"
            placeholder="e.g., 500"
          />
        </div>
      )}

      {/* Conditional Logic */}
      <div className="border-t border-gray-200 pt-3 mt-3">
        <label className="flex items-center space-x-2 cursor-pointer mb-2">
          <input
            type="checkbox"
            checked={!!question.conditionalOn}
            onChange={(e) => {
              if (e.target.checked) {
                onUpdate({
                  conditionalOn: {
                    questionId: '',
                    expectedValue: '',
                  },
                });
              } else {
                onUpdate({ conditionalOn: undefined });
              }
            }}
            className="rounded text-primary-600"
          />
          <span className="text-xs text-gray-700">Show conditionally</span>
        </label>

        {question.conditionalOn && (
          <div className="space-y-2 ml-6">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Show only if this question:
              </label>
              <select
                value={question.conditionalOn.questionId}
                onChange={(e) =>
                  onUpdate({
                    conditionalOn: {
                      ...question.conditionalOn!,
                      questionId: e.target.value,
                    },
                  })
                }
                className="input text-sm"
              >
                <option value="">Select a question</option>
                {allQuestions
                  .filter(q => q.id !== question.id)
                  .map((q, idx) => (
                    <option key={q.id} value={q.id}>
                      Q{idx + 1}: {q.text}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Has this value:
              </label>
              <input
                type="text"
                value={question.conditionalOn.expectedValue}
                onChange={(e) =>
                  onUpdate({
                    conditionalOn: {
                      ...question.conditionalOn!,
                      expectedValue: e.target.value,
                    },
                  })
                }
                className="input text-sm"
                placeholder="e.g., Yes"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

