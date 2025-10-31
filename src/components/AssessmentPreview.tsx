import { X } from 'lucide-react';
import type { Assessment } from '@/types';

interface AssessmentPreviewProps {
  assessment: Assessment;
  onClose: () => void;
}

export default function AssessmentPreview({ assessment, onClose }: AssessmentPreviewProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Assessment Preview</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6">{assessment.title}</h3>

          {assessment.sections.map((section, sectionIndex) => (
            <div key={section.id} className="mb-8">
              <div className="mb-4">
                <h4 className="text-lg font-semibold text-gray-900">
                  {sectionIndex + 1}. {section.title}
                </h4>
                {section.description && (
                  <p className="text-gray-600 text-sm mt-1">{section.description}</p>
                )}
              </div>

              <div className="space-y-6">
                {section.questions.map((question, questionIndex) => (
                  <div key={question.id} className="pl-4">
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      {questionIndex + 1}. {question.text}
                      {question.required && <span className="text-red-500 ml-1">*</span>}
                    </label>

                    {question.type === 'single-choice' && question.options && (
                      <div className="space-y-2">
                        {question.options.map((option, idx) => (
                          <label key={idx} className="flex items-center space-x-2">
                            <input
                              type="radio"
                              name={question.id}
                              disabled
                              className="text-primary-600"
                            />
                            <span className="text-gray-700">{option}</span>
                          </label>
                        ))}
                      </div>
                    )}

                    {question.type === 'multi-choice' && question.options && (
                      <div className="space-y-2">
                        {question.options.map((option, idx) => (
                          <label key={idx} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              disabled
                              className="rounded text-primary-600"
                            />
                            <span className="text-gray-700">{option}</span>
                          </label>
                        ))}
                      </div>
                    )}

                    {question.type === 'short-text' && (
                      <input
                        type="text"
                        disabled
                        className="input"
                        placeholder="Your answer..."
                        maxLength={question.maxLength}
                      />
                    )}

                    {question.type === 'long-text' && (
                      <textarea
                        disabled
                        className="input"
                        rows={4}
                        placeholder="Your answer..."
                        maxLength={question.maxLength}
                      />
                    )}

                    {question.type === 'numeric' && (
                      <input
                        type="number"
                        disabled
                        className="input"
                        placeholder="Enter a number..."
                        min={question.minValue}
                        max={question.maxValue}
                      />
                    )}

                    {question.type === 'file-upload' && (
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                        <p className="text-gray-500 text-sm">Click to upload or drag and drop</p>
                      </div>
                    )}

                    {question.conditionalOn && (
                      <p className="text-xs text-gray-500 mt-1 italic">
                        This question will only show if a previous answer matches certain criteria
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="mt-8 flex justify-end">
            <button className="btn btn-primary" disabled>
              Submit (Preview Mode)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

