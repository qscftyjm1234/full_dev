import fs from 'fs';
import path from 'path';

// 1. 定義資料庫檔案位置
const dbPath = path.join(process.cwd(), 'db', 'users.json');

// Helper: 讀取資料庫
function readDb() {
    if (fs.existsSync(dbPath)) {
        const content = fs.readFileSync(dbPath, 'utf8');
        return JSON.parse(content);
    }
    return [];
}

// Helper: 寫入資料庫
function writeDb(data) {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

// 主程式
export default async function handler(request, response) {
    // 後端第一步：先判斷 Method
    const { method } = request;

    try {
        switch (method) {
            case 'GET':
                // ====== [R] 查看使用者 ======
                const users = readDb();
                return response.status(200).json({
                    success: true,
                    total: users.length,
                    data: users
                });

            case 'POST':
                // ====== [C] 新增使用者 ======
                const newUser = request.body; // { name: "...", email: "..." }

                // 1. 簡單驗證
                if (!newUser.name || !newUser.email) {
                    return response.status(400).json({ success: false, error: 'Name and Email are required' });
                }

                // 2. 讀舊資料
                const currentUsers = readDb();

                // 3. 產生新 ID (找最大的 ID + 1)
                const maxId = currentUsers.length > 0 ? Math.max(...currentUsers.map(u => u.id)) : 0;
                newUser.id = maxId + 1;
                newUser.role = 'user'; // 預設角色

                // 4. 存進陣列
                currentUsers.push(newUser);

                // 5. 寫回檔案 (只有 Local 有效)
                if (request.headers.host.includes('localhost')) {
                    writeDb(currentUsers);
                }

                return response.status(201).json({
                    success: true,
                    message: 'User Created',
                    data: newUser
                });

            default:
                // 如果傳了不知道的方法 (例如 POST, DELETE) 先回絕
                response.setHeader('Allow', ['GET', 'POST']);
                return response.status(405).json({
                    success: false,
                    error: `Method ${method} Not Allowed`
                });
        }
    } catch (error) {
        return response.status(500).json({ success: false, error: 'Server Error: ' + error.message });
    }
}
