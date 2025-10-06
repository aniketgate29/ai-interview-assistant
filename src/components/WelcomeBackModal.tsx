import React from 'react';
import { Modal, Button, Typography, Card, Space, Progress } from 'antd';
import { PlayCircleOutlined, UserOutlined, ClockCircleOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

interface WelcomeBackModalProps {
  visible: boolean;
  onContinue: () => void;
  onNewInterview: () => void;
  candidateName?: string;
  progress?: number;
  currentQuestion?: number;
  totalQuestions?: number;
}

const WelcomeBackModal: React.FC<WelcomeBackModalProps> = ({
  visible,
  onContinue,
  onNewInterview,
  candidateName = 'Candidate',
  progress = 0,
  currentQuestion = 0,
  totalQuestions = 6,
}) => {
  return (
    <Modal
      title="Welcome Back!"
      open={visible}
      onCancel={onContinue}
      footer={[
        <Button key="new" onClick={onNewInterview}>
          Start New Interview
        </Button>,
        <Button key="continue" type="primary" onClick={onContinue}>
          <Space><PlayCircleOutlined />Continue Interview</Space>
        </Button>,
      ]}
      width={600}
    >
      <div style={{ textAlign: 'center', padding: '20px 0' }}>
        <Title level={4}>Unfinished Interview Found</Title>
        
        <Card style={{ margin: '20px 0', textAlign: 'left' }}>
          <Space direction="vertical" style={{ width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Space><UserOutlined /><Text strong>Candidate:</Text></Space>
              <Text>{candidateName}</Text>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Space><ClockCircleOutlined /><Text strong>Progress:</Text></Space>
              <Text>Question {currentQuestion + 1} of {totalQuestions}</Text>
            </div>
            
            <Progress percent={Math.round(progress)} status="active" />
          </Space>
        </Card>

        <Text type="secondary">
          Continue with {candidateName}'s interview or start a new one.
        </Text>
      </div>
    </Modal>
  );
};

export default WelcomeBackModal;