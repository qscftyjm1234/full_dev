export function apiHandler(handler) {
    return async (req, res) => {
        try {
            await handler(req, res);
        } catch (error) {
            console.error(error);
            // 預設回傳 500
            const statusCode = error.statusCode || 500;
            const message = error.message || 'Internal Server Error';
            
            return res.status(statusCode).json({
                success: false,
                error: message
            });
        }
    };
}
