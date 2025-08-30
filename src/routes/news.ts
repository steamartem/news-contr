import express from 'express';
import multer from 'multer';
import path from 'path';
import { getDB } from '../models/database';

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Разрешены только изображения!'));
    }
  }
});

router.get('/', async (req, res) => {
  try {
    const db = getDB();
    const [rows] = await db.execute(`
      SELECT n.id, n.title, n.image_path, n.published_at, u.username as author
      FROM news n 
      LEFT JOIN users u ON n.user_id = u.id 
      ORDER BY n.published_at DESC
    `);
    
    res.json(rows);
  } catch (error) {
    console.error('Ошибка получения новостей:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDB();
    
    const [rows] = await db.execute(`
      SELECT n.*, u.username as author
      FROM news n 
      LEFT JOIN users u ON n.user_id = u.id 
      WHERE n.id = ?
    `, [id]);
    
    if (Array.isArray(rows) && rows.length === 0) {
      return res.status(404).json({ error: 'Новость не найдена' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Ошибка получения новости:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { title, content, username } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ error: 'Заголовок и содержимое обязательны' });
    }
    
    const db = getDB();
    
    let [userRows] = await db.execute(
      'SELECT id FROM users WHERE username = ?',
      [username || 'Anonymous']
    );
    
    let userId;
    if (Array.isArray(userRows) && userRows.length === 0) {
      const [result] = await db.execute(
        'INSERT INTO users (username) VALUES (?)',
        [username || 'Anonymous']
      );
      userId = (result as any).insertId;
    } else {
      userId = (userRows as any)[0].id;
    }
    
    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;
    
    const [result] = await db.execute(
      'INSERT INTO news (title, content, image_path, user_id) VALUES (?, ?, ?, ?)',
      [title, content, imagePath, userId]
    );
    
    const newsId = (result as any).insertId;
    
    const [newsRows] = await db.execute(
      'SELECT * FROM news WHERE id = ?',
      [newsId]
    );
    
    res.status(201).json(newsRows[0]);
  } catch (error) {
    console.error('Ошибка создания новости:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDB();
    
    const [rows] = await db.execute('SELECT * FROM news WHERE id = ?', [id]);
    
    if (Array.isArray(rows) && rows.length === 0) {
      return res.status(404).json({ error: 'Новость не найдена' });
    }
    
    await db.execute('DELETE FROM news WHERE id = ?', [id]);
    
    res.json({ message: 'Новость успешно удалена' });
  } catch (error) {
    console.error('Ошибка удаления новости:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

export default router;
