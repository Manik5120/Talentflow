import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, Trash2, Eye, Save, GripVertical } from 'lucide-react';
import { toast } from 'react-toastify';
import { db } from '@/lib/db';
import { fetchAssessment, saveAssessment } from '@/api/assessments';
import LoadingSpinner from '@/components/LoadingSpinner';
import AssessmentPreview from '@/components/AssessmentPreview';
import QuestionEditor from '@/components/QuestionEditor';
import type { Assessment, AssessmentSection, Question } from '@/types';

export default function AssessmentBuilderPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showPreview, setShowPreview] = useState(false);
  const [assessment, setAssessment] = useState<Partial<Assessment>>({
    title: '',
    sections: [],
  });

  const { data: job } = useQuery({
    queryKey: ['job', jobId],
    queryFn: () => db.jobs.get(jobId!),
  });

  const { data: existingAssessment, isLoading } = useQuery({
    queryKey: ['assessment', jobId],
    queryFn: () => fetchAssessment(jobId!),
  });

  useEffect(() => {
    if (existingAssessment) {
      setAssessment(existingAssessment);
    } else if (job) {
      setAssessment({
        title: `Assessment for ${job.title}`,
        sections: [],
      });
    }
  }, [existingAssessment, job]);

  const saveMutation = useMutation({
    mutationFn: () => saveAssessment(jobId!, assessment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessment', jobId] });
      toast.success('Assessment saved successfully');
    },
    onError: () => {
      toast.error('Failed to save assessment');
    },
  });

  const addSection = () => {
    const newSection: AssessmentSection = {
      id: `section-${Date.now()}`,
      title: 'New Section',
      description: '',
      questions: [],
    };
    setAssessment(prev => ({
      ...prev,
      sections: [...(prev.sections || []), newSection],
    }));
  };

  const updateSection = (sectionId: string, updates: Partial<AssessmentSection>) => {
    setAssessment(prev => ({
      ...prev,
      sections: prev.sections?.map(s =>
        s.id === sectionId ? { ...s, ...updates } : s
      ),
    }));
  };

  const deleteSection = (sectionId: string) => {
    setAssessment(prev => ({
      ...prev,
      sections: prev.sections?.filter(s => s.id !== sectionId),
    }));
  };

  const addQuestion = (sectionId: string) => {
    const newQuestion: Question = {
      id: `q-${Date.now()}`,
      type: 'short-text',
      text: 'New Question',
      required: false,
    };
    
    setAssessment(prev => ({
      ...prev,
      sections: prev.sections?.map(s =>
        s.id === sectionId
          ? { ...s, questions: [...s.questions, newQuestion] }
          : s
      ),
    }));
  };

  const updateQuestion = (sectionId: string, questionId: string, updates: Partial<Question>) => {
    setAssessment(prev => ({
      ...prev,
      sections: prev.sections?.map(s =>
        s.id === sectionId
          ? {
              ...s,
              questions: s.questions.map(q =>
                q.id === questionId ? { ...q, ...updates } : q
              ),
            }
          : s
      ),
    }));
  };

  const deleteQuestion = (sectionId: string, questionId: string) => {
    setAssessment(prev => ({
      ...prev,
      sections: prev.sections?.map(s =>
        s.id === sectionId
          ? { ...s, questions: s.questions.filter(q => q.id !== questionId) }
          : s
      ),
    }));
  };

  if (isLoading) {
    return <LoadingSpinner size="lg" className="py-20" />;
  }

  if (showPreview && assessment.sections) {
    return (
      <AssessmentPreview
        assessment={assessment as Assessment}
        onClose={() => setShowPreview(false)}
      />
    );
  }

  return (
    <div className="animate-fade-in">
      <button
        onClick={() => navigate(`/jobs/${jobId}`)}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Job
      </button>

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text text-transparent mb-2">
            Assessment Builder
          </h1>
          {job && <p className="text-gray-500 text-sm">{job.title}</p>}
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowPreview(true)}
            className="btn btn-secondary flex items-center"
            disabled={!assessment.sections?.length}
          >
            <Eye className="h-4 w-4 mr-2" />
            Preview
          </button>
          <button
            onClick={() => saveMutation.mutate()}
            className="btn btn-primary flex items-center shadow-lg shadow-primary-500/30"
            disabled={saveMutation.isPending}
          >
            <Save className="h-4 w-4 mr-2" />
            {saveMutation.isPending ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {/* Title */}
      <div className="card p-6 mb-6 animate-slide-up">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Assessment Title
        </label>
        <input
          type="text"
          value={assessment.title || ''}
          onChange={(e) => setAssessment(prev => ({ ...prev, title: e.target.value }))}
          className="input"
          placeholder="e.g., Technical Assessment"
        />
      </div>

      {/* Sections */}
      <div className="space-y-6">
        {assessment.sections?.map((section, idx) => (
          <div key={section.id} className="card p-6 animate-slide-up" style={{ animationDelay: `${idx * 50}ms` }}>
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center space-x-2">
                <GripVertical className="h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={section.title}
                  onChange={(e) => updateSection(section.id, { title: e.target.value })}
                  className="text-xl font-bold text-gray-900 border-none focus:outline-none focus:ring-0 p-0"
                  placeholder="Section Title"
                />
              </div>
              <button
                onClick={() => deleteSection(section.id)}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>

            <input
              type="text"
              value={section.description || ''}
              onChange={(e) => updateSection(section.id, { description: e.target.value })}
              className="input mb-4"
              placeholder="Section description (optional)"
            />

            {/* Questions */}
            <div className="space-y-4">
              {section.questions.map((question, questionIndex) => (
                <QuestionEditor
                  key={question.id}
                  question={question}
                  questionNumber={questionIndex + 1}
                  allQuestions={section.questions}
                  onUpdate={(updates) => updateQuestion(section.id, question.id, updates)}
                  onDelete={() => deleteQuestion(section.id, question.id)}
                />
              ))}
            </div>

            <button
              onClick={() => addQuestion(section.id)}
              className="mt-4 btn btn-secondary btn-sm flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Question
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={addSection}
        className="mt-6 btn btn-primary flex items-center"
      >
        <Plus className="h-4 w-4 mr-2" />
        Add Section
      </button>
    </div>
  );
}

