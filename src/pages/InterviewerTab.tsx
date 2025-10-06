import React, { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Table, Typography, Input, Tag, Modal, List, Descriptions, Badge, Button, Space, Progress, Empty, Divider, Card, Row, Col, Statistic, Timeline, Collapse } from 'antd';
import { SearchOutlined, EyeOutlined, MessageOutlined, UserOutlined, SortAscendingOutlined, SortDescendingOutlined, FileTextOutlined, ClockCircleOutlined, StarOutlined, CalendarOutlined, BarChartOutlined, PhoneOutlined, MailOutlined, DownloadOutlined } from '@ant-design/icons';
import { RootState } from '../store';
import { Candidate, ChatMessage, Question } from '../types';
import DataBackup from '../components/DataBackup';

const { Title, Text } = Typography;
const { Search } = Input;
const { Panel } = Collapse;

const InterviewerTab: React.FC = () => {
  const { candidates, chatMessages } = useSelector((state: RootState) => state.candidates);
  const [searchText, setSearchText] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'chat' | 'summary'>('profile');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const filteredAndSortedCandidates = useMemo(() => {
    const filtered = candidates.filter(candidate =>
      candidate.name.toLowerCase().includes(searchText.toLowerCase()) ||
      candidate.email.toLowerCase().includes(searchText.toLowerCase()) ||
      candidate.phone.toLowerCase().includes(searchText.toLowerCase())
    );

    const completedInterviews = filtered.filter(candidate => candidate.status === 'completed');

    return completedInterviews.sort((a, b) => {
      return sortOrder === 'desc' ? (b.score || 0) - (a.score || 0) : (a.score || 0) - (b.score || 0);
    });
  }, [candidates, searchText, sortOrder]);

  const getCandidateMessages = (candidateId: string): ChatMessage[] => {
    return chatMessages[candidateId] || [];
  };

  const handleViewDetails = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setActiveTab('profile');
    setIsModalVisible(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in-progress': return 'processing';
      default: return 'default';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'green';
    if (score >= 6) return 'orange';
    return 'red';
  };

  const getScoreLevel = (score: number) => {
    if (score >= 8) return 'Excellent';
    if (score >= 6) return 'Good';
    if (score >= 4) return 'Average';
    return 'Needs Improvement';
  };

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateInterviewDuration = (startTime?: number, endTime?: number) => {
    if (!startTime || !endTime) return 'N/A';
    const duration = endTime - startTime;
    const minutes = Math.floor(duration / 60000);
    const seconds = Math.floor((duration % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  };

  const downloadResume = (candidate: Candidate) => {
    if (!candidate.resumeText) return;
    
    const element = document.createElement('a');
    const file = new Blob([candidate.resumeText], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${candidate.name.replace(/\s+/g, '_')}_Resume.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const columns = [
    {
      title: 'Candidate',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: Candidate) => (
        <Space>
          <UserOutlined />
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '13px' }}>{name}</div>
            <Text type="secondary" style={{ fontSize: '11px' }}>{record.email}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
      render: (phone: string) => (
        <Space>
          <PhoneOutlined />
          <Text style={{ fontSize: '12px' }}>{phone}</Text>
        </Space>
      ),
      width: 120,
    },
    {
      title: (
        <Space>
          Score
          <Button
            type="text"
            size="small"
            icon={sortOrder === 'desc' ? <SortDescendingOutlined /> : <SortAscendingOutlined />}
            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
          />
        </Space>
      ),
      dataIndex: 'score',
      key: 'score',
      render: (score: number) => (
        <Space>
          <Progress 
            percent={score * 10} 
            size="small" 
            strokeColor={getScoreColor(score)} 
            format={() => `${score?.toFixed(1)}`} 
          />
          <Tag color={getScoreColor(score)}>{score?.toFixed(1)}</Tag>
        </Space>
      ),
      width: 120,
    },
    {
      title: 'Interview Date',
      key: 'date',
      render: (record: Candidate) => (
        <div>
          <Text style={{ fontSize: '11px' }}>{formatDate(record.startTime)}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: '10px' }}>
            {formatTime(record.startTime)} - {formatTime(record.endTime)}
          </Text>
        </div>
      ),
      width: 140,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: Candidate) => (
        <Button icon={<EyeOutlined />} onClick={() => handleViewDetails(record)} size="small">
          Details
        </Button>
      ),
      width: 100,
    },
  ];

  const renderProfileTab = () => (
    <div>
      <Descriptions bordered column={1} size="small">
        <Descriptions.Item label="Name">
          <Space>
            <UserOutlined />
            {selectedCandidate?.name}
          </Space>
        </Descriptions.Item>
        <Descriptions.Item label="Email">
          <Space>
            <MailOutlined />
            {selectedCandidate?.email}
          </Space>
        </Descriptions.Item>
        <Descriptions.Item label="Phone">
          <Space>
            <PhoneOutlined />
            {selectedCandidate?.phone}
          </Space>
        </Descriptions.Item>
        <Descriptions.Item label="Status">
          <Tag color={getStatusColor(selectedCandidate?.status || '')}>
            {selectedCandidate?.status?.toUpperCase()}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Current Question">
          <Text>{selectedCandidate?.currentQuestion || 0}</Text>
        </Descriptions.Item>
        <Descriptions.Item label="Interview Duration">
          <Space>
            <ClockCircleOutlined />
            {calculateInterviewDuration(selectedCandidate?.startTime, selectedCandidate?.endTime)}
            {selectedCandidate?.interviewDuration && (
              <Text type="secondary">(Recorded: {selectedCandidate.interviewDuration}s)</Text>
            )}
          </Space>
        </Descriptions.Item>
        <Descriptions.Item label="Interview Timeline">
          <div style={{ fontSize: '12px' }}>
            <div><strong>Started:</strong> {formatTime(selectedCandidate?.startTime)}</div>
            <div><strong>Completed:</strong> {formatTime(selectedCandidate?.endTime)}</div>
            <div><strong>Date:</strong> {formatDate(selectedCandidate?.startTime)}</div>
          </div>
        </Descriptions.Item>
        <Descriptions.Item label="Paused Status">
          <Tag color={selectedCandidate?.paused ? 'orange' : 'green'}>
            {selectedCandidate?.paused ? 'PAUSED' : 'ACTIVE'}
          </Tag>
        </Descriptions.Item>
      </Descriptions>
    </div>
  );

  const renderChatTab = () => {
    const messages = selectedCandidate ? getCandidateMessages(selectedCandidate.id) : [];
    return (
      <div style={{ maxHeight: '400px', overflow: 'auto' }}>
        <Title level={5}>Interview Conversation</Title>
        {messages.length > 0 ? (
          <List
            dataSource={messages}
            renderItem={(message) => (
              <List.Item style={{ padding: '4px 0' }}>
                <div style={{
                  padding: '8px',
                  borderRadius: '6px',
                  background: message.type === 'user' ? '#1890ff' : 
                             message.type === 'system' ? '#f6ffed' : 
                             message.type === 'ai' ? '#e6f7ff' : '#f0f0f0',
                  color: message.type === 'user' ? 'white' : 'black',
                  width: '100%',
                  border: message.type === 'system' ? '1px solid #b7eb8f' : 
                          message.type === 'ai' ? '1px solid #91d5ff' : 'none',
                }}>
                  <Text style={{ whiteSpace: 'pre-wrap', fontSize: '12px' }}>{message.content}</Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: '10px' }}>
                    {new Date(message.timestamp).toLocaleTimeString()}
                  </Text>
                </div>
              </List.Item>
            )}
          />
        ) : (
          <Empty description="No chat messages" />
        )}
      </div>
    );
  };

  const renderSummaryTab = () => {
    const score = selectedCandidate?.score || 0;
    
    return (
      <div>
        {/* Performance Overview Cards */}
        <Row gutter={16} style={{ marginBottom: '16px' }}>
          <Col span={8}>
            <Card size="small">
              <Statistic
                title="Overall Score"
                value={score}
                precision={1}
                suffix="/10"
                valueStyle={{ color: getScoreColor(score) }}
                prefix={<StarOutlined />}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small">
              <Statistic
                title="Performance Level"
                value={getScoreLevel(score)}
                valueStyle={{ color: getScoreColor(score), fontSize: '14px' }}
                prefix={<BarChartOutlined />}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small">
              <Statistic
                title="Current Question"
                value={selectedCandidate?.currentQuestion || 0}
                prefix={<FileTextOutlined />}
              />
            </Card>
          </Col>
        </Row>

        {/* Interview Timeline */}
        <Card size="small" title="Interview Timeline" style={{ marginBottom: '16px' }}>
          <Timeline>
            <Timeline.Item 
              color="green" 
              dot={<CalendarOutlined />}
            >
              <p style={{ margin: 0 }}><strong>Started:</strong> {formatTime(selectedCandidate?.startTime)}</p>
              <p style={{ margin: 0, fontSize: '12px' }}>{formatDate(selectedCandidate?.startTime)}</p>
            </Timeline.Item>
            <Timeline.Item 
              color="blue" 
              dot={<ClockCircleOutlined />}
            >
              <p style={{ margin: 0 }}><strong>Duration:</strong> {calculateInterviewDuration(selectedCandidate?.startTime, selectedCandidate?.endTime)}</p>
              {selectedCandidate?.interviewDuration && (
                <p style={{ margin: 0, fontSize: '12px' }}>Recorded: {selectedCandidate.interviewDuration} seconds</p>
              )}
            </Timeline.Item>
            <Timeline.Item 
              color="red" 
              dot={<CalendarOutlined />}
            >
              <p style={{ margin: 0 }}><strong>Completed:</strong> {formatTime(selectedCandidate?.endTime)}</p>
              <p style={{ margin: 0, fontSize: '12px' }}>{formatDate(selectedCandidate?.endTime)}</p>
            </Timeline.Item>
          </Timeline>
        </Card>

        {/* Resume Section - Only Download Option */}
        <Card 
          size="small" 
          title={
            <Space>
              <FileTextOutlined />
              Candidate Resume
            </Space>
          } 
          style={{ marginBottom: '16px' }}
        >
          {selectedCandidate?.resumeText ? (
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <FileTextOutlined style={{ fontSize: '48px', color: '#1890ff', marginBottom: '16px' }} />
              <Title level={4} style={{ marginBottom: '8px' }}>Resume Available</Title>
              <Text type="secondary" style={{ display: 'block', marginBottom: '16px' }}>
                Click the button below to download the candidate's resume
              </Text>
              <Button 
                type="primary" 
                icon={<DownloadOutlined />} 
                onClick={() => downloadResume(selectedCandidate)}
                size="large"
              >
                Download Resume
              </Button>
              <div style={{ marginTop: '8px' }}>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  File: {selectedCandidate.name.replace(/\s+/g, '_')}_Resume.txt
                </Text>
              </div>
            </div>
          ) : (
            <Empty 
              description="No resume provided" 
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          )}
        </Card>

        {/* AI Assessment */}
        <Card size="small" title="AI Assessment Summary">
          <div style={{ 
            padding: '12px', 
            backgroundColor: '#e6f7ff', 
            borderRadius: '6px',
            border: '1px solid #91d5ff'
          }}>
            <Text style={{ whiteSpace: 'pre-wrap', fontSize: '13px', lineHeight: '1.6' }}>
              {selectedCandidate?.summary || 'No summary available. The AI assessment will provide detailed feedback on technical skills, problem-solving abilities, and overall performance.'}
            </Text>
          </div>
        </Card>
      </div>
    );
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ marginBottom: '16px' }}>
        <Search
          placeholder="Search candidates by name, email or phone..."
          onSearch={setSearchText}
          style={{ marginBottom: '12px' }}
          prefix={<SearchOutlined />}
        />
        
        <DataBackup />
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text type="secondary">
            <UserOutlined /> {filteredAndSortedCandidates.length} completed interviews
          </Text>
          <Text type="secondary">
            Sort: Score {sortOrder === 'desc' ? 'High to Low' : 'Low to High'}
          </Text>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        <Table
          columns={columns}
          dataSource={filteredAndSortedCandidates.map(candidate => ({ ...candidate, key: candidate.id }))}
          pagination={{ pageSize: 5 }}
          locale={{ emptyText: 'No completed interviews found' }}
          size="small"
        />
      </div>

      <Modal
        title={
          <Space>
            <UserOutlined />
            {selectedCandidate?.name}
            <Tag color={getScoreColor(selectedCandidate?.score || 0)}>
              Score: {(selectedCandidate?.score || 0).toFixed(1)}/10
            </Tag>
          </Space>
        }
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={[<Button key="close" onClick={() => setIsModalVisible(false)}>Close</Button>]}
        width={800}
        style={{ top: 20 }}
      >
        <div style={{ marginBottom: '16px' }}>
          <Space>
            <Button
              type={activeTab === 'profile' ? 'primary' : 'default'}
              icon={<UserOutlined />}
              onClick={() => setActiveTab('profile')}
              size="small"
            >
              Profile & Timing
            </Button>
            <Button
              type={activeTab === 'chat' ? 'primary' : 'default'}
              icon={<MessageOutlined />}
              onClick={() => setActiveTab('chat')}
              size="small"
            >
              Chat History
            </Button>
            <Button
              type={activeTab === 'summary' ? 'primary' : 'default'}
              icon={<FileTextOutlined />}
              onClick={() => setActiveTab('summary')}
              size="small"
            >
              Detailed Summary
            </Button>
          </Space>
        </div>

        {activeTab === 'profile' && renderProfileTab()}
        {activeTab === 'chat' && renderChatTab()}
        {activeTab === 'summary' && renderSummaryTab()}
      </Modal>
    </div>
  );
};

export default InterviewerTab;