const app = require('./app');
const connectDatabase = require('./config/database');

const PORT = 3000;

const startApplication = async () => {
  await connectDatabase();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Swagger: http://localhost:${PORT}/api-docs`);
  });
};

startApplication();