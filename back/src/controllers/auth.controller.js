const { v4: uuidv4 } = require('uuid');
const { pool } = require('../db/pool');
const { hashPassword, verifyPassword } = require('../utils/password');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const { hashToken } = require('../utils/token');

const storeRefreshToken = async (userId, refreshToken) => {
  const tokenHash = hashToken(refreshToken);
  const decoded = verifyRefreshToken(refreshToken);
  const expiresAt = new Date(decoded.exp * 1000);
  const id = uuidv4();

  await pool.execute(
    'INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)',
    [id, userId, tokenHash, expiresAt]
  );
};

const register = async (req, res, next) => {
  try {
    const { email, password, nom, prenom } = req.body;

    const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email already in use' });
    }

    const id = uuidv4();
    const passwordHash = await hashPassword(password);

    await pool.execute(
      'INSERT INTO users (id, email, password_hash, nom, prenom, role) VALUES (?, ?, ?, ?, ?, ?)',
      [id, email, passwordHash, nom, prenom, 'user']
    );

    return res.status(201).json({ id, email, nom, prenom, role: 'user' });
  } catch (err) {
    return next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const [rows] = await pool.execute(
      'SELECT id, email, password_hash, nom, prenom, role FROM users WHERE email = ?',
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = rows[0];
    const ok = await verifyPassword(password, user.password_hash);

    if (!ok) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const accessToken = signAccessToken({ sub: user.id, role: user.role });
    const refreshToken = signRefreshToken({ sub: user.id });

    await storeRefreshToken(user.id, refreshToken);

    return res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        nom: user.nom,
        prenom: user.prenom,
        role: user.role
      }
    });
  } catch (err) {
    return next(err);
  }
};

const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: 'Missing refresh token' });
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (err) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const tokenHash = hashToken(refreshToken);
    const [rows] = await pool.execute(
      'SELECT id, user_id, revoked_at, expires_at FROM refresh_tokens WHERE token_hash = ?',
      [tokenHash]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Refresh token not found' });
    }

    const stored = rows[0];
    if (stored.revoked_at) {
      return res.status(401).json({ message: 'Refresh token revoked' });
    }

    if (new Date(stored.expires_at).getTime() < Date.now()) {
      return res.status(401).json({ message: 'Refresh token expired' });
    }

    await pool.execute('UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = ?', [stored.id]);

    const [userRows] = await pool.execute(
      'SELECT role FROM users WHERE id = ?',
      [decoded.sub]
    );

    if (userRows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const accessToken = signAccessToken({ sub: decoded.sub, role: userRows[0].role });
    const newRefreshToken = signRefreshToken({ sub: decoded.sub });
    await storeRefreshToken(decoded.sub, newRefreshToken);

    return res.json({ accessToken, refreshToken: newRefreshToken });
  } catch (err) {
    return next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: 'Missing refresh token' });
    }

    const tokenHash = hashToken(refreshToken);
    await pool.execute('UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = ?', [tokenHash]);

    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
};

const me = async (req, res, next) => {
  try {
    const userId = req.user?.sub;
    const [rows] = await pool.execute(
      'SELECT id, email, nom, prenom, role FROM users WHERE id = ?',
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  register,
  login,
  refresh,
  logout,
  me
};
