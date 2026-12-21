const { pool } = require('../db');
const crypto = require('crypto')
const bcrypt = require('bcrypt');

const jwt = require('jsonwebtoken')

const emailService = require('./email.service');

async function registerUser(username, displayName, email, password) {
    try {
        const result = await pool.query(
            'SELECT id FROM "User" WHERE email = $1 OR username = $2',
            [email, username]
        )

        if (result.rows.length > 0) {
            const error = new Error('Ya existe un usuario con ese correo electrónico o nombre de usuario');
            error.code = "USER_ALREADY_EXISTS";
            throw error;
        }

        await pool.query(
            'DELETE FROM tempo_register WHERE expires_at <= NOW()'
        )

        const tempoResult = await pool.query(
            'SELECT id FROM "tempo_register" WHERE email = $1 OR username = $2',
            [email, username]
        )

        if (tempoResult.rows.length > 0) {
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
    } catch (err) {
        if (err.code === "23505") {
            const error = new Error('Ya existe un usuario con ese correo electrónico o nombre de usuario');
            error.code = "USER_ALREADY_EXISTS";
            throw error;
        }
        console.error(err.code, err.command, err.responseCode)
        throw err
    }
}

async function loginUser(loginEmail, password) {
    const userResult = await pool.query(
        `SELECT id, "passwordHash", username, "displayName", email FROM "User" WHERE email = $1`,
        [loginEmail]
    )

    if (!userResult.rows[0]) {
        const error = new Error("Ingrese los datos correctamente o registrese en caso de no haberlo hecho ya");
        error.code = "INVALID_CREDENTIALS"
        throw error
    }

    const userFinded = userResult.rows[0]

    const userValid = await bcrypt.compare(
        password,
        userFinded.passwordHash,
    )

    if (userValid === false) {
        const error = new Error("Ingrese los datos correctamente o registrese en caso de no haberlo hecho ya");
        error.code = "INVALID_CREDENTIALS"
        throw error
    }

    const { id , username, displayName, email } = userFinded

    const user = {
        id,
        username,
        email,
        displayName
    }

    const token = jwt.sign({ id: userFinded.id, email: userFinded.email },
        process.env.JWT_SECRET, { expiresIn: '1h' });
    
    return {
        token,
        user
    }
}

async function verifyRegistrationCode(email, code) {
    const result = await pool.query(
        `SELECT username, display_name, email, password_hash, verification_code_hash, expires_at FROM tempo_register WHERE email = $1`,
        [email]
    )

    if (result.rows.length === 0) {
        const error = new Error("Correo inexistente")
        error.code = "NON_EXISTENT_EMAIL"
        throw error
    }

    const pendingRegistration = result.rows[0]

    if (!code) {
        const error = new Error("Se requiere el codigo de verificacion");
        error.code = "REQUIRED_CODE";
        throw error;
    }

    if (Date.now() >= pendingRegistration.expires_at) {
        const error = new Error('Este codigo a expirado o vencido, por favor vuelve a pedir otro');
        error.code = "CODE_EXPIRED";
        throw error;
    }

    const codeIsValid = await bcrypt.compare(
        code,
        pendingRegistration.verification_code_hash
    )

    if (codeIsValid === false) {
        const error = new Error('Este codigo es invalido');
        error.code = "CODE_INVALID";
        throw error;
    }

    return pendingRegistration
}

async function createUserFromPendingRegistration(pendingRegistration) {
    const conection = await pool.connect()

    try {

        await conection.query("BEGIN");

        const userResult = await conection.query(
            `INSERT INTO "User" (username, "displayName", email, "passwordHash") VALUES ($1, $2, $3, $4) RETURNING  id, username, "displayName", email`,
            [pendingRegistration.username, pendingRegistration.display_name, pendingRegistration.email, pendingRegistration.password_hash]
        )

        await conection.query(
            `DELETE FROM "tempo_register" WHERE email = $1`, [pendingRegistration.email]
        )

        await conection.query("COMMIT")
        return userResult.rows[0]
    } catch (err) {
        await conection.query("ROLLBACK")
        throw err
    } finally {
        conection.release()
    }
}

module.exports = {
    registerUser,
    verifyRegistrationCode,
    createUserFromPendingRegistration,
    loginUser
}