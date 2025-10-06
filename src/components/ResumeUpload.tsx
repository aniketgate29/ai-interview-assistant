import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Upload, Button, message, Card, Typography, Alert, List, Tag, Space, Modal, Progress, Descriptions, Spin } from 'antd';
import { UploadOutlined, CheckCircleOutlined, CloseCircleOutlined, FileTextOutlined, DownloadOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { ResumeParser, ParsedResume, ValidationResult } from '../services/resumeParser';
import { addCandidate } from '../store/candidateSlice';
import { v4 as uuidv4 } from 'uuid';

const { Title, Text } = Typography;
const { Dragger } = Upload;

interface ResumeUploadProps {
  onComplete: () => void;
}

interface ParsedInfo {
  name: string;
  email: string;
  phone: string;
  text: string;
  validation: ValidationResult;
  fileName: string;
}

const ResumeUpload: React.FC<ResumeUploadProps> = ({ onComplete }) => {
  const dispatch = useDispatch();
  const [isProcessing, setIsProcessing] = useState(false);
  const [parsedInfo, setParsedInfo] = useState<ParsedInfo | null>(null);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileUpload = async (file: File) => {
    console.log('=== FILE UPLOAD STARTED ===');
    console.log('File details:', {
      name: file.name,
      type: file.type,
      size: file.size
    });

    const fileType = file.name.split('.').pop()?.toLowerCase();
    const allowedTypes = ['pdf', 'docx', 'txt', 'doc'];
    
    if (!fileType || !allowedTypes.includes(fileType)) {
      message.error('Please upload PDF, DOCX, or TXT file.');
      return false;
    }

    if (file.size > 10 * 1024 * 1024) {
      message.error('File size must be less than 10MB.');
      return false;
    }

    if (file.size === 0) {
      message.error('File appears to be empty.');
      return false;
    }

    setIsProcessing(true);
    setUploadProgress(0);
    setParsedInfo(null);
    setCurrentFile(file);

    try {
      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 80) {
            clearInterval(progressInterval);
            return 80;
          }
          return prev + 10;
        });
      }, 300);

      console.log('Starting resume parsing...');
      const parsedResume: ParsedResume = await ResumeParser.parseFile(file);
      clearInterval(progressInterval);
      setUploadProgress(100);

      console.log('Parsing completed successfully:', parsedResume);
      
      const validation = ResumeParser.validateParsedInfo(parsedResume);
      setParsedInfo({ 
        ...parsedResume, 
        validation, 
        fileName: file.name 
      });

      // Create candidate data
      const candidateId = uuidv4();
      const newCandidate = {
        id: candidateId,
        name: parsedResume.name || '',
        email: parsedResume.email || '',
        phone: parsedResume.phone || '',
        resumeText: parsedResume.text,
        resumeFile: file,
        score: 0,
        summary: '',
        status: 'pending' as const,
        currentQuestion: 0,
        paused: false,
        startTime: undefined,
        endTime: undefined,
        interviewDuration: undefined,
      };

      console.log('Dispatching candidate to store:', newCandidate);
      dispatch(addCandidate(newCandidate));

      // Show appropriate message based on extraction results
      if (validation.isValid) {
        message.success('🎉 Resume parsed successfully! All information extracted.');
        setTimeout(onComplete, 1500);
      } else {
        const missingCount = validation.missingFields.length;
        message.warning(
          `Resume uploaded! ${missingCount} field${missingCount > 1 ? 's' : ''} need manual input.`
        );
        
        // Show detailed modal for missing fields
        Modal.info({
          title: 'Resume Processing Results',
          width: 600,
          content: (
            <div>
              <Alert
                message="Some information needs your attention"
                description={`We couldn't extract all information automatically. Please review and complete the missing fields.`}
                type="info"
                showIcon
                style={{ marginBottom: '16px' }}
              />
              
              <Descriptions bordered size="small" column={1}>
                <Descriptions.Item label="Name" labelStyle={{ fontWeight: 'bold', width: '120px' }}>
                  <Space>
                    {parsedResume.name ? (
                      <>
                        <CheckCircleOutlined style={{ color: '#52c41a' }} />
                        <Text strong>{parsedResume.name}</Text>
                        <Tag color="success">Extracted</Tag>
                      </>
                    ) : (
                      <>
                        <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
                        <Text type="secondary">Not found</Text>
                        <Tag color="error">Missing</Tag>
                      </>
                    )}
                  </Space>
                </Descriptions.Item>
                
                <Descriptions.Item label="Email" labelStyle={{ fontWeight: 'bold', width: '120px' }}>
                  <Space>
                    {parsedResume.email ? (
                      <>
                        <CheckCircleOutlined style={{ color: '#52c41a' }} />
                        <Text strong>{parsedResume.email}</Text>
                        <Tag color="success">Extracted</Tag>
                      </>
                    ) : (
                      <>
                        <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
                        <Text type="secondary">Not found</Text>
                        <Tag color="error">Missing</Tag>
                      </>
                    )}
                  </Space>
                </Descriptions.Item>
                
                <Descriptions.Item label="Phone" labelStyle={{ fontWeight: 'bold', width: '120px' }}>
                  <Space>
                    {parsedResume.phone ? (
                      <>
                        <CheckCircleOutlined style={{ color: '#52c41a' }} />
                        <Text strong>{parsedResume.phone}</Text>
                        <Tag color="success">Extracted</Tag>
                      </>
                    ) : (
                      <>
                        <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
                        <Text type="secondary">Not found</Text>
                        <Tag color="error">Missing</Tag>
                      </>
                    )}
                  </Space>
                </Descriptions.Item>
              </Descriptions>
              
              <div style={{ marginTop: '16px', padding: '12px', background: '#f0f8ff', borderRadius: '6px', border: '1px solid #91d5ff' }}>
                <Space>
                  <InfoCircleOutlined style={{ color: '#1890ff' }} />
                  <Text type="secondary">
                    <strong>Note:</strong> Missing information will be collected during the interview process. 
                    You can proceed with the current extracted data.
                  </Text>
                </Space>
              </div>
            </div>
          ),
          okText: 'Continue to Interview',
          onOk: onComplete,
        });
      }

    } catch (error) {
      console.error('Resume parsing failed:', error);
      setUploadProgress(0);
      
      let errorMessage = 'Error processing resume. Please try a different file or format.';
      
      if (error instanceof Error) {
        if (error.message.includes('empty') || error.message.includes('read')) {
          errorMessage = 'Unable to read the file content. The file might be corrupted or in an unsupported format.';
        }
      }
      
      message.error(errorMessage);
      
      // Create candidate with fallback data even if parsing fails
      const candidateId = uuidv4();
      const fallbackCandidate = {
        id: candidateId,
        name: '',
        email: '',
        phone: '',
        resumeText: `File: ${file.name}\n\nNote: Unable to automatically extract content from this file. Please enter information manually during the interview.`,
        resumeFile: file,
        score: 0,
        summary: '',
        status: 'pending' as const,
        currentQuestion: 0,
        paused: false,
        startTime: undefined,
        endTime: undefined,
        interviewDuration: undefined,
      };
      
      dispatch(addCandidate(fallbackCandidate));
      
      // Show error modal with options
      Modal.error({
        title: 'Resume Processing Failed',
        width: 500,
        content: (
          <div>
            <Alert
              message="We couldn't process your resume automatically"
              description="This could be because the file format is not fully supported, the file is corrupted, or the text content couldn't be extracted properly."
              type="error"
              showIcon
              style={{ marginBottom: '16px' }}
            />
            <ul style={{ paddingLeft: '20px', marginBottom: '16px' }}>
              <li>Try uploading a different file format (PDF, DOCX, TXT)</li>
              <li>Ensure the file is not password protected</li>
              <li>Try a simpler text-based resume format</li>
            </ul>
            <Text type="secondary">
              You can still proceed and enter your information manually during the interview.
            </Text>
          </div>
        ),
        okText: 'Continue Anyway',
        onOk: onComplete,
      });
    } finally {
      setIsProcessing(false);
      setTimeout(() => setUploadProgress(0), 2000);
    }
    
    return false;
  };

  const uploadProps = {
    beforeUpload: handleFileUpload,
    accept: '.pdf,.docx,.txt,.doc',
    multiple: false,
    showUploadList: false,
    disabled: isProcessing,
  };

  const downloadResumeText = () => {
    if (!parsedInfo?.text) return;
    
    const element = document.createElement('a');
    const file = new Blob([parsedInfo.text], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `resume_content_${Date.now()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const renderParsedInfo = () => {
    if (!parsedInfo) return null;

    const { name, email, phone, validation, fileName, text } = parsedInfo;
    const extractedTextPreview = text.length > 150 ? text.substring(0, 150) + '...' : text;

    return (
      <Card 
        style={{ marginTop: '20px' }}
        title={
          <Space>
            <FileTextOutlined />
            Resume Processing Results
            <Tag color={validation.isValid ? 'success' : 'warning'}>
              {validation.isValid ? 'Complete' : 'Partial'}
            </Tag>
          </Space>
        }
        extra={
          <Button 
            icon={<DownloadOutlined />} 
            size="small" 
            onClick={downloadResumeText}
            disabled={!text}
          >
            Download Text
          </Button>
        }
      >
        <Descriptions bordered size="small" column={1} labelStyle={{ fontWeight: 'bold', width: '100px' }}>
          <Descriptions.Item label="File">
            <Text strong>{fileName}</Text>
          </Descriptions.Item>
          
          <Descriptions.Item label="Name">
            <Space>
              {name ? (
                <>
                  <CheckCircleOutlined style={{ color: '#52c41a' }} />
                  <Text strong>{name}</Text>
                  <Tag color="success">Extracted</Tag>
                </>
              ) : (
                <>
                  <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
                  <Text type="secondary">Not found in resume</Text>
                  <Tag color="error">Will collect in interview</Tag>
                </>
              )}
            </Space>
          </Descriptions.Item>
          
          <Descriptions.Item label="Email">
            <Space>
              {email ? (
                <>
                  <CheckCircleOutlined style={{ color: '#52c41a' }} />
                  <Text strong>{email}</Text>
                  <Tag color="success">Extracted</Tag>
                </>
              ) : (
                <>
                  <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
                  <Text type="secondary">Not found in resume</Text>
                  <Tag color="error">Will collect in interview</Tag>
                </>
              )}
            </Space>
          </Descriptions.Item>
          
          <Descriptions.Item label="Phone">
            <Space>
              {phone ? (
                <>
                  <CheckCircleOutlined style={{ color: '#52c41a' }} />
                  <Text strong>{phone}</Text>
                  <Tag color="success">Extracted</Tag>
                </>
              ) : (
                <>
                  <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
                  <Text type="secondary">Not found in resume</Text>
                  <Tag color="error">Will collect in interview</Tag>
                </>
              )}
            </Space>
          </Descriptions.Item>
          
          <Descriptions.Item label="Content Preview">
            <div style={{ 
              maxHeight: '80px', 
              overflow: 'auto', 
              padding: '8px', 
              background: '#fafafa', 
              borderRadius: '4px',
              fontSize: '12px',
              lineHeight: '1.4',
              border: '1px solid #d9d9d9'
            }}>
              {extractedTextPreview || 'No content could be extracted from the file'}
            </div>
          </Descriptions.Item>
        </Descriptions>

        {!validation.isValid && (
          <Alert
            message="Additional Information Needed"
            description={
              <div>
                <Text>
                  The following information will be collected during the interview:
                </Text>
                <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
                  {validation.missingFields.map((field: string) => (
                    <li key={field}>
                      <Text strong>{field.charAt(0).toUpperCase() + field.slice(1)}</Text>
                    </li>
                  ))}
                </ul>
              </div>
            }
            type="warning"
            showIcon
            style={{ marginTop: '16px' }}
          />
        )}

        {validation.isValid && (
          <Alert
            message="All Information Successfully Extracted"
            description="Your resume has been processed successfully and all contact information was found."
            type="success"
            showIcon
            style={{ marginTop: '16px' }}
          />
        )}
      </Card>
    );
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <Title level={2}>📄 Upload Your Resume</Title>
        <Text type="secondary" style={{ fontSize: '16px' }}>
          Upload your resume to automatically extract your information and start the interview process
        </Text>
      </div>
      
      <Dragger {...uploadProps} style={{ margin: '40px 0' }}>
        <div style={{ padding: '40px 20px' }}>
          <p className="ant-upload-drag-icon">
            {isProcessing ? (
              <Spin size="large" />
            ) : (
              <UploadOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
            )}
          </p>
          <Title level={4} style={{ marginBottom: '8px' }}>
            {isProcessing ? 'Processing Resume...' : 'Click or drag file to upload'}
          </Title>
          <p className="ant-upload-text" style={{ fontSize: '16px', marginBottom: '8px' }}>
            Support for PDF, DOCX, and TXT files
          </p>
          <p className="ant-upload-hint" style={{ fontSize: '14px' }}>
            Maximum file size: 10MB
          </p>
          
          {isProcessing && (
            <div style={{ marginTop: '20px', maxWidth: '300px', margin: '20px auto 0' }}>
              <Progress 
                percent={uploadProgress} 
                status={uploadProgress === 100 ? 'success' : 'active'}
                strokeColor={{
                  '0%': '#108ee9',
                  '100%': '#87d068',
                }}
              />
              <Text type="secondary" style={{ fontSize: '12px', marginTop: '8px', display: 'block' }}>
                {uploadProgress < 100 ? 'Reading file and extracting information...' : 'Extraction complete!'}
              </Text>
            </div>
          )}
        </div>
      </Dragger>

      {renderParsedInfo()}

      <div style={{ textAlign: 'center', marginTop: '20px', padding: '16px', background: '#f6ffed', borderRadius: '6px', border: '1px solid #b7eb8f' }}>
        <Space direction="vertical" size="small">
          <InfoCircleOutlined style={{ color: '#52c41a' }} />
          <Text type="secondary" style={{ fontSize: '14px' }}>
            💡 <strong>Tip:</strong> For best results, ensure your resume contains clear contact information 
            and is in a text-based format (not scanned)
          </Text>
        </Space>
      </div>
    </div>
  );
};

export default ResumeUpload;