document.addEventListener('DOMContentLoaded', () => {
    // 获取DOM元素
    const messagesContainer = document.getElementById('messages-container');
    const messageInput = document.getElementById('message-input');
    const sendBtn = document.getElementById('send-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const userList = document.getElementById('user-list');
    const onlineUsersCount = document.getElementById('online-users-count');
    const currentRoom = document.getElementById('current-room');
    const emojiBtn = document.getElementById('emoji-btn');
    const emojiPanel = document.getElementById('emoji-panel');
    const emojiGrid = document.getElementById('emoji-grid');

    // 从本地存储获取用户信息
    const username = localStorage.getItem('username');
    const serverUrl = localStorage.getItem('serverUrl');
    const room = localStorage.getItem('room');

    // 如果没有用户信息，返回登录页
    if (!username || !room) {
        window.location.href = '/';
    }

    // 设置当前房间名
    currentRoom.textContent = room;

    // 创建Socket.IO连接，确保使用CDN版本
    const socket = io();
    let isConnected = false;

    // 处理连接成功
    socket.on('connect', () => {
        console.log('WebSocket连接成功');
        isConnected = true;
        sendBtn.disabled = false;
        
        // 显示连接成功消息
        addSystemMessage('成功连接到服务器');
        
        // 加入房间
        socket.emit('join_room', {
            username: username,
            room: room
        });
    });

    // 处理连接断开
    socket.on('disconnect', () => {
        console.log('WebSocket连接断开');
        isConnected = false;
        sendBtn.disabled = true;
        addSystemMessage('与服务器的连接已断开');
    });

    // 处理加入房间成功
    socket.on('join_success', (data) => {
        console.log('加入房间成功', data);
        updateUserList(data.online_users);
        addSystemMessage(`欢迎 ${username} 加入聊天室！`);
    });

    // 处理昵称已被使用
    socket.on('nickname_taken', (data) => {
        addSystemMessage(data.message);
        setTimeout(() => {
            localStorage.removeItem('username');
            window.location.href = '/';
        }, 2000);
    });

    // 处理新用户加入
    socket.on('user_joined', (data) => {
        console.log('新用户加入', data);
        updateUserList(data.online_users);
        addSystemMessage(`${data.username} 加入了聊天室`);
    });

    // 处理用户离开
    socket.on('user_left', (data) => {
        console.log('用户离开', data);
        updateUserList(data.online_users);
        addSystemMessage(`${data.username} 离开了聊天室`);
    });

    // 处理新消息
    socket.on('new_message', (data) => {
        console.log('收到新消息', data);
        addMessage(data);
    });

    // 添加系统消息
    function addSystemMessage(message) {
        const messageElement = document.createElement('div');
        messageElement.className = 'message system';
        messageElement.innerHTML = `
            <div class="message-content">${message}</div>
        `;
        messagesContainer.appendChild(messageElement);
        scrollToBottom();
    }

    // 添加用户消息
    function addMessage(data) {
        const isSelf = data.username === username;
        const messageClass = isSelf ? 'message self' : 'message';
        
        // 处理@命令消息
        let messageContent = data.message;
        let additionalContent = '';
        
        // 处理表情包消息
        if (data.isEmoji) {
            messageContent = `<span class="emoji-large">${data.message}</span>`;
        }
        // 处理@命令消息
        else if (data.command) {
            if (data.command.type === '电影') {
                messageContent = `🎬 <strong>电影播放</strong>：${data.command.content}`;
                // 添加iframe视频播放器
                additionalContent = `
                    <div class="movie-player">
                        <iframe 
                            src="${data.command.parsedUrl}" 
                            width="100%" 
                            height="360" 
                            frameborder="0" 
                            allowfullscreen 
                            sandbox="allow-same-origin allow-scripts allow-popups allow-forms">
                        </iframe>
                    </div>
                `;
            } else if (data.command.type === '川小农') {
                messageContent = `🤖 <strong>AI对话</strong>：${data.command.content}`;
            }
        }
        
        // 提取用户名首字母作为头像
        const avatarText = data.username.charAt(0).toUpperCase();
        
        const messageElement = document.createElement('div');
        messageElement.className = messageClass;
        messageElement.innerHTML = `
            <div class="message-header">
                <div class="message-avatar">${avatarText}</div>
                <div class="message-user">${data.username}</div>
                <div class="message-time">${data.timestamp}</div>
            </div>
            <div class="message-content">${messageContent}</div>
            ${additionalContent}
        `;
        messagesContainer.appendChild(messageElement);
        scrollToBottom();
    }

    // 更新用户列表
    function updateUserList(users) {
        userList.innerHTML = '';
        onlineUsersCount.textContent = users.length;
        
        users.forEach(user => {
            const isCurrentUser = user === username;
            const userItemClass = isCurrentUser ? 'user-item current-user' : 'user-item';
            const avatarText = user.charAt(0).toUpperCase();
            
            const userElement = document.createElement('div');
            userElement.className = userItemClass;
            userElement.innerHTML = `
                <div class="user-avatar">${avatarText}</div>
                <div class="user-name">${user}${isCurrentUser ? ' (我)' : ''}</div>
            `;
            userList.appendChild(userElement);
        });
    }

    // 滚动到底部
    function scrollToBottom() {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // 表情包数据
    const emojis = [
        '😊', '😂', '😍', '😎', '😢', '😡', '😱', '🤔',
        '👍', '👎', '❤️', '🎉', '🔥', '👏', '🙏', '😴',
        '🤣', '😅', '🤗', '😘', '😤', '😨', '🤩', '😋'
    ];
    
    // 初始化表情包面板
    function initEmojiPanel() {
        emojis.forEach(emoji => {
            const emojiElement = document.createElement('div');
            emojiElement.className = 'emoji-item';
            emojiElement.textContent = emoji;
            emojiElement.addEventListener('click', () => {
                sendEmoji(emoji);
            });
            emojiGrid.appendChild(emojiElement);
        });
    }
    
    // 发送表情包
    function sendEmoji(emoji) {
        if (!isConnected) return;
        
        socket.emit('send_message', {
            message: emoji,
            isEmoji: true
        });
        
        // 隐藏表情包面板
        toggleEmojiPanel(false);
    }
    
    // 切换表情包面板显示/隐藏
    function toggleEmojiPanel(show) {
        if (show === undefined) {
            emojiPanel.classList.toggle('show');
        } else if (show) {
            emojiPanel.classList.add('show');
        } else {
            emojiPanel.classList.remove('show');
        }
    }
    
    // 发送消息
    function sendMessage() {
        const message = messageInput.value.trim();
        if (!message || !isConnected) return;
        
        // 检查是否是@电影命令
    const movieCommandRegex = /^@电影\s+(.+)$/;
    const movieMatch = message.match(movieCommandRegex);
    
    if (movieMatch) {
        // 提取URL并构造命令数据
        const movieUrl = movieMatch[1].trim();
        // 构造解析地址
        const parsedUrl = `https://jx.m3u8.tv/jiexi/?url=${encodeURIComponent(movieUrl)}`;
        
        socket.emit('send_message', {
            message: message,
            command: {
                type: '电影',
                content: movieUrl,
                parsedUrl: parsedUrl
            }
        });
    } 
    // 检查是否是@川小农命令
    else if (message.startsWith('@川小农')) {
        const content = message.substring(4).trim();
        socket.emit('send_message', {
            message: message,
            command: {
                type: '川小农',
                content: content
            }
        });
    }
    else {
        // 普通消息
        socket.emit('send_message', {
            message: message
        });
    }
        
        messageInput.value = '';
        // 调整输入框高度
        adjustTextareaHeight();
    }

    // 调整文本框高度以适应内容
    function adjustTextareaHeight() {
        messageInput.style.height = 'auto';
        const maxHeight = 120; // 最大高度
        const newHeight = Math.min(messageInput.scrollHeight, maxHeight);
        messageInput.style.height = `${newHeight}px`;
    }

    // 事件监听
    sendBtn.addEventListener('click', sendMessage);
    
    messageInput.addEventListener('input', () => {
        adjustTextareaHeight();
        // 启用/禁用发送按钮
        sendBtn.disabled = !messageInput.value.trim() || !isConnected;
    });
    
    messageInput.addEventListener('keydown', (e) => {
        // 按下Enter发送消息，Shift+Enter换行
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    // 退出登录
    logoutBtn.addEventListener('click', () => {
        socket.disconnect();
        localStorage.removeItem('username');
        localStorage.removeItem('serverUrl');
        localStorage.removeItem('room');
        window.location.href = '/';
    });

    // 表情包按钮点击事件
    emojiBtn.addEventListener('click', () => {
        toggleEmojiPanel();
    });
    
    // 点击页面其他地方关闭表情包面板
    document.addEventListener('click', (e) => {
        if (!emojiPanel.contains(e.target) && e.target !== emojiBtn) {
            toggleEmojiPanel(false);
        }
    });
    
    // 页面关闭时断开连接
    window.addEventListener('beforeunload', () => {
        socket.disconnect();
    });

    // 初始化文本框高度
    adjustTextareaHeight();
    
    // 初始化表情包面板
    initEmojiPanel();
});