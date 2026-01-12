export default async function handler(request, response) {
    // 1. 為了安全，我們通常只允許 POST 方法來做登入
    if (request.method !== 'POST') {
        return response.status(405).json({ error: 'Method Not Allowed (Please use POST)' });
    }

    // ====== [新增] 本地 Log 記錄功能 ======
    // 只有在本地開發 (localhost) 時才寫入檔案，因為 Vercel 雲端不支援永久寫入
    if (request.headers.host.includes('localhost')) {
        // 使用 ES Module (import) 因為你的專案看起來是用 module 模式
        const fs = await import('fs');
        const path = await import('path');
        const logFilePath = path.join(process.cwd(), 'db', 'logs.json');

        // 讀取舊的
        let logs = [];
        if (fs.existsSync(logFilePath)) {
            logs = JSON.parse(fs.readFileSync(logFilePath, 'utf8'));
        }

        // 記錄新的
        const newLog = {
            time: new Date().toLocaleString(),
            method: request.method,
            url: request.url,
            body: request.body, // 這裡就是你要看的重點
            query: request.query, // [新增] 用來看網址參數 ?id=xxx
            headers: request.headers, // [新增] 用來看 Token, User-Agent 等
            ip: request.headers['x-forwarded-for'] || request.socket.remoteAddress
        };

        // 為了讓這份文件不要太大，我們只留最近 50 筆
        logs.unshift(newLog); // 加在最前面
        if (logs.length > 50) logs = logs.slice(0, 50);

        // 寫回去
        fs.writeFileSync(logFilePath, JSON.stringify(logs, null, 2));
    }
    // ===================================

    // 2. 從前端傳來的資料 (Body) 拿出帳號密碼

    // 2. 從前端傳來的資料 (Body) 拿出帳號密碼
    // 這裡假設前端會傳 JSON: { "username": "...", "password": "..." }
    const { username, password } = request.body;

    // 3. 後端商業邏輯 (Business Logic)
    // 檢查變數是否為空
    if (!username || !password) {
        return response.status(400).json({ error: 'Missing username or password' });
    }

    // 模擬資料庫驗證
    if (username === 'admin' && password === '1234') {
        // 登入成功 (Happy Path)
        return response.status(200).json({
            success: true,
            message: 'Login Successful! Welcome Boss.',
            token: 'fake-jwt-token-123456' // 模擬發給他一個通行證
        });
    } else {
        // 登入失敗 (Sad Path)
        // 401 Unauthorized 代表身分驗證失敗
        return response.status(401).json({
            success: false,
            error: 'Invalid Credentials (帳號或密碼錯誤)'
        });
    }
}
