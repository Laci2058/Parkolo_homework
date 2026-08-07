const express = require('express');
const swaggerUi = require('swagger-ui-express');

const app = express();
const PORT = 3000;

const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Node.js Backend API',
    version: '1.0.0',
  },
  paths: {
    '/hello': {
      get: {
        summary: 'Returns hello world',
        responses: {
          200: {
            description: 'Successful response',
            content: {
              'text/plain': {
                schema: {
                  type: 'string',
                },
              },
            },
          },
        },
      },
    },
  },
};

app.get('/hello', (req, res) => {
  res.send('hello world');
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});