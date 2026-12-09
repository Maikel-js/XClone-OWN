const { pool } = require('../db');

const bcrypt = require('bcrypt');

async function registerUser(username, displayName, email, password) {
    const result = await pool.query(
        'SELECT id FROM "User" WHERE email = $1 OR username = $2',
        [email, username]
    )

    if (result.rows.length > 0) {
        const error = new Error('Ya existe un usuario con ese correo electrónico o nombre de usuario');
        error.code = "USER_ALREADY_EXISTS";
        throw error;
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const displayNameOptional = (displayName || '').trim() || username;

    const insertResult = await pool.query('INSERT INTO "User" (username, "displayName", email, "passwordHash") VALUES ($1, $2, $3, $4) RETURNING  id, username, "displayName", email',
        [username, displayNameOptional, email, hashedPassword])
    return insertResult.rows[0];
}

module.exports = {
    registerUser
}