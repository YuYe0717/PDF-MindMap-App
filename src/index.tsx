/**
 * 应用入口
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import AppNew from './App-New';
import './styles/index.css';

console.log('🚀 应用启动中...');

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <AppNew />
  </React.StrictMode>
);

console.log('✅ 应用已启动');
