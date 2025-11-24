const TacgiaModel = require('../models/tacgiaModel');

// Lấy danh sách
exports.getTacgia = async (req, res) => {
    try {
        const data = await TacgiaModel.getAll(req.db);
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
exports.createTacgia = async (req, res) => {
    try {
        const { matg, tentg, chuyenmon } = req.body;
        
        // Validate dữ liệu
        if (!matg || !tentg) {
            return res.status(400).json({ ok: false, error: 'Vui lòng nhập Mã tác giả và Tên tác giả' });
        }

        const data = await TacgiaModel.create(req.db, req.body);
        res.status(201).json({ 
            ok: true, 
            message: 'Thêm tác giả thành công', 
            data: data 
        });
    } catch (error) {
        // Bắt lỗi trùng khóa chính
        if (error.message.includes('PRIMARY KEY')) {
            return res.status(400).json({ ok: false, error: 'Mã tác giả đã tồn tại!' });
        }
        res.status(500).json({ ok: false, error: error.message });
    }
};

// Cập nhật
exports.updateTacgia = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await TacgiaModel.update(req.db, id, req.body);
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
exports.deleteTacgia = async (req, res) => {
    try {
        const { id } = req.params;
        await TacgiaModel.delete(req.db, id);
        res.json({ 
            ok: true, 
            message: 'Xóa thành công' 
        });
    } catch (error) {
        // Xử lý lỗi khóa ngoại SQL
        if (error.message.includes('REFERENCE constraint')) {
            return res.status(400).json({ ok: false, error: 'Không thể xóa vì tác giả này đang có dữ liệu sách.' });
        }
        res.status(500).json({ ok: false, error: error.message });
    }
};