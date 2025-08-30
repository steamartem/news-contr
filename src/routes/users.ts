import express from 'express';
import { getDB } from '../models/database';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const db = getDB();
    const [rows] = await db.execute(`
      SELECT id, username, role, created_at
      FROM users
      ORDER BY created_at DESC
    `);
    
    res.json(rows);
  } catch (error) {
    console.error('Ошибка получения пользователей:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { username, role = 'user' } = req.body;
    
    if (!username) {
      return res.status(400).json({ error: 'Имя пользователя обязательно' });
    }
    
    const db = getDB();

    const [existingUsers] = await db.execute(
      'SELECT id FROM users WHERE username = ?',
      [username]
    );
    
    if (Array.isArray(existingUsers) && existingUsers.length > 0) {
      return res.status(400).json({ error: 'Пользователь с таким именем уже существует' });
    }
    
    const [result] = await db.execute(
      'INSERT INTO users (username, role) VALUES (?, ?)',
      [username, role]
    );
    
    const userId = (result as any).insertId;
    
    const [userRows] = await db.execute(
      'SELECT * FROM users WHERE id = ?',
      [userId]
    );
    
    res.status(201).json(userRows[0]);
  } catch (error) {
    console.error('Ошибка создания пользователя:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDB();
    
    const [rows] = await db.execute(
      'SELECT id, username, role, created_at FROM users WHERE id = ?',
      [id]
    );
    
    if (Array.isArray(rows) && rows.length === 0) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Ошибка получения пользователя:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { username, role } = req.body;
    
    if (!username) {
      return res.status(400).json({ error: 'Имя пользователя обязательно' });
    }
    
    const db = getDB();
    
    const [existingUser] = await db.execute(
      'SELECT id FROM users WHERE id = ?',
      [id]
    );
    
    if (Array.isArray(existingUser) && existingUser.length === 0) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    
    const [duplicateUsers] = await db.execute(
      'SELECT id FROM users WHERE username = ? AND id != ?',
      [username, id]
    );
    
    if (Array.isArray(duplicateUsers) && duplicateUsers.length > 0) {
      return res.status(400).json({ error: 'Пользователь с таким именем уже существует' });
    }
    
    await db.execute(
      'UPDATE users SET username = ?, role = ? WHERE id = ?',
      [username, role, id]
    );
    
    const [userRows] = await db.execute(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );
    
    res.json(userRows[0]);
  } catch (error) {
    console.error('Ошибка обновления пользователя:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDB();
    
    const [rows] = await db.execute('SELECT * FROM users WHERE id = ?', [id]);
    
    if (Array.isArray(rows) && rows.length === 0) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    
    if ((rows as any)[0].role === 'admin') {
      return res.status(403).json({ error: 'Нельзя удалить администратора' });
    }
    
    await db.execute('DELETE FROM users WHERE id = ?', [id]);
    
    res.json({ message: 'Пользователь успешно удален' });
  } catch (error) {
    console.error('Ошибка удаления пользователя:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

export default router;
