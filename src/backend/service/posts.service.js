const { pool } = require('../db');

async function getAllPosts(cursor) {


     if (cursor === null || cursor === undefined) {
        cursor = new Date()
    }

    const parsed = new Date(cursor)

    if (Number.isNaN(parsed.getTime())) {
        const error = new Error('Fecha invalida')
        error.code = "INVALID_DATE"
        throw error
    }

    const result = await pool.query(
        'SELECT id, content, "mediaUrl", "authorId", "placeId", "createdAt" FROM "Post" WHERE "createdAt" < $1 ORDER BY "createdAt" DESC LIMIT 100',
        [cursor]
    )

    return result.rows
}

async function getPostById(postId) {
    if (!postId || typeof postId !== "number" || Number.isNaN(postId)) {
        const error = new Error('identificador del post invalido o inexistente')
        error.code = 'INVALID_ID'
        throw error
    }

    const result = await pool.query(
        'SELECT id, content, "mediaUrl", "authorId", "placeId", "createdAt" FROM "Post" WHERE id = $1',
        [postId]        
    )

    if (!result.rows[0]) {
        const error = new Error('Este post no existe')
        error.code = "UNEXISTED_POST"
        throw error
    }

    return result.rows[0]
}

async function createPost(authorId, content, mediaUrl, placeId) {

    if (!authorId || typeof authorId !== "string") {
        const error = new Error("Id invalido o inexistente")
        error.code = "INVALID_ID"
        throw error
    }

    if (!content || typeof content !== "string" || !content.trim()) {
        const error = new Error("No se puede agregar un Post vacio")
        error.code = "INVALID_POST"
        throw error
    }

    const result = await pool.query(
        `INSERT INTO "Post" ("authorId", content, "mediaUrl", "placeId") VALUES ($1, $2, $3, $4) RETURNING *`,
        [authorId, content, mediaUrl, placeId]
    )

    return result.rows[0]
}

async function editPost(postId, content, authorId, mediaUrl, placeId) {

    if (!postId || typeof postId !== "number" || Number.isNaN(postId)) {
        const error = new Error("Id invalido o inexistente")
        error.code = "INVALID_ID"
        throw error
    }

    const result = await pool.query(
        `SELECT id, content, "authorId", "mediaUrl", "placeId" FROM "Post" WHERE id = $1`,
        [postId]
    )

    if (!result.rows[0]) {
        const error = new Error('No existe este Post')
        error.code = 'UNEXISTED_POST'
        throw error
    }

    if (result.rows[0].authorId !== authorId) {
        const error = new Error("No eres dueño de este post")
        error.code = "INVALID_REQUEST"
        throw error
    }

    const editedResult = await pool.query(
        'UPDATE "Post" SET content = COALESCE($2, content), mediaUrl = COALESCE($3, mediaUrl), placeId = COALESCE($4, placeId) WHERE id = $1 RETURNING *',
        [postId, content, mediaUrl, placeId]
    )

    return editedResult.rows[0]
}

async function deletePost(postId, authorId) {
    if (!postId || typeof postId !== "number" || Number.isNaN(postId)) {
        const error = new Error('id invalido o inexistente')
        error.code = "INVALID_ID"
        throw error
    }

    if (!authorId || typeof authorId !== "number" || Number.isNaN(authorId)) {
        const error = new Error('id invalido o inexistente')
        error.code = "INVALID_ID"
        throw error
    }

    const result = await pool.query(
        'DELETE FROM "Post" WHERE id = $1 AND authorId = $2',
        [postId, authorId]
    )

    if (!result.rowCount) {
        const error = new Error('Ningun post fue eliminado')
        error.code = "UNEXISTED_POST"
        throw error
    }
}

module.exports = {
    getAllPosts,
    getPostById,
    createPost,
    editPost,
    deletePost
}