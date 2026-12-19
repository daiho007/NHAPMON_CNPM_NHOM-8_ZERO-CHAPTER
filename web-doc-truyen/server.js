const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// 1. KHO DỮ LIỆU MẪU (IN-MEMORY DATABASE)
// ==========================================
const GENRES = [
  { id: 'tien-hiep', name: 'Tiên Hiệp' },
  { id: 'huyen-huyen', name: 'Huyền Huyễn' },
  { id: 'do-thi', name: 'Đô Thị' },
  { id: 'kiem-hiep', name: 'Kiếm Hiệp' },
  { id: 'trinh-tham', name: 'Trinh Thám' },
  { id: 'ngon-tinh', name: 'Ngôn Tình' }
];

let stories = [
  {
    id: 1,
    title: 'Phàm Nhân Tu Tiên',
    author: 'Vong Ngữ',
    description: 'Một thiếu niên bình thường ở sơn thôn gia nhập giang hồ tiểu môn phái, từng bước bước lên con đường tu tiên.',
    genres: ['tien-hiep', 'huyen-huyen'],
    updatedAt: new Date().toISOString()
  },
  {
    id: 2,
    title: 'Đấu Phá Thương Khung',
    author: 'Thiên Tằm Thổ Đậu',
    description: 'Thế giới đấu khí không có ma pháp hoa lệ, chỉ có đấu khí phồn thịnh đến đỉnh phong.',
    genres: ['huyen-huyen'],
    updatedAt: new Date().toISOString()
  }
];

let chapters = [
  {
    id: 101,
    storyId: 1,
    chapterNumber: 1,
    title: 'Sơn biên tiểu thôn',
    content: 'Nhị Lăng Tử đứng trên sườn đồi nhìn về phía trấn Thanh Ngưu...'
  },
  {
    id: 102,
    storyId: 1,
    chapterNumber: 2,
    title: 'Thất Huyền Môn',
    content: 'Hàn Lập chính thức bước chân vào ngưỡng cửa giang hồ...'
  },
  {
    id: 103,
    storyId: 2,
    chapterNumber: 1,
    title: 'Vẫn lạc thiên tài',
    content: 'Đấu Chi Khí, ba đoạn! Nhìn dòng chữ trên bia đá, Tiêu Viêm khẽ thở dài...'
  }
];

let nextStoryId = 3;
let nextChapterId = 104;

// ==========================================
// 2. MIDDLEWARE KIỂM TRA QUYỀN ADMIN PHÍA SERVER
// ==========================================
function requireAdmin(req, res, next) {
  // Lấy vai trò từ header giả lập (trong thực tế sẽ giải mã từ JWT/Session)
  const role = req.headers['x-user-role'];

  if (role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'TRUY CẬP BỊ TỪ CHỐI (403): Chỉ tài khoản Admin mới có quyền thực hiện thao tác quản trị này!'
    });
  }
  next();
}

// ==========================================
// 3. CÁC API ĐỌC DỮ LIỆU (MEMBER & ADMIN ĐỀU XEM ĐƯỢC)
// ==========================================
app.get('/api/genres', (req, res) => {
  res.json({ success: true, data: GENRES });
});

app.get('/api/stories', (req, res) => {
  const enrichedStories = stories.map(story => ({
    ...story,
    chapterCount: chapters.filter(c => c.storyId === story.id).length
  }));
  res.json({ success: true, data: enrichedStories });
});

app.get('/api/stories/:storyId/chapters', (req, res) => {
  const storyId = Number(req.params.storyId);
  const storyChapters = chapters
    .filter(c => c.storyId === storyId)
    .sort((a, b) => a.chapterNumber - b.chapterNumber);
  res.json({ success: true, data: storyChapters });
});

app.post('/api/import-stories', requireAdmin, async (req, res) => {
  const { sourceUrl } = req.body;

  let url;
  try {
    url = new URL(sourceUrl);
  } catch {
    return res.status(400).json({ success: false, message: 'URL nguồn truyện không hợp lệ!' });
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    return res.status(400).json({ success: false, message: 'Nguồn truyện phải sử dụng giao thức HTTP hoặc HTTPS!' });
  }

  const hostname = url.hostname.toLowerCase();
  if (hostname === 'localhost' || hostname.endsWith('.localhost') || hostname === '::1' ||
      /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(hostname)) {
    return res.status(400).json({ success: false, message: 'Không cho phép nhập truyện từ địa chỉ nội bộ.' });
  }

  try {
    const response = await fetch(url.toString(), {
      headers: { 'Accept': 'application/json,text/plain,*/*', 'User-Agent': 'ZERO-CHAPTER-Admin/1.0' },
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
      throw new Error(`Nguồn trả về mã HTTP ${response.status}`);
    }

    const payload = await response.json();
    const sourceItems = Array.isArray(payload)
      ? payload
      : Array.isArray(payload.data)
        ? payload.data
        : Array.isArray(payload.stories)
          ? payload.stories
          : null;

    if (!sourceItems) {
      return res.status(422).json({
        success: false,
        message: 'API nguồn phải trả về mảng truyện hoặc một trường data/stories chứa mảng.'
      });
    }

    let importedCount = 0;
    for (const item of sourceItems) {
      const title = String(item.title || item.name || '').trim();
      const author = String(item.author || item.writer || 'Chưa rõ').trim();
      if (!title) continue;

      let genreIds = Array.isArray(item.genres)
        ? item.genres
        : String(item.genre || item.category || '').split(/[|,]/);

      genreIds = genreIds
        .map(value => String(value).trim())
        .map(value => {
          const genre = GENRES.find(g =>
            g.id === value.toLowerCase().replace(/\s+/g, '-') ||
            g.name.toLowerCase() === value.toLowerCase()
          );
          return genre ? genre.id : null;
        })
        .filter(Boolean);

      if (genreIds.length === 0) genreIds = ['do-thi'];

      stories.push({
        id: nextStoryId++,
        title,
        author,
        description: String(item.description || item.summary || '').trim(),
        genres: [...new Set(genreIds)],
        updatedAt: new Date().toISOString()
      });
      importedCount++;
    }

    if (importedCount === 0) {
      return res.status(422).json({ success: false, message: 'API không có truyện hợp lệ để nhập.' });
    }

    res.status(201).json({
      success: true,
      message: `Đã nhập thành công ${importedCount} truyện từ nguồn.`,
      data: { importedCount }
    });
  } catch (error) {
    res.status(502).json({
      success: false,
      message: `Không thể kết nối API nguồn: ${error.message}`
    });
  }
});

// ==========================================
// 4. CÁC API QUẢN TRỊ TRUYỆN (BẮT BUỘC QUYỀN ADMIN)
// ==========================================
app.post('/api/stories', requireAdmin, (req, res) => {
  const { title, author, description, genres } = req.body;

  // Validate dữ liệu phía server
  if (!title || !title.trim() || !author || !author.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Tên truyện và tên tác giả là trường bắt buộc!'
    });
  }
  if (!Array.isArray(genres) || genres.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng gán ít nhất 1 thể loại cho truyện!'
    });
  }

  const newStory = {
    id: nextStoryId++,
    title: title.trim(),
    author: author.trim(),
    description: (description || '').trim(),
    genres,
    updatedAt: new Date().toISOString()
  };

  stories.push(newStory);
  res.status(201).json({ success: true, message: 'Thêm truyện thành công!', data: newStory });
});

app.put('/api/stories/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const storyIndex = stories.findIndex(s => s.id === id);

  if (storyIndex === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy truyện!' });
  }

  const { title, author, description, genres } = req.body;
  if (!title || !title.trim() || !author || !author.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Tên truyện và tên tác giả không được để trống!'
    });
  }
  if (!Array.isArray(genres) || genres.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Truyện phải có ít nhất 1 thể loại!'
    });
  }

  stories[storyIndex] = {
    ...stories[storyIndex],
    title: title.trim(),
    author: author.trim(),
    description: (description || '').trim(),
    genres,
    updatedAt: new Date().toISOString()
  };

  res.json({ success: true, message: 'Cập nhật truyện thành công!', data: stories[storyIndex] });
});

app.delete('/api/stories/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const exists = stories.some(s => s.id === id);

  if (!exists) {
    return res.status(404).json({ success: false, message: 'Truyện không tồn tại!' });
  }

  stories = stories.filter(s => s.id !== id);
  // Xóa luôn các chương thuộc truyện này
  chapters = chapters.filter(c => c.storyId !== id);

  res.json({ success: true, message: 'Đã xóa truyện và toàn bộ chương liên quan!' });
});

// ==========================================
// 5. CÁC API QUẢN TRỊ CHƯƠNG (BẮT BUỘC QUYỀN ADMIN)
// ==========================================
app.post('/api/stories/:storyId/chapters', requireAdmin, (req, res) => {
  const storyId = Number(req.params.storyId);
  const storyExists = stories.some(s => s.id === storyId);
  if (!storyExists) {
    return res.status(404).json({ success: false, message: 'Truyện không tồn tại!' });
  }

  const { chapterNumber, title, content } = req.body;
  if (!chapterNumber || Number(chapterNumber) <= 0 || !title || !title.trim() || !content || !content.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Số chương (> 0), tiêu đề chương và nội dung là bắt buộc!'
    });
  }

  const newChapter = {
    id: nextChapterId++,
    storyId,
    chapterNumber: Number(chapterNumber),
    title: title.trim(),
    content: content.trim()
  };

  chapters.push(newChapter);
  res.status(201).json({ success: true, message: 'Thêm chương mới thành công!', data: newChapter });
});

app.put('/api/chapters/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const idx = chapters.findIndex(c => c.id === id);

  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy chương!' });
  }

  const { chapterNumber, title, content } = req.body;
  if (!chapterNumber || Number(chapterNumber) <= 0 || !title || !title.trim() || !content || !content.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng nhập đầy đủ số chương, tiêu đề và nội dung!'
    });
  }

  chapters[idx] = {
    ...chapters[idx],
    chapterNumber: Number(chapterNumber),
    title: title.trim(),
    content: content.trim()
  };

  res.json({ success: true, message: 'Cập nhật chương thành công!', data: chapters[idx] });
});

app.delete('/api/chapters/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const exists = chapters.some(c => c.id === id);

  if (!exists) {
    return res.status(404).json({ success: false, message: 'Chương không tồn tại!' });
  }

  chapters = chapters.filter(c => c.id !== id);
  res.json({ success: true, message: 'Đã xóa chương thành công!' });
});

// Điều hướng mặc định về trang admin
app.get('/', (req, res) => {
  res.redirect('/admin.html');
});

app.listen(PORT, () => {
  console.log(`Server đang chạy tại: http://localhost:${PORT}/admin.html`);
});