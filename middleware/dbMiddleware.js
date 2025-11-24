// middleware/dbMiddleware.js
const { getPool } = require('../config/db');

const dbMiddleware = async (req, res, next) => {
    try {
        // 1. Đọc header X-Server từ Frontend gửi lên (Mặc định là MainDev)
        const serverName = req.headers['x-server'] || 'MainDev';
        
        // 2. Lấy pool kết nối tương ứng
        const pool = await getPool(serverName);
        
        // 3. Gắn pool vào request để Controller sử dụng
        req.db = pool;
        req.serverName = serverName;
        
        next();
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Lỗi kết nối cơ sở dữ liệu phân tán',
            error: error.message 
        });
    }
};

module.exports = dbMiddleware;