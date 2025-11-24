const SachModel = require('../models/sachModel');

// Lấy danh sách
exports.getSach = async (req, res) => {
    try {
        const data = await SachModel.getAll(req.db);
        res.json({ 
            ok: true, 
            data: data,
            server: req.serverName 
        });
    } catch (error) {
        res.status(500).json({ ok: false, error: error.message });
    }
};

// Thêm mới
exports.createSach = async (req, res) => {
    try {
        const { masach, tensach, manxb, matg } = req.body;
        
        // Validate dữ liệu cơ bản
        if (!masach || !tensach || !manxb || !matg) {
            return res.status(400).json({ 
                ok: false, 
                error: 'Vui lòng nhập đầy đủ: Mã sách, Tên sách, NXB và Tác giả' 
            });
        }

        const data = await SachModel.create(req.db, req.body);
        res.status(201).json({ 
            ok: true, 
            message: 'Thêm sách thành công', 
            data: data 
        });
    } catch (error) {
        // Bắt lỗi trùng khóa chính
        if (error.message.includes('PRIMARY KEY')) {
            return res.status(400).json({ ok: false, error: 'Mã sách đã tồn tại!' });
        }
        res.status(500).json({ ok: false, error: error.message });
    }
};

// Cập nhật
exports.updateSach = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await SachModel.update(req.db, id, req.body);
        res.json({ 
            ok: true, 
            message: 'Cập nhật thành công', 
            data: data 
        });
    } catch (error) {
        res.status(500).json({ ok: false, error: error.message });
    }
};

// Xóa
exports.deleteSach = async (req, res) => {
    try {
        const { id } = req.params;
        await SachModel.delete(req.db, id);
        res.json({ 
            ok: true, 
            message: 'Xóa sách thành công' 
        });
    } catch (error) {
        // Bắt lỗi ràng buộc khóa ngoại (nếu có sót logic ở model)
        if (error.message.includes('REFERENCE constraint')) {
            return res.status(400).json({ 
                ok: false, 
                error: 'Sách đang được mượn, không thể xóa.' 
            });
        }
        res.status(500).json({ ok: false, error: error.message });
    }
};