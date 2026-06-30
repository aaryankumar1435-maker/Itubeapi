const http = require('http');
require('dotenv').config();
const app = require('./app')

const port = 8000
const server = http.createServer(app)
server.listen(port , ()=>{
  console.log(`App is running on ${port}`);
  
}) 