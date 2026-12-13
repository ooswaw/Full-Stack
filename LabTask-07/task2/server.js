const path = require('node:path');
const { createApp } = require('./app.js');
const port = Number(process.env.PORT || 3005);
const dataDir = process.env.DATA_DIR || path.join(__dirname, 'data');
createApp(dataDir).listen(port, () => {
  console.log(`wow by uswa persistent API: http://localhost:${port}`);
  console.log(`Data directory: ${dataDir}`);
});
