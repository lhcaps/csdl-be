const MuonModel = require('../models/muonModel');

// Lấy danh sách
exports.getMuon = async (req, res) => {
    try {
        const data = await MuonModel.getAll(req.db);
        res.json({ ok: true, data: data, server: req.serverName });
    } catch (error) {
        res.status(500).json({ ok: false, error: error.message });
    }
};

// Tạo phiếu mượn
exports.createMuon = async (req, res) => {
    try {
        const { madg, masach, ngaymuon } = req.body;
        
        if (!madg || !masach || !ngaymuon) {
            return res.status(400).json({ ok: false, error: 'Thiếu thông tin mượn (Độc giả, Sách, Ngày mượn)' });
        }

        const data = await MuonModel.create(req.db, req.body);
        res.status(201).json({ 
            ok: true, 
            message: 'Mượn sách thành công', 
            data: data 
        });
    } catch (error) {
        // Bắt lỗi trùng khóa chính (Cùng 1 người mượn 1 cuốn sách 2 lần vào cùng 1 ngày - hiếm nhưng có thể)
        if (error.message.includes('PRIMARY KEY')) {
            return res.status(400).json({ ok: false, error: 'Phiếu mượn này đã tồn tại!' });
        }
        // Trả về lỗi nghiệp vụ (Sách đang bận)
        res.status(400).json({ ok: false, error: error.message });
    }
};

// Cập nhật (Trả sách)
exports.updateMuon = async (req, res) => {
    try {
        // ID từ Frontend gửi lên dạng: "DG01_S001"
        const { id } = req.params; 
        
        // Tách chuỗi để lấy madg và masach
        const [madg, masach] = id.split('_');

        if (!madg || !masach) {
            return res.status(400).json({ ok: false, error: 'ID không hợp lệ. Định dạng yêu cầu: MADG_MASACH' });
        }

        const data = await MuonModel.update(req.db, madg, masach, req.body);
        
        res.json({ 
            ok: true, 
            message: 'Trả sách thành công', 
            data: data 
        });
    } catch (error) {
        res.status(500).json({ ok: false, error: error.message });
    }
};