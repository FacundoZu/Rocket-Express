import express, { type Application } from 'express'
import manifestRoutes from './routes/manifestRoutes.js'

const app: Application = express()

app.use(express.json())

app.use('/manifest', manifestRoutes)

export default app