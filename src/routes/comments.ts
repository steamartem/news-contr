import express from 'express';
import { getDB } from '../models/database';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { news_id } = req.query;
    const db = getDB();
    
    let query = `
      SELECT c.*, u.username as author, n.title as news_title
      FROM comments c
      LEFT JOIN users u ON c.user_id = u.id
      LEFT JOIN news n ON c.news_id = n.id
    `;
    
    let params: any[] = [];
    
    if (news_id) {
      query += ' WHERE c.news_id = ?';
      params.push(news_id);
    }
    
    query += ' ORDER BY c.created_at DESC';
    
    const [rows] = await db.execute(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Ошибка получения комментариев:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { text, news_id, username } = req.body;
    
    if (!text || !news_id) {
      return res.status(400).json({ error: 'Текст комментария и ID новости обязательны' });
    }
    
    const db = getDB();
    
    const [newsRows] = await db.execute('SELECT * FROM news WHERE id = ?', [news_id]);
    
    if (Array.isArray(newsRows) && newsRows.length === 0) {
      return res.status(404).json({ error: 'Новость не найдена' });
    }
    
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
    
    const [result] = await db.execute(
      'INSERT INTO comments (text, user_id, news_id) VALUES (?, ?, ?)',
      [text, userId, news_id]
    );
    
    const commentId = (result as any).insertId;
    
    const [commentRows] = await db.execute(`
      SELECT c.*, u.username as author
      FROM comments c
      LEFT JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `, [commentId]);
    
    res.status(201).json(commentRows[0]);
  } catch (error) {
    console.error('Ошибка создания комментария:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDB();
    
    const [rows] = await db.execute('SELECT * FROM comments WHERE id = ?', [id]);
    
    if (Array.isArray(rows) && rows.length === 0) {
      return res.status(404).json({ error: 'Комментарий не найден' });
    }
    
    await db.execute('DELETE FROM comments WHERE id = ?', [id]);
    
    res.json({ message: 'Комментарий успешно удален' });
  } catch (error) {
    console.error('Ошибка удаления комментария:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

export default router;
