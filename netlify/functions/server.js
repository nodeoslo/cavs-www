// Runs the built Express app as a Netlify function
const serverless = require('serverless-http')
const app = require('../../build/server.js').default

exports.handler = serverless(app)
