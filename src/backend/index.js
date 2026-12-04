const express = require('express');
const app = express();
const port = 3000;

const { pool } = require('./db')

app.use(express.json());

app.get('/health', (req, res) => {
  res.send('Hello World!');
});

app.post('/posts', (req, res) => {
  const content = req.body.content;
  const mediaUrl = req.body.mediaUrl;

  if (!content ||
    typeof content !== "string" ||
    content.trim() === ''
  ) {
    return res.status(400).json({
      error: "Content is required"
    })
  }


});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});