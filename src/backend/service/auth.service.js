const { pool } = require('../db');

const bcrypt = require('bcrypt');

async function registerUser(username, displayName, email, password) {
    const result = await pool.query(
        'SELECT id FROM "User" WHERE email = $1 OR username = $2',
        [email, username]
    )

    if (result.rows.length > 0) {
        throw new Error('Ya existe un usuario con ese correo electrónico o nombre de usuario');
    }

    const hashedPassword = await bcrypt.hash(password, 10)
}

module.exports = {
    registerUser
}