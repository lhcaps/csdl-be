const { getPool } = require('../config/db');
const TransferModel = require('../models/transferModel'); 

exports.transferBook = async (req, res) => {
    // sourceServer: Server nguồn (Ví dụ: MainDev)
    // targetServer: Server đích (Ví dụ: May1Dev)
    // bookId: ID sách cần chuyển từ nguồn
    const { sourceServer, targetServer, bookId } = req.body;

    // 1. Validation Input (Kiểm tra dữ liệu đầu vào)
    if (!sourceServer || !targetServer || !bookId) {
        return res.status(400).json({ 
            success: false, 
            message: 'Thiếu thông tin: sourceServer, targetServer hoặc bookId' 
        });
    }

    if (sourceServer === targetServer) {
        return res.status(400).json({ 
            success: false, 
            message: 'Server nguồn và đích không được trùng nhau' 
        });
    }

    try {
        console.log(`🚀 [Transfer MVC] Bắt đầu chuyển sách ID ${bookId} từ ${sourceServer} sang ${targetServer}`);

        // =========================================================
        // BƯỚC 1: TƯƠNG TÁC SERVER NGUỒN (SELECT)
        // =========================================================
        const sourcePool = await getPool(sourceServer);
        
        // Gọi Model để lấy dữ liệu sách từ nguồn
        const book = await TransferModel.getSourceBook(sourcePool, bookId);

        if (!book) {
            return res.status(404).json({ 
                success: false, 
                message: `Không tìm thấy sách ID ${bookId} tại ${sourceServer}` 
            });
        }

        // =========================================================
        // BƯỚC 2: TƯƠNG TÁC SERVER ĐÍCH (CHECK EXISTENCE & INSERT)
        // =========================================================
        const targetPool = await getPool(targetServer);

        // Gọi Model kiểm tra xem sách đã có ở đích chưa (theo Tên sách)
        const isExist = await TransferModel.checkBookExists(targetPool, book.TenSach);

        if (isExist) {
            // Trả về lỗi 409 Conflict nếu sách đã tồn tại
            return res.status(409).json({ 
                success: false, 
                message: `Sách "${book.TenSach}" đã tồn tại ở server đích (${targetServer}). Không thể chuyển!` 
            });
        }

        // Gọi Model để thực hiện lệnh INSERT vào server đích
        await TransferModel.insertBook(targetPool, book);

        console.log("✅ [Transfer MVC] Thành công!");
        
        // Trả kết quả thành công về cho Frontend
        return res.json({ 
            success: true, 
            message: `Đã chuyển sách "${book.TenSach}" sang ${targetServer} thành công!` 
        });

    } catch (error) {
        console.error("🔥 [Transfer Error]", error);
        return res.status(500).json({ 
            success: false, 
            message: 'Lỗi hệ thống trong quá trình chuyển dữ liệu', 
            error: error.message 
        });
    }
};