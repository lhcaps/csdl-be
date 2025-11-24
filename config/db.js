const sql = require('mssql');
require('dotenv').config();

const pools = {}; // Cache các Connection Pool

// Hàm hỗ trợ lấy cổng từ biến môi trường, nếu không có thì dùng mặc định
const getPort = (val, defaultVal) => {
    const port = parseInt(val);
    return isNaN(port) ? defaultVal : port;
};

// Lấy thông tin chung từ .env (Giả định .env đã có các biến này)
const SERVER = process.env.DB_SERVER_NAME || 'localhost';
const USER = process.env.DB_USER || 'sa';
const PWD = process.env.DB_PASSWORD || 'yourStrongPassword!';

// Cấu hình chi tiết cho 3 Server (Dùng Port để phân biệt instance/DB)
const configs = {
    'MainDev': {
        user: USER,
        password: PWD,
        server: SERVER, 
        database: 'LibraryDB',
        port: getPort(process.env.DB_PORT_MAIN, 1433), // Cổng 1433 (Default)
        options: {
            encrypt: false, 
            trustServerCertificate: true,
            enableArithAbort: true
        }
    },
    'May1Dev': {
        user: USER,
        password: PWD,
        server: SERVER, 
        database: 'LibrarySite1', // Tên DB khác
        port: getPort(process.env.DB_PORT_SITE1, 1434), // Cổng 1434
        options: {
            encrypt: false,
            trustServerCertificate: true,
            enableArithAbort: true
        }
    },
    'May2Dev': {
        user: USER,
        password: PWD,
        server: SERVER, 
        database: 'LibrarySite2', // Tên DB khác
        port: getPort(process.env.DB_PORT_SITE2, 1435), // Cổng 1435
        options: {
            encrypt: false,
            trustServerCertificate: true,
            enableArithAbort: true
        }
    }
};

/**
 * Hàm lấy Connection Pool (Singleton Pattern)
 * @param {string} serverName - Tên server (MainDev, May1Dev, May2Dev)
 */
const getPool = async (serverName) => {
    const name = serverName || 'MainDev';
    
    // 1. Trả về pool đã tồn tại
    if (pools[name] && pools[name].connected) return pools[name];
    
    // 2. Kiểm tra tên server có hợp lệ không
    if (!configs[name]) {
        throw new Error(`❌ Không tìm thấy cấu hình cho server: '${name}'`);
    }

    try {
        const config = configs[name];
        console.log(`⏳ Đang kết nối [${name}] tới ${config.server}:${config.port}/${config.database}...`);
        
        // 3. Tạo kết nối mới và cache lại
        const pool = new sql.ConnectionPool(config);
        await pool.connect();
        pools[name] = pool;
        
        console.log(`✅ [${name}] Đã kết nối thành công!`);
        return pool;
    } catch (err) {
        console.error(`❌ [${name}] Lỗi kết nối: ${err.message}`);
        // Ném lỗi để Controller bắt được
        throw err;
    }
};

module.exports = { getPool, sql };