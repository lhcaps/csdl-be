// controllers/authController.js
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const UserModel = require('../models/userModel');
const { getPool } = require('../config/db'); // Import hàm lấy kết nối để loop

const JWT_SECRET = process.env.JWT_SECRET || 's3cr3t_k3y_sieur_bao_mat';

// === ĐĂNG NHẬP THÔNG MINH (Smart Login) ===
// Tự động dò tìm User trên cả 3 Server
exports.login = async (req, res) => {
    const { username, password } = req.body;

    // Danh sách các server trong hệ thống phân tán
    const servers = ['MainDev', 'May1Dev', 'May2Dev'];
    
    let userFound = null;
    let serverFound = null;

    console.log(`🔐 [Auth] Đang tìm user '${username}' trên toàn hệ thống...`);

    // 1. Vòng lặp kiểm tra từng server
    for (const serverName of servers) {
        try {
            // Lấy connection pool của server đó
            const pool = await getPool(serverName);
            
            // Gọi Model tìm user
            const user = await UserModel.findByUsername(pool, username);

            if (user) {
                // Nếu tìm thấy user -> Check password ngay
                const isMatch = await bcrypt.compare(password, user.PasswordHash);
                if (isMatch) {
                    userFound = user;
                    serverFound = serverName;
                    console.log(`✅ [Auth] Tìm thấy & khớp mật khẩu tại: ${serverName}`);
                    break; // Thoát vòng lặp ngay lập tức
                } else {
                    console.log(`❌ [Auth] Tìm thấy tại ${serverName} nhưng sai mật khẩu.`);
                    // Nếu tìm thấy nhưng sai pass, ta vẫn dừng lặp và báo lỗi (để tránh user trùng tên ở server khác gây nhầm lẫn)
                    return res.status(401).json({ success: false, message: 'Sai mật khẩu' });
                }
            }
        } catch (err) {
            console.error(`⚠️ [Auth] Không thể kết nối ${serverName}, bỏ qua...`);
            continue; 
        }
    }

    // 2. Kết quả sau vòng lặp
    if (!userFound) {
        return res.status(404).json({ 
            success: false, 
            message: 'Tài khoản không tồn tại trên bất kỳ chi nhánh nào.' 
        });
    }

    // 3. Tạo Token
    const token = jwt.sign(
        { 
            id: userFound.ID, 
            username: userFound.Username, 
            role: userFound.Role, 
            server: serverFound // Quan trọng: Token chứa server gốc của user
        },
        JWT_SECRET,
        { expiresIn: '1d' }
    );

    // 4. Trả về Client
    res.json({
        success: true,
        message: 'Đăng nhập thành công',
        token,
        server: serverFound, // Frontend sẽ dùng cái này để set context
        user: {
            id: userFound.ID,
            username: userFound.Username,
            fullName: userFound.HoTen,
            role: userFound.Role
        }
    });
};

// === ĐĂNG KÝ (Tạo user vào server đang chọn) ===
exports.register = async (req, res) => {
    const { username, password, fullName, role } = req.body;
    const pool = req.db; // Dùng connection hiện tại (do middleware chọn)

    if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Thiếu thông tin' });
    }

    try {
        // 1. Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // 2. Gọi Model tạo user
        await UserModel.createUser(pool, { username, passwordHash, fullName, role });

        res.status(201).json({ 
            success: true, 
            message: `Đã tạo tài khoản '${username}' thành công trên ${req.serverName}` 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Lỗi tạo tài khoản', error: error.message });
    }
};