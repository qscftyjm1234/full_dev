import fs from 'fs';
import path from 'path';

export default function handler(request, response) {
    // 1. 找到 Log 檔案的位置
    const logFilePath = path.join(process.cwd(), 'db', 'logs.json');

    try {
        // 2. 讀取目前的 Log
        if (fs.existsSync(logFilePath)) {
            const fileContent = fs.readFileSync(logFilePath, 'utf8');
            const logs = JSON.parse(fileContent);

            // 3. 回傳給前端
            response.status(200).json(logs);
        } else {
            response.status(200).json([]);
        }
    } catch (error) {
        response.status(500).json({ error: 'Failed to read logs' });
    }
}
