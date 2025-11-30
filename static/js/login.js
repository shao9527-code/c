document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const usernameInput = document.getElementById('username');
    const serverSelect = document.getElementById('server');
    const roomInput = document.getElementById('room');
    const errorMessage = document.getElementById('error-message');

    // 获取服务器列表
    async function loadServers() {
        try {
            const response = await fetch('/api/servers');
            const data = await response.json();
            
            // 清空选择框
            serverSelect.innerHTML = '';
            
            // 添加服务器选项
            data.servers.forEach(server => {
                const option = document.createElement('option');
                option.value = server.url;
                option.textContent = server.name;
                serverSelect.appendChild(option);
            });
        } catch (error) {
            showError('无法加载服务器列表，请稍后再试');
            console.error('加载服务器列表失败:', error);
        }
    }

    // 显示错误信息
    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
        setTimeout(() => {
            errorMessage.style.display = 'none';
        }, 3000);
    }

    // 登录表单提交处理
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = usernameInput.value.trim();
        const serverUrl = serverSelect.value;
        const room = roomInput.value.trim();
        
        if (!username) {
            showError('请输入昵称');
            return;
        }
        
        if (!serverUrl) {
            showError('请选择服务器');
            return;
        }
        
        if (!room) {
            showError('请输入聊天室名称');
            return;
        }
        
        // 保存用户信息到本地存储
        localStorage.setItem('username', username);
        localStorage.setItem('serverUrl', serverUrl);
        localStorage.setItem('room', room);
        
        // 跳转到聊天室页面
        window.location.href = '/chat';
    });

    // 加载服务器列表
    loadServers();
});