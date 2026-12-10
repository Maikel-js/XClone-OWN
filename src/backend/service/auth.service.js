const { pool } = require('../db');
const crypto = require('crypto')
const bcrypt = require('bcrypt');

const emailService = require('./email.service')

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

    const verification_code = crypto.randomInt(0, 1000000).toString().padStart(6, '0')

    const hashed_verification_code = await bcrypt.hash(verification_code, 10)

    const created_time = new Date();

    const expires_time = new Date(created_time.getTime() + 10 * 60 * 1000)

    const displayNameOptional = (displayName || '').trim() || username;

    const insertTempoResult = await pool.query(
        'INSERT INTO tempo_register(username, display_name, email, password_hash, verification_code_hash, expires_at) VALUES($1, $2, $3, $4, $5, $6)',
        [username, displayNameOptional, email, hashedPassword, hashed_verification_code, expires_time]
    )

    await emailService.sendVerificationCode(email, verification_code)

    // const insertResult = await pool.query('INSERT INTO "User" (username, "displayName", email, "passwordHash") VALUES ($1, $2, $3, $4) RETURNING  id, username, "displayName", email',
    //     [username, displayNameOptional, email, hashedPassword])
    // return insertResult.rows[0];
}

module.exports = {
    registerUser
}