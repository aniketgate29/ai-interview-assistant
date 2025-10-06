import React from 'react';
import { Layout, Row, Col, Card, Typography } from 'antd';
import { UserOutlined, DashboardOutlined } from '@ant-design/icons';
import IntervieweeTab from '../pages/IntervieweeTab';
import InterviewerTab from '../pages/InterviewerTab';

const { Header, Content } = Layout;
const { Title } = Typography;

const AppLayout: React.FC = () => {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header>
        <Title level={3} style={{ color: 'white', margin: 0, lineHeight: '64px' }}>
          AI Interview Assistant
        </Title>
      </Header>
      <Content style={{ padding: '24px', background: '#f0f2f5' }}>
        <Row gutter={[24, 24]}>
          <Col xs={24} lg={12}>
            <Card 
              title={
                <span>
                  <UserOutlined style={{ marginRight: 8 }} />
                  Interviewee Panel
                </span>
              }
            >
              <IntervieweeTab />
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card 
              title={
                <span>
                  <DashboardOutlined style={{ marginRight: 8 }} />
                  Interviewer Dashboard
                </span>
              }
            >
              <InterviewerTab />
            </Card>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
};

export default AppLayout;