const pg = require('pg')

const path = require('path')

require('dotenv').config({
    path: path.resolve(__dirname, './../../.env')
})

const { Pool } = pg

const pool = new Pool({
    user: process.env.DB_USER || 'eacm',
    host: process.env.DB_HOST  || 'localhost',
    database: process.env.DB_NAME || 'x_postgres',
    password: process.env.DB_PASSWORD,
    port: 5433,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000
})

pool.on('error', (err) => {
    console.error('Error inesperado en el cliente de la base de datos', err);
    process.exit(-1);
})

module.exports = {
    pool
}