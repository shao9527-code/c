# DaiP智能聊天室

一个基于Flask和Socket.IO的实时聊天应用，支持多人在线交流、表情发送和特殊命令功能。

## 功能特性

- **实时聊天**：基于WebSocket的即时消息传递
- **多人在线**：支持多用户同时在线交流
- **用户列表**：实时显示在线用户和人数
- **表情选择**：内置表情面板，方便快速发送表情
- **特殊命令**：支持@电影和@川小农等特殊命令
- **响应式设计**：适配不同屏幕尺寸，包括iframe视频响应式显示
- **服务器配置**：支持多服务器配置和选择

## 技术栈

- **后端**：Python Flask + Flask-SocketIO
- **前端**：HTML, CSS, JavaScript
- **数据存储**：内存存储（在线用户和房间信息）
- **实时通信**：Socket.IO

## 项目结构

```
chat/
├── templates/
│   ├── login.html        # 登录页面
│   └── chat.html         # 聊天页面
├── static/
│   ├── css/
│   │   └── style.css     # 样式文件
│   └── js/
│       ├── chat.js       # 聊天页面JavaScript
│       └── login.js      # 登录页面JavaScript
├── server.py             # 后端服务器代码
├── config.json           # 服务器配置文件
└── requirements.txt      # 依赖清单（推荐创建）
```

## 安装与配置

### 前置要求

- Python 3.6+
- pip包管理器

### 安装步骤

1. **克隆项目**（如果适用）：

```bash
git clone <项目仓库地址>
cd chat
```

2. **创建虚拟环境**：

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Linux/Mac
python3 -m venv venv
source venv/bin/activate
```

3. **安装依赖**：

```bash
pip install flask flask-socketio eventlet
```

4. **配置服务器**：

编辑 `config.json` 文件，添加或修改服务器配置：

```json
{
  "servers": [
    {
      "name": "默认服务器",
      "url": "http://localhost:5000"
    },
    {
      "name": "局域网",
      "url": "http://[您的IP地址]:5000"
    }
  ]
}
```

## 运行项目

1. **启动服务器**：

```bash
# Windows
venv\Scripts\python.exe server.py

# Linux/Mac
python server.py
```

2. **访问应用**：

打开浏览器，访问以下地址之一：
- http://localhost:5000 (本地访问)
- http://[服务器IP]:5000 (局域网访问)

## 使用说明

1. **登录**：
   - 输入昵称
   - 选择服务器
   - 点击登录按钮

2. **聊天**：
   - 在消息输入框中输入内容
   - 点击表情按钮选择表情
   - 点击发送按钮发送消息

3. **特殊命令**：
   - `@电影` - 发送电影相关内容
   - `@川小农` - 发送川小农相关内容

4. **退出登录**：
   - 点击右上角退出按钮返回登录页面

## 响应式设计

应用采用响应式设计，能够适应不同屏幕尺寸。特别是视频iframe会自动调整大小以匹配聊天信息条的最大长度，同时保持16:9的宽高比。

## 开发注意事项

1. **Socket.IO配置**：确保前端使用的Socket.IO版本与后端兼容
2. **CORS设置**：当前配置允许所有来源访问，生产环境应适当限制
3. **错误处理**：添加适当的错误处理机制，特别是网络连接问题
4. **数据持久化**：当前用户数据存储在内存中，服务器重启后会丢失，生产环境应考虑使用数据库

## 许可证

本项目采用MIT许可证。

## 致谢

- Flask和Socket.IO开发团队
- 所有贡献者