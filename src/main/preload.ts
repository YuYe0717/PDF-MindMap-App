import { contextBridge, ipcRenderer } from 'electron';

// 暴露安全的API给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  // 选择PDF文件
  selectPdfFile: () => ipcRenderer.invoke('select-pdf-file'),
  
  // 保存文件
  saveFile: (options: { defaultPath: string; filters: any[]; content: string }) => 
    ipcRenderer.invoke('save-file', options),
  
  // 读取文件
  readFile: (filePath: string) => ipcRenderer.invoke('read-file', filePath),
  
  // 写入文件
  writeFile: (filePath: string, content: string) => 
    ipcRenderer.invoke('write-file', { filePath, content }),
});

// 类型声明
export interface ElectronAPI {
  selectPdfFile: () => Promise<{
    success: boolean;
    filePath?: string;
    fileName?: string;
    fileBuffer?: string;
  }>;
  saveFile: (options: {
    defaultPath: string;
    filters: Array<{ name: string; extensions: string[] }>;
    content: string;
  }) => Promise<{ success: boolean; filePath?: string; error?: string }>;
  readFile: (filePath: string) => Promise<{ success: boolean; content?: string; error?: string }>;
  writeFile: (filePath: string, content: string) => Promise<{ success: boolean; error?: string }>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}







