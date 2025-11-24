const DocgiaModel = require('../models/docgiaModel');

// Lấy danh sách
exports.getDocgia = async (req, res) => {
    try {
        const data = await DocgiaModel.getAll(req.db);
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
exports.createDocgia = async (req, res) => {
    try {
        const { madg, tendg, doituong } = req.body;
        
        // Validate
        if (!madg || !tendg) {
            return res.status(400).json({ ok: false, error: 'Vui lòng nhập Mã và Tên độc giả' });
        }

        const data = await DocgiaModel.create(req.db, req.body);
        res.status(201).json({ 
            ok: true, 
            message: 'Thêm độc giả thành công', 
            data: data 
        });
    } catch (error) {
        // Lỗi trùng khóa chính
        if (error.message.includes('PRIMARY KEY')) {
            return res.status(400).json({ ok: false, error: 'Mã độc giả đã tồn tại!' });
        }
        res.status(500).json({ ok: false, error: error.message });
    }
};

// Cập nhật
exports.updateDocgia = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await DocgiaModel.update(req.db, id, req.body);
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
exports.deleteDocgia = async (req, res) => {
    try {
        const { id } = req.params;
        await DocgiaModel.delete(req.db, id);
        res.json({ 
            ok: true, 
            message: 'Xóa thành công' 
        });
    } catch (error) {
        // Lỗi khóa ngoại
        if (error.message.includes('REFERENCE constraint')) {
            return res.status(400).json({ 
                ok: false, 
                error: 'Độc giả đang có lịch sử mượn sách, không thể xóa.' 
            });
        }
        res.status(500).json({ ok: false, error: error.message });
    }
};