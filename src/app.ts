const Koa = require('koa')
const app = new Koa()

import  Koaa from 'koa'

const koaJson = require('koa-json')
const bodyParser = require('koa-bodyparser')
const { koaBody } = require('koa-body')
const Router = require('@koa/router')
const router = new Router()
const cors = require('koa2-cors')
const fs = require('fs')
const path = require('path')
const staticServe = require('koa-static')


const uploadDir = path.join(__dirname, '');
// console.log(uploadDir,'uploadDir:')
// if (!fs.existsSync(uploadDir)) {
//     fs.mkdirSync(uploadDir)
// }

app.use(cors())
app.use(koaJson())
app.use(staticServe(uploadDir))
app.use(koaBody({
    multipart: true, // 开启文件上传支持
    formidable: {
        // uploadDir: path.join(__dirname, 'uploads'), // 上传目录
        // keepExtensions: true, // 保留扩展名
        maxFileSize: 50 * 1024 * 1024, // 最大限制文件大小5MB
    }
}))


// 异常处理
const abnormal = require('./expection/abnormal')
// import { abnormal } from './expection/abnormal'
app.use(abnormal)

const login = require('./login/login.ts')
const english = require('./course/english')
const fileOper = require('./common/fileOper')
const streamSse = require('./common/stremSse')

router.use('/api/english', english)
router.use('/api/stream', streamSse)
router.use('/api/common', fileOper)
router.use('/api', login)

app.use(router.routes()).use(router.allowedMethods())

app.listen(8000, () => {
    console.log('启动服务成功')
})
