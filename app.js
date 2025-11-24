const express = require('express');
const cors = require('cors');
require('dotenv').config();

// ==============================================
// 1. IMPORT MIDDLEWARE & ROUTES
// ==============================================
const dbMiddleware = require('./middleware/dbMiddleware');

// [AUTH] Import Auth Routes (Đăng nhập/Đăng ký)
const authRoutes = require('./routes/authRoutes');

// [NGHIỆP VỤ] Import các routes nghiệp vụ
const nhaxbRoutes = require('./routes/nhaxbRoutes');
const tacgiaRoutes = require('./routes/tacgiaRoutes');
const sachRoutes = require('./routes/sachRoutes');
const docgiaRoutes = require('./routes/docgiaRoutes');
const muonRoutes = require('./routes/muonRoutes');
const queryRoutes = require('./routes/queryRoutes');

// [TRANSFER] Import route chuyển dữ liệu phân tán
const transferRoutes = require('./routes/transferRoutes');

const app = express();

// ==============================================
// 2. MIDDLEWARE CONFIGURATION
// ==============================================

// Cấu hình CORS
app.use(cors({
    // Hỗ trợ cả 2 port phổ biến của Vite/React
    origin: ['http://localhost:8080', 'http://localhost:5173'], 
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-server'], 
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// === DB Middleware ===
// Áp dụng cho toàn bộ app để gán req.db dựa trên header x-server.
// Lưu ý: Route /login sẽ tự handle connection pool riêng để dò tìm server, 
// nhưng middleware này vẫn cần thiết cho /register và các route nghiệp vụ khác.
app.use(dbMiddleware);

// ==============================================
// 3. ROUTES DEFINITION
// ==============================================

// Log request để debug luồng đi của request
app.use((req, res, next) => {
    console.log(`[${req.method}] ${req.url} -> Server: ${req.serverName}`);
    next();
});

// === [AUTH] AUTH ROUTE ===
// Route này xử lý Login (dò tìm server) và Register
app.use('/api/auth', authRoutes);

// === [TRANSFER] TRANSFER ROUTE ===
// Route xử lý chuyển dữ liệu giữa các server (Nguồn -> Đích)
app.use('/api/transfer', transferRoutes);

// === [NGHIỆP VỤ] CÁC ROUTE NGHIỆP VỤ ===
// (Sau này nếu muốn bảo vệ route nào thì thêm authMiddleware vào trước routes đó)
app.use('/api/nhaxb', nhaxbRoutes);
app.use('/api/tacgia', tacgiaRoutes);
app.use('/api/sach', sachRoutes);
app.use('/api/docgia', docgiaRoutes);
app.use('/api/muon', muonRoutes);
app.use('/api/query', queryRoutes);

// Route Check Health
app.get('/', (req, res) => {
    res.send({
        status: 'OK',
        message: 'API Service is running',
        connectedTo: req.serverName // Trả về tên server đang kết nối mặc định
    });
});

// ==============================================
// 4. ERROR HANDLER
// ==============================================
app.use((err, req, res, next) => {
    console.error('🔥 Server Error:', err.stack);
    res.status(500).json({
        success: false,
        message: 'Internal Server Error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// ==============================================
// 5. START SERVER
// ==============================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(`🚀 Server đang chạy tại: http://localhost:${PORT}`);
    console.log(`🔐 Auth Module: READY (Login/Register available)`);
    console.log(`📡 Connected Modules: NXB, Tác giả, Sách, Độc giả, Mượn, Query`);
    console.log(`🔄 Transfer Module: READY (Data replication enabled)`);
    console.log(`==================================================`);
});