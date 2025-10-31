import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { fetchAssessment, submitAssessmentResponse } from '@/api/assessments';
import { db } from '@/lib/db';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import QuestionField from '@/components/QuestionField';
import type { Answer, Question } from '@/types';

export default function AssessmentFormPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const { data: assessment, isLoading, error } = useQuery({
    queryKey: ['assessment', jobId],
    queryFn: () => fetchAssessment(jobId!),
  });

  const { data: job } = useQuery({
    queryKey: ['job', jobId],
    queryFn: () => db.jobs.get(jobId!),
  });

  // Load saved answers from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(`assessment-${jobId}`);
    if (saved) {
      try {
        setAnswers(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load saved answers', e);
      }
    }
  }, [jobId]);

  // Save answers to localStorage
  useEffect(() => {
    if (Object.keys(answers).length > 0) {
      localStorage.setItem(`assessment-${jobId}`, JSON.stringify(answers));
    }
  }, [answers, jobId]);

  const submitMutation = useMutation({
    mutationFn: () =>
      submitAssessmentResponse(jobId!, {
        assessmentId: assessment!.id,
        candidateId: 'demo-candidate',
        jobId: jobId!,
        answers,
      }),
    onSuccess: () => {
      setSubmitted(true);
      localStorage.removeItem(`assessment-${jobId}`);
      toast.success('Assessment submitted successfully!');
    },
    onError: () => {
      toast.error('Failed to submit assessment. Please try again.');
    },
  });

  const handleAnswerChange = (questionId: string, value: string | string[] | number | null) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: { questionId, value },
    }));
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[questionId];
      return newErrors;
    });
  };

  const shouldShowQuestion = (question: Question): boolean => {
    if (!question.conditionalOn) return true;

    const dependentAnswer = answers[question.conditionalOn.questionId];
    if (!dependentAnswer) return false;

    const expectedValue = question.conditionalOn.expectedValue;
    const actualValue = dependentAnswer.value;

    if (Array.isArray(expectedValue)) {
      return Array.isArray(actualValue)
        ? expectedValue.some(v => actualValue.includes(v))
        : expectedValue.includes(String(actualValue));
    }

    return String(actualValue) === String(expectedValue);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    assessment?.sections.forEach(section => {
      section.questions.forEach(question => {
        if (!shouldShowQuestion(question)) return;

        if (question.required) {
          const answer = answers[question.id];
          if (!answer || answer.value === null || answer.value === '' ||
              (Array.isArray(answer.value) && answer.value.length === 0)) {
            newErrors[question.id] = 'This field is required';
          }
        }

        const answer = answers[question.id];
        if (answer && answer.value !== null && answer.value !== '') {
          // Validate numeric range
          if (question.type === 'numeric' && typeof answer.value === 'number') {
            if (question.minValue !== undefined && answer.value < question.minValue) {
              newErrors[question.id] = `Value must be at least ${question.minValue}`;
            }
            if (question.maxValue !== undefined && answer.value > question.maxValue) {
              newErrors[question.id] = `Value must be at most ${question.maxValue}`;
            }
          }

          // Validate text length
          if ((question.type === 'short-text' || question.type === 'long-text') &&
              typeof answer.value === 'string') {
            if (question.maxLength && answer.value.length > question.maxLength) {
              newErrors[question.id] = `Maximum length is ${question.maxLength} characters`;
            }
          }
        }
      });
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      submitMutation.mutate();
    } else {
      toast.error('Please fix the errors before submitting');
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="lg" className="py-20" />;
  }

  if (error || !assessment) {
    return <ErrorMessage message="Failed to load assessment" onRetry={() => navigate(`/jobs/${jobId}`)} />;
  }

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Assessment Submitted!</h2>
        <p className="text-gray-600 mb-6">Thank you for completing the assessment.</p>
        <button
          onClick={() => navigate('/jobs')}
          className="btn btn-primary"
        >
          Back to Jobs
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate(`/jobs/${jobId}`)}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Job
      </button>

      <div className="card p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{assessment.title}</h1>
          {job && <p className="text-gray-600">For: {job.title}</p>}
        </div>

        <form onSubmit={handleSubmit}>
          {assessment.sections.map((section, sectionIndex) => {
            const visibleQuestions = section.questions.filter(shouldShowQuestion);
            if (visibleQuestions.length === 0) return null;

            return (
              <div key={section.id} className="mb-10">
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {sectionIndex + 1}. {section.title}
                  </h2>
                  {section.description && (
                    <p className="text-gray-600 text-sm mt-1">{section.description}</p>
                  )}
                </div>

                <div className="space-y-6">
                  {visibleQuestions.map((question, questionIndex) => (
                    <QuestionField
                      key={question.id}
                      question={question}
                      questionNumber={questionIndex + 1}
                      value={answers[question.id]?.value}
                      error={errors[question.id]}
                      onChange={(value) => handleAnswerChange(question.id, value)}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          <div className="flex justify-end space-x-3 pt-6 border-t">
            <button
              type="button"
              onClick={() => navigate(`/jobs/${jobId}`)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitMutation.isPending}
            >
              {submitMutation.isPending ? 'Submitting...' : 'Submit Assessment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

