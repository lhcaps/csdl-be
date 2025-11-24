// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 's3cr3t_k3y_sieur_bao_mat';

const authMiddleware = (req, res, next) => {
    // 1. Lấy token từ Header Authorization
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

    if (!token) {
        return res.status(401).json({ 
            success: false, 
            message: 'Không tìm thấy Token xác thực' 
        });
    }

    try {
        // 2. Verify Token
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // 3. Lưu info user vào request để các Controller sau dùng
        req.user = decoded;
        
        // Optional: Kiểm tra xem user có đang gửi request đúng server không?
        // if (req.headers['x-server'] && req.headers['x-server'] !== decoded.server) {
        //     console.warn(`User ${decoded.username} từ ${decoded.server} đang truy cập ${req.headers['x-server']}`);
        // }

        next();
    } catch (error) {
        return res.status(403).json({ 
            success: false, 
            message: 'Token không hợp lệ hoặc đã hết hạn' 
        });
    }
};

module.exports = authMiddleware;