const { pool } = require('../db');

async function createPost(authorId, content, mediaURL, placeId) {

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
        `INSERT INTO "Post" ("authorId", content, "mediaURL", "placeId") VALUES ($1, $2, $3, $4) RETURNING *`,
        [authorId, content, mediaURL, placeId]
    )

    return result.rows[0]
}

async function editPost(postId, content, authorId, mediaURL, placeId) {
    const result = await pool.query(
        `SELECT id, content, "authorId", "mediaURL", "placeId" FROM "Post", WHERE id = $1`,
        [postId]
    )
    
}