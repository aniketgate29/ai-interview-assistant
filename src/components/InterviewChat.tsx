import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Input, Button, Card, Typography, List, Progress, Alert, Result, Space, Spin, Modal } from 'antd';
import { SendOutlined, PauseOutlined, CheckCircleOutlined, HomeOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { RootState } from '../store';
import { 
  startInterview, answerQuestion, nextQuestion, setTimer, startTimer, stopTimer,
  completeInterview, pauseInterview, resumeInterview, updateQuestionScore
} from '../store/interviewSlice';
import { updateCandidate, addChatMessage, clearCurrentCandidate } from '../store/candidateSlice';
import { AIService } from '../services/aiService';
import type { Question as AIServiceQuestion, AIEvaluation } from '../services/aiService';
import type { Question } from '../types';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { confirm } = Modal;

interface ChatMessage {
  id: string;
  type: 'ai' | 'user' | 'system';
  content: string;
  timestamp: number;
  questionId?: string;
}

const InterviewChat: React.FC = () => {
  const dispatch = useDispatch();
  const { currentCandidateId, candidates, chatMessages } = useSelector((state: RootState) => state.candidates);
  const { currentInterview, isInterviewInProgress, timer, isTimerRunning } = useSelector((state: RootState) => state.interview);
  
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [interviewCompleted, setInterviewCompleted] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentCandidate = currentCandidateId ? candidates.find(c => c.id === currentCandidateId) : null;
  const candidateMessages = currentCandidateId ? chatMessages[currentCandidateId] || [] : [];

  useEffect(() => {
    if (currentCandidate && !currentInterview && !isInterviewInProgress && !interviewCompleted) {
      startNewInterview();
    }
  }, [currentCandidate, currentInterview, isInterviewInProgress, interviewCompleted]);

  useEffect(() => {
    if (isTimerRunning && timer > 0) {
      const interval = setInterval(() => {
        dispatch(setTimer(timer - 1));
      }, 1000);
      return () => clearInterval(interval);
    } else if (isTimerRunning && timer === 0) {
      handleTimeUp();
    }
  }, [timer, isTimerRunning, dispatch]);

  useEffect(() => {
    scrollToBottom();
  }, [candidateMessages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const showErrorAlert = (message: string) => {
    Modal.error({
      title: 'Interview Error',
      content: message,
      okText: 'OK',
      onOk: () => handleBackToHome(),
    });
  };

  const startNewInterview = async () => {
    if (!currentCandidateId) return;
    
    setIsGeneratingQuestions(true);
    setError(null);
    
    try {
      console.log('🔄 Starting AI question generation...');
      const questions = await AIService.generateQuestions();
      console.log('✅ AI questions generated:', questions);
      
      const interview = {
        candidateId: currentCandidateId,
        questions,
        currentQuestionIndex: 0,
        isCompleted: false,
        startTime: Date.now(),
      };

      dispatch(startInterview(interview));
      dispatch(updateCandidate({ 
        id: currentCandidateId, 
        status: 'in-progress',
        currentQuestion: 0,
        startTime: Date.now()
      }));

      // DON'T add the first question to chat - it will be displayed in the input section only
      // This prevents duplicate display of the first question

      const firstQuestion = questions[0];
      dispatch(setTimer(firstQuestion.timeLimit));
      dispatch(startTimer());
      
    } catch (error) {
      console.error('Failed to start interview:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to generate interview questions';
      setError(errorMessage);
      
      showErrorAlert(
        `Cannot start interview: ${errorMessage}\n\nPlease check:\n• Your internet connection\n• Hugging Face API key in .env file\n• Or try again later`
      );
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  const handleTimeUp = async () => {
    if (!currentInterview || !currentCandidateId) return;
    const currentQuestion = currentInterview.questions[currentInterview.currentQuestionIndex];
    await submitAnswer(currentQuestion.id, '');
  };

  // Safe conversion function that handles missing properties
  const convertToAIServiceQuestion = (question: Question): AIServiceQuestion => {
    const questionWithAny = question as any;
    
    return {
      id: question.id,
      text: question.text,
      type: question.type,
      timeLimit: question.timeLimit,
      category: questionWithAny.category || 'General',
      keywords: questionWithAny.keywords || getDefaultKeywords(question.type, questionWithAny.category)
    };
  };

  const getDefaultKeywords = (type: string, category?: string): string[] => {
    const baseKeywords = ['react', 'javascript', 'node', 'component', 'state', 'api'];
    
    if (type === 'easy') {
      return [...baseKeywords, 'basic', 'fundamental', 'simple'];
    } else if (type === 'medium') {
      return [...baseKeywords, 'advanced', 'optimization', 'performance'];
    } else {
      return [...baseKeywords, 'architecture', 'scalability', 'security', 'design'];
    }
  };

  const submitAnswer = async (questionId: string, answer: string) => {
    if (!currentInterview || !currentCandidateId) return;

    setIsSubmitting(true);
    setIsEvaluating(true);
    setError(null);
    dispatch(stopTimer());

    // Add user's answer to chat
    dispatch(addChatMessage({
      candidateId: currentCandidateId,
      message: {
        id: `a-${questionId}`,
        type: 'user',
        content: answer || '(No answer provided - time expired)',
        timestamp: Date.now(),
        questionId,
      },
    }));

    dispatch(answerQuestion({ questionId, answer }));

    const question = currentInterview.questions.find(q => q.id === questionId);
    if (question) {
      try {
        console.log('🔄 Starting AI evaluation...');
        const aiServiceQuestion = convertToAIServiceQuestion(question);
        const evaluation = await AIService.evaluateAnswer(aiServiceQuestion, answer);
        console.log('✅ AI evaluation completed:', evaluation);
        
        dispatch(updateQuestionScore({
          questionId,
          score: evaluation.score,
          feedback: evaluation.feedback || `AI evaluated: ${evaluation.score}/10`
        }));

        // Add AI evaluation to chat - SHOW ONLY SCORE, NO FEEDBACK
        dispatch(addChatMessage({
          candidateId: currentCandidateId,
          message: {
            id: `e-${questionId}`,
            type: 'ai',
            content: `🤖 **Score: ${evaluation.score}/10**`,
            timestamp: Date.now(),
            questionId,
          },
        }));

      } catch (error) {
        console.error('AI evaluation failed:', error);
        
        const aiServiceQuestion = convertToAIServiceQuestion(question);
        const fallbackScore = calculateFallbackScore(answer, aiServiceQuestion);
        
        dispatch(updateQuestionScore({
          questionId,
          score: fallbackScore.score,
          feedback: fallbackScore.feedback || `Fallback score: ${fallbackScore.score}/10`
        }));

        // Add fallback evaluation to chat - SHOW ONLY SCORE, NO FEEDBACK
        dispatch(addChatMessage({
          candidateId: currentCandidateId,
          message: {
            id: `e-${questionId}`,
            type: 'ai',
            content: `📊 **Score: ${fallbackScore.score}/10**`,
            timestamp: Date.now(),
            questionId,
          },
        }));
      } finally {
        setIsEvaluating(false);
      }
    }

    // Move to next question or complete interview
    if (currentInterview.currentQuestionIndex < currentInterview.questions.length - 1) {
      dispatch(nextQuestion());
      const nextQ = currentInterview.questions[currentInterview.currentQuestionIndex + 1];
      
      setTimeout(() => {
        // Add next question to chat
        dispatch(addChatMessage({
          candidateId: currentCandidateId,
          message: {
            id: `q-${nextQ.id}`,
            type: 'ai',
            content: `**Question (${nextQ.type.toUpperCase()}):** ${nextQ.text}\n\n⏰ Time: ${nextQ.timeLimit} seconds`,
            timestamp: Date.now(),
            questionId: nextQ.id,
          },
        }));

        dispatch(setTimer(nextQ.timeLimit));
        dispatch(startTimer());
      }, 1000);
    } else {
      await completeInterviewProcess();
    }

    setIsSubmitting(false);
    setCurrentAnswer('');
  };

  const calculateFallbackScore = (answer: string, question: AIServiceQuestion): AIEvaluation => {
    if (!answer || answer.trim().length === 0) {
      return { score: 1, feedback: "No answer provided" };
    }

    const answerLower = answer.toLowerCase();
    const keywords = question.keywords || [];
    
    const matchedKeywords = keywords.filter(keyword => 
      answerLower.includes(keyword.toLowerCase())
    );
    
    const keywordMatchRatio = keywords.length > 0 ? matchedKeywords.length / keywords.length : 0;
    
    let baseScore = keywordMatchRatio * 7;
    
    let qualityScore = 0;
    
    const wordCount = answer.split(/\s+/).length;
    if (wordCount > 100) qualityScore += 1;
    else if (wordCount > 50) qualityScore += 0.5;
    
    const sentenceEndings = answer.match(/[.!?]/g);
    if (answer.includes('\n') || (sentenceEndings && sentenceEndings.length > 2)) {
      qualityScore += 1;
    }
    
    if (answerLower.includes('example') || answerLower.includes('for instance') || answer.includes('e.g.')) {
      qualityScore += 1;
    }
    
    const totalScore = Math.min(10, baseScore + qualityScore);
    
    const finalScore = Math.round(totalScore * 2) / 2;
    
    return {
      score: finalScore,
      feedback: `Scored based on keyword matches and answer quality.`
    };
  };

  const completeInterviewProcess = async () => {
    if (!currentInterview || !currentCandidateId) return;

    const scores = currentInterview.questions.map(q => q.score || 0).filter(score => score > 0);
    const totalScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    
    let summary = '';
    try {
      console.log('🔄 Generating AI summary...');
      summary = await AIService.generateSummary(scores);
      console.log('✅ AI summary generated:', summary);
    } catch (error) {
      console.error('Summary generation failed:', error);
      summary = `🎯 Interview completed! Average score: ${totalScore.toFixed(1)}/10\n\nPerformance: ${
        totalScore >= 8 ? 'Excellent' : 
        totalScore >= 6 ? 'Good' : 
        totalScore >= 4 ? 'Average' : 'Needs improvement'
      }`;
    }

    setFinalScore(totalScore);
    
    dispatch(updateCandidate({ 
      id: currentCandidateId, 
      status: 'completed',
      score: totalScore,
      summary,
      endTime: Date.now(),
      currentQuestion: currentInterview.questions.length
    }));

    dispatch(completeInterview());
    
    dispatch(addChatMessage({
      candidateId: currentCandidateId,
      message: {
        id: 'complete',
        type: 'system',
        content: `🎉 **Interview Completed!**\n\n🏆 **Final Score: ${totalScore.toFixed(1)}/10**\n\n**Summary:**\n${summary}`,
        timestamp: Date.now(),
      },
    }));

    setInterviewCompleted(true);
  };

  const handlePauseResume = () => {
    if (isTimerRunning) {
      dispatch(pauseInterview());
    } else {
      dispatch(resumeInterview());
    }
  };

  const handleSubmit = () => {
    if (!currentInterview || !currentAnswer.trim()) {
      Modal.warning({
        title: 'Empty Answer',
        content: 'Please provide an answer before submitting.',
        okText: 'OK',
      });
      return;
    }
    const currentQuestion = currentInterview.questions[currentInterview.currentQuestionIndex];
    submitAnswer(currentQuestion.id, currentAnswer);
  };

  const handleBackToHome = () => {
    dispatch(clearCurrentCandidate());
    dispatch(completeInterview());
    setInterviewCompleted(false);
    setError(null);
  };

  const handleRetryInterview = () => {
    setError(null);
    setInterviewCompleted(false);
    startNewInterview();
  };

  if (isGeneratingQuestions) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <Spin size="large" />
        <Title level={4} style={{ marginTop: '20px' }}>Generating AI Interview Questions</Title>
        <Text type="secondary">Creating unique questions using AI... This may take a moment.</Text>
      </div>
    );
  }

  if (error && !currentInterview) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <Result
          status="error"
          title="Failed to Start Interview"
          subTitle={error}
          extra={[
            <Button key="retry" type="primary" onClick={handleRetryInterview}>
              Retry Interview
            </Button>,
            <Button key="home" onClick={handleBackToHome}>
              Back to Home
            </Button>,
          ]}
        />
      </div>
    );
  }

  if (interviewCompleted) {
    return (
      <div style={{ textAlign: 'center' }}>
        <Card>
          <Result
            icon={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
            title="Interview Completed Successfully!"
            subTitle={`Final Score: ${finalScore.toFixed(1)}/10`}
            extra={[
              <Button key="home" type="primary" onClick={handleBackToHome}>
                <HomeOutlined /> Back to Home
              </Button>,
            ]}
          />
        </Card>
      </div>
    );
  }

  if (!currentInterview || !currentCandidate) {
    return (
      <Alert 
        message="No active interview" 
        description="Please select a candidate to start the interview."
        type="info" 
        showIcon
        style={{ margin: '20px' }}
      />
    );
  }

  const currentQuestion = currentInterview.questions[currentInterview.currentQuestionIndex];
  const progress = ((currentInterview.currentQuestionIndex + 1) / currentInterview.questions.length) * 100;
  const timeColor = timer < 10 ? '#ff4d4f' : timer < 30 ? '#faad14' : '#52c41a';

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '16px' }}>
      {error && (
        <Alert 
          message="Notice" 
          description={error} 
          type="warning" 
          showIcon 
          closable 
          style={{ marginBottom: '16px' }}
          onClose={() => setError(null)}
        />
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <Title level={4}>🤖 AI-Powered Full Stack Interview</Title>
        <Space>
          <Text strong>Question {currentInterview.currentQuestionIndex + 1} of {currentInterview.questions.length}</Text>
          <Button 
            icon={<PauseOutlined />} 
            onClick={handlePauseResume}
            disabled={!isTimerRunning && timer === 0}
          >
            {isTimerRunning ? 'Pause' : 'Resume'}
          </Button>
        </Space>
      </div>

      <Progress 
        percent={Math.round(progress)} 
        status="active" 
        style={{ marginBottom: '16px' }} 
      />
      
      {/* Chat History - Shows previous questions and answers */}
      <Card 
        style={{ marginBottom: '16px', height: '400px', overflow: 'auto' }}
        bodyStyle={{ padding: '16px' }}
      >
        <List
          dataSource={candidateMessages}
          renderItem={(message: ChatMessage) => (
            <List.Item 
              style={{ 
                padding: '8px 0', 
                justifyContent: message.type === 'user' ? 'flex-end' : 'flex-start' 
              }}
            >
              <div style={{
                maxWidth: '80%',
                padding: '12px 16px',
                borderRadius: '12px',
                background: message.type === 'user' ? '#1890ff' : 
                           message.type === 'system' ? '#f6ffed' : 
                           message.type === 'ai' ? '#e6f7ff' : '#f0f0f0',
                color: message.type === 'user' ? 'white' : 'black',
                border: message.type === 'system' ? '1px solid #b7eb8f' : 
                        message.type === 'ai' ? '1px solid #91d5ff' : 'none',
              }}>
                <Text style={{ whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>
                  {message.content}
                </Text>
                <br />
                <Text 
                  type="secondary" 
                  style={{ 
                    fontSize: '12px', 
                    opacity: 0.7,
                    color: message.type === 'user' ? 'rgba(255,255,255,0.7)' : undefined 
                  }}
                >
                  {new Date(message.timestamp).toLocaleTimeString()}
                </Text>
              </div>
            </List.Item>
          )}
        />
        {isEvaluating && (
          <div style={{ textAlign: 'center', padding: '16px' }}>
            <Spin size="small" />
            <Text type="secondary" style={{ marginLeft: '8px' }}>🤖 AI is evaluating your answer...</Text>
          </div>
        )}
        <div ref={messagesEndRef} />
      </Card>

      {/* Current Question Input Section - Only ONE question displayed here */}
      {!currentInterview.isCompleted && (
        <Card>
          <div style={{ marginBottom: '16px' }}>
            <Text strong style={{ display: 'block', marginBottom: '8px' }}>
              Question {currentInterview.currentQuestionIndex + 1} of {currentInterview.questions.length} ({currentQuestion.type.toUpperCase()})
            </Text>
            <Text style={{ fontSize: '16px', lineHeight: '1.5', display: 'block' }}>
              {currentQuestion.text}
            </Text>
          </div>
          
          <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Text strong>Time Remaining: </Text>
            <Text 
              strong 
              style={{ 
                color: timeColor,
                fontSize: '16px',
                fontFamily: 'monospace'
              }}
            >
              {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}
            </Text>
            <Text type="secondary">({currentQuestion.timeLimit} seconds total)</Text>
          </div>

          <TextArea
            value={currentAnswer}
            onChange={(e) => setCurrentAnswer(e.target.value)}
            placeholder="Type your answer here... (AI will evaluate your response after submission)"
            rows={4}
            style={{ marginBottom: '16px' }}
            disabled={isSubmitting || !isTimerRunning}
          />

          <Button
            type="primary"
            icon={<SendOutlined />}
            onClick={handleSubmit}
            loading={isSubmitting}
            disabled={!currentAnswer.trim() || !isTimerRunning}
            block
            size="large"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Answer for AI Evaluation'}
          </Button>
          
          {!isTimerRunning && timer === 0 && (
            <Text type="secondary" style={{ display: 'block', textAlign: 'center', marginTop: '8px' }}>
              Time's up! Answer was auto-submitted for AI evaluation.
            </Text>
          )}
        </Card>
      )}
    </div>
  );
};

export default InterviewChat;