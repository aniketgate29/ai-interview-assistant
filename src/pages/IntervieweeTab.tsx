import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Card, Steps, Alert, Button } from 'antd';
import { RootState } from '../store';
import ResumeUpload from '../components/ResumeUpload';
import InfoCollection from '../components/InfoCollection';
import InterviewChat from '../components/InterviewChat';
import WelcomeBackModal from '../components/WelcomeBackModal';
import { clearCurrentCandidate, resetCandidates } from '../store/candidateSlice';
import { resetInterview } from '../store/interviewSlice';

const { Step } = Steps;

const IntervieweeTab: React.FC = () => {
  const dispatch = useDispatch();
  const { currentCandidateId, candidates } = useSelector((state: RootState) => state.candidates);
  const { currentInterview, isInterviewInProgress } = useSelector((state: RootState) => state.interview);
  
  const currentCandidate = currentCandidateId ? candidates.find(c => c.id === currentCandidateId) : null;

  const [currentStep, setCurrentStep] = useState(0);
  const [showWelcomeBack, setShowWelcomeBack] = useState(false);

  useEffect(() => {
    if (currentCandidate) {
      let step = 0;
      if (currentCandidate.status === 'completed') {
        step = 2;
      } else if (currentCandidate.status === 'in-progress') {
        setShowWelcomeBack(true);
        step = 2;
      } else if (currentCandidate.name && currentCandidate.email && currentCandidate.phone) {
        step = 2;
      } else if (currentCandidate.name || currentCandidate.email || currentCandidate.phone) {
        step = 1;
      }
      setCurrentStep(step);
    } else {
      setCurrentStep(0);
    }
  }, [currentCandidate]);

  const handleCloseWelcomeBack = () => {
    setShowWelcomeBack(false);
  };

  const handleNewInterview = () => {
    dispatch(clearCurrentCandidate());
    dispatch(resetInterview());
    setShowWelcomeBack(false);
    setCurrentStep(0);
  };

  const handleResetAll = () => {
    dispatch(resetCandidates());
    dispatch(resetInterview());
    setCurrentStep(0);
  };

  const getInterviewProgress = () => {
    if (!currentInterview) return 0;
    return ((currentInterview.currentQuestionIndex + 1) / currentInterview.questions.length) * 100;
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return <ResumeUpload onComplete={() => setCurrentStep(1)} />;
      case 1:
        return <InfoCollection onComplete={() => setCurrentStep(2)} />;
      case 2:
        return <InterviewChat />;
      default:
        return <ResumeUpload onComplete={() => setCurrentStep(1)} />;
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ flex: 1 }}>
          <Steps current={currentStep}>
            <Step title="Upload Resume" />
            <Step title="Complete Info" />
            <Step title="Interview" />
          </Steps>
        </div>
        <Button onClick={handleResetAll} style={{ marginLeft: '16px' }}>
          Start Over
        </Button>
      </div>

      {renderStepContent()}

      <WelcomeBackModal
        visible={showWelcomeBack}
        onContinue={handleCloseWelcomeBack}
        onNewInterview={handleNewInterview}
        candidateName={currentCandidate?.name}
        progress={getInterviewProgress()}
        currentQuestion={currentInterview?.currentQuestionIndex || 0}
        totalQuestions={currentInterview?.questions.length || 6}
      />
    </div>
  );
};

export default IntervieweeTab;