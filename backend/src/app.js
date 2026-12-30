import express from 'express'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import router from './routes/index.js'
const app = express()
app.use(helmet(), express.json({ limit: '50kb' }), cookieParser())
app.use('/api', router)
app.use((err, req, res, next) => {
  const status = err.status || (err.code === 11000 ? 409 : ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500)
  if (status === 500) console.error(err)
  res.status(status).json({ message: status === 500 ? 'Server error' : status === 409 ? 'This record already exists' : err.message })
})
export default app
