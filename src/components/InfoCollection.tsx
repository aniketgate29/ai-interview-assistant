import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Form, Input, Button, Card, Typography, Alert, Space, Tag } from 'antd';
import { CheckCircleOutlined, EditOutlined } from '@ant-design/icons';
import { RootState } from '../store';
import { updateCandidate, addChatMessage } from '../store/candidateSlice';

const { Title, Text } = Typography;

interface InfoCollectionProps {
  onComplete: () => void;
}

const InfoCollection: React.FC<InfoCollectionProps> = ({ onComplete }) => {
  const dispatch = useDispatch();
  const { currentCandidateId, candidates } = useSelector((state: RootState) => state.candidates);
  const currentCandidate = currentCandidateId ? candidates.find(c => c.id === currentCandidateId) : null;

  const [form] = Form.useForm();
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [hasExtractedData, setHasExtractedData] = useState(false);

  useEffect(() => {
    if (currentCandidate) {
      const missing = [];
      if (!currentCandidate.name) missing.push('name');
      if (!currentCandidate.email) missing.push('email');
      if (!currentCandidate.phone) missing.push('phone');
      setMissingFields(missing);

      setHasExtractedData(!!(currentCandidate.name || currentCandidate.email || currentCandidate.phone));

      form.setFieldsValue({
        name: currentCandidate.name || '',
        email: currentCandidate.email || '',
        phone: currentCandidate.phone || '',
      });
    }
  }, [currentCandidate, form]);

  const handleSubmit = (values: any) => {
    if (currentCandidateId) {
      dispatch(updateCandidate({ id: currentCandidateId, ...values }));
      dispatch(addChatMessage({
        candidateId: currentCandidateId,
        message: {
          id: Date.now().toString(),
          type: 'system',
          content: 'Information collected. Starting interview.',
          timestamp: Date.now(),
        },
      }));
      onComplete();
    }
  };

  if (!currentCandidate) {
    return <Alert message="Please upload resume first." type="error" />;
  }

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto' }}>
      <Title level={3}>Complete Your Information</Title>
      
      {hasExtractedData && (
        <Alert message="Information found in resume" type="info" style={{ marginBottom: '20px' }} />
      )}

      {missingFields.length > 0 && (
        <Alert message={`Please provide: ${missingFields.join(', ')}`} type="warning" style={{ margin: '20px 0' }} />
      )}

      <Card>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            label={
              <Space>
                <Text>Full Name</Text>
                {currentCandidate.name && <Tag color="success">From Resume</Tag>}
              </Space>
            }
            name="name"
            rules={[{ required: true, message: 'Please enter your name' }]}
          >
            <Input size="large" placeholder="John Doe" prefix={<EditOutlined />} />
          </Form.Item>

          <Form.Item
            label={
              <Space>
                <Text>Email</Text>
                {currentCandidate.email && <Tag color="success">From Resume</Tag>}
              </Space>
            }
            name="email"
            rules={[{ required: true, type: 'email', message: 'Please enter valid email' }]}
          >
            <Input size="large" placeholder="email@example.com" prefix={<EditOutlined />} />
          </Form.Item>

          <Form.Item
            label={
              <Space>
                <Text>Phone</Text>
                {currentCandidate.phone && <Tag color="success">From Resume</Tag>}
              </Space>
            }
            name="phone"
            rules={[{ required: true, message: 'Please enter phone number' }]}
          >
            <Input size="large" placeholder="+1 (555) 123-4567" prefix={<EditOutlined />} />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" size="large" block>
              Start Interview
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default InfoCollection;