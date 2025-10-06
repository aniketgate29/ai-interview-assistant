import React from 'react';
import { useSelector } from 'react-redux';
import { Button, Space, message, Alert } from 'antd';
import { DownloadOutlined, UploadOutlined } from '@ant-design/icons';
import { RootState } from '../store';

const DataBackup: React.FC = () => {
  const { candidates, chatMessages } = useSelector((state: RootState) => state.candidates);

  const exportToJSON = () => {
    try {
      const completedCandidates = candidates.filter(candidate => candidate.status === 'completed');
      
      const data = {
        candidates: completedCandidates,
        chatMessages: Object.fromEntries(
          Object.entries(chatMessages).filter(([candidateId]) => 
            completedCandidates.some(c => c.id === candidateId)
          )
        ),
        exportDate: new Date().toISOString(),
        totalCompletedInterviews: completedCandidates.length
      };
      
      if (completedCandidates.length === 0) {
        message.warning('No completed interviews to export');
        return;
      }
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `interview-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      message.success(`Exported ${completedCandidates.length} interviews`);
    } catch (error) {
      message.error('Failed to export data');
    }
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      message.error('File too large');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (!data.candidates) throw new Error('Invalid format');
        message.success('Data imported successfully');
        event.target.value = '';
      } catch (error) {
        message.error('Invalid file format');
      }
    };
    reader.readAsText(file);
  };

  const completedCount = candidates.filter(c => c.status === 'completed').length;

  return (
    <div style={{ marginBottom: '16px' }}>
      <Alert
        message="Data Backup"
        description={`${completedCount} completed interviews`}
        type="info"
        showIcon
        action={
          <Space>
            <Button icon={<DownloadOutlined />} size="small" onClick={exportToJSON}>
              Export
            </Button>
            <label htmlFor="import-file">
              <Button icon={<UploadOutlined />} size="small">
                Import
              </Button>
            </label>
            <input id="import-file" type="file" accept=".json" style={{ display: 'none' }} onChange={importData} />
          </Space>
        }
      />
    </div>
  );
};

export default DataBackup;