/**
 * 文件上传组件
 * 支持拖拽上传和点击选择PDF文件
 */

import React, { useState, useRef } from 'react';
import '../styles/FileUpload.css';

interface FileUploadProps {
  onFileSelect: (file: { fileName: string; fileBuffer: string }) => void;
  loading?: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, loading = false }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 处理拖拽进入
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  // 处理拖拽离开
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  // 处理拖拽悬停
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  // 处理文件放置
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      await processFile(files[0]);
    }
  };

  // 处理点击上传
  const handleClick = () => {
    if (window.electronAPI) {
      // Electron环境：使用系统文件选择对话框
      handleElectronFileSelect();
    } else {
      // Web环境：使用input file
      fileInputRef.current?.click();
    }
  };

  // Electron文件选择
  const handleElectronFileSelect = async () => {
    try {
      const electronAPI = window.electronAPI;
      if (!electronAPI) {
        console.error('Electron API不可用');
        return;
      }

      const result = await electronAPI.selectPdfFile();
      if (result && result.success && result.fileName && result.fileBuffer) {
        setSelectedFileName(result.fileName);
        onFileSelect({
          fileName: result.fileName,
          fileBuffer: result.fileBuffer
        });
      }
    } catch (error) {
      console.error('文件选择失败:', error);
      alert('文件选择失败，请重试');
    }
  };

  // 处理input文件选择
  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      await processFile(files[0]);
    }
  };

  // 处理文件
  const processFile = async (file: File) => {
    // 验证文件类型
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert('请选择PDF文件');
      return;
    }

    // 验证文件大小（限制50MB）
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      alert('文件大小不能超过10MB');
      return;
    }

    setSelectedFileName(file.name);

    // 读取文件为base64
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      const base64 = result.split(',')[1]; // 移除data:url前缀
      
      onFileSelect({
        fileName: file.name,
        fileBuffer: base64
      });
    };

    reader.onerror = () => {
      alert('文件读取失败，请重试');
    };

    reader.readAsDataURL(file);
  };

  return (
    <div className="file-upload-container">
      <div
        className={`file-upload-area ${isDragging ? 'dragging' : ''} ${loading ? 'loading' : ''}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileInputChange}
          style={{ display: 'none' }}
        />

        <div className="upload-icon">
          {loading ? (
            <div className="spinner"></div>
          ) : (
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          )}
        </div>

        <div className="upload-text">
          {loading ? (
            <>
              <h3>正在处理...</h3>
              <p>请稍候，正在解析PDF文件</p>
            </>
          ) : selectedFileName ? (
            <>
              <h3>已选择文件</h3>
              <p className="file-name">{selectedFileName}</p>
              <p className="hint">点击重新选择文件</p>
            </>
          ) : (
            <>
              <h3>拖拽PDF文件到此处</h3>
              <p>或点击选择文件</p>
              <p className="hint">支持最大50MB的PDF文件</p>
            </>
          )}
        </div>
      </div>

      {selectedFileName && !loading && (
        <div className="file-info">
          <div className="info-item">
            <span className="label">文件名：</span>
            <span className="value">{selectedFileName}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;







