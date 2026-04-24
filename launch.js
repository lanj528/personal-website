#!/usr/bin/env node

/**
 * 个人网站启动脚本
 * 功能：启动本地服务器并自动打开浏览器
 * 支持：Windows、macOS、Linux
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

// ==================== 配置区域 ====================
const CONFIG = {
  port: 3000,           // 服务器端口
  rootDir: '.',         // 网站根目录
  autoOpen: true,       // 是否自动打开浏览器
  openDelay: 1000       // 打开浏览器延迟（毫秒）
};
// =================================================

// MIME类型映射
const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject'
};

// 获取文件MIME类型
function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return mimeTypes[ext] || 'application/octet-stream';
}

// 检查端口是否可用
function checkPort(port) {
  return new Promise((resolve) => {
    const server = http.createServer();
    server.listen(port, '127.0.0.1', () => {
      server.close();
      resolve(true);
    });
    server.on('error', () => {
      resolve(false);
    });
  });
}

// 创建HTTP服务器
function createServer() {
  return http.createServer((req, res) => {
    // 处理URL，默认指向index.html
    let filePath = path.join(CONFIG.rootDir, req.url === '/' ? 'index.html' : req.url);
    
    // 安全检查：防止目录遍历
    const resolvedPath = path.resolve(filePath);
    const rootPath = path.resolve(CONFIG.rootDir);
    if (!resolvedPath.startsWith(rootPath)) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      res.end('403 Forbidden');
      return;
    }

    // 读取文件
    fs.readFile(filePath, (err, data) => {
      if (err) {
        if (err.code === 'ENOENT') {
          // 文件不存在，返回404
          res.writeHead(404, { 'Content-Type': 'text/html' });
          res.end(`
            <!DOCTYPE html>
            <html>
            <head><title>404 Not Found</title></head>
            <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
              <h1>404 Not Found</h1>
              <p>文件不存在: ${req.url}</p>
              <a href="/">返回首页</a>
            </body>
            </html>
          `);
        } else {
          // 其他错误
          res.writeHead(500, { 'Content-Type': 'text/plain' });
          res.end('500 Internal Server Error');
        }
        return;
      }

      // 成功响应
      res.writeHead(200, { 
        'Content-Type': getMimeType(filePath),
        'Cache-Control': 'no-cache'
      });
      res.end(data);
    });
  });
}

// 打开浏览器
function openBrowser(url) {
  const platform = process.platform;
  let command;

  switch (platform) {
    case 'win32':
      command = `start "" "${url}"`;
      break;
    case 'darwin':
      command = `open "${url}"`;
      break;
    case 'linux':
      command = `xdg-open "${url}"`;
      break;
    default:
      console.log(`⚠️  不支持的操作系统: ${platform}`);
      console.log(`📎 请手动访问: ${url}`);
      return;
  }

  exec(command, (error) => {
    if (error) {
      console.log(`⚠️  无法自动打开浏览器`);
      console.log(`📎 请手动访问: ${url}`);
    }
  });
}

// 主函数
async function main() {
  console.log('🚀 正在启动个人网站服务器...\n');

  // 检查端口
  const isPortAvailable = await checkPort(CONFIG.port);
  if (!isPortAvailable) {
    console.error(`❌ 错误: 端口 ${CONFIG.port} 已被占用`);
    console.error(`💡 请修改配置文件中的端口号，或使用其他端口`);
    process.exit(1);
  }

  // 检查index.html是否存在
  const indexPath = path.join(CONFIG.rootDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    console.error(`❌ 错误: 未找到 index.html 文件`);
    console.error(`💡 请确保在正确的目录下运行此脚本`);
    process.exit(1);
  }

  // 创建并启动服务器
  const server = createServer();
  
  server.listen(CONFIG.port, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${CONFIG.port}`;
    
    console.log('✅ 服务器启动成功！\n');
    console.log(`📁 网站根目录: ${path.resolve(CONFIG.rootDir)}`);
    console.log(`🌐 访问地址: ${url}\n`);
    
    // 自动打开浏览器
    if (CONFIG.autoOpen) {
      console.log('🌍 正在打开浏览器...\n');
      setTimeout(() => {
        openBrowser(url);
      }, CONFIG.openDelay);
    }
    
    console.log('⏹️  按 Ctrl+C 停止服务器\n');
  });

  // 错误处理
  server.on('error', (err) => {
    console.error(`❌ 服务器错误: ${err.message}`);
    process.exit(1);
  });
}

// 启动
main().catch(err => {
  console.error(`❌ 启动失败: ${err.message}`);
  process.exit(1);
});
