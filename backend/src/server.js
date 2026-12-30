import connect from './config/db.js'
import app from './app.js'
if ((process.env.JWT_SECRET || '').length < 32) throw new Error('Set a JWT_SECRET of 32+ characters in .env')
await connect()
app.listen(process.env.PORT || 5000, () => console.log('API is running'))
