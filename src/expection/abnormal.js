const expectionResult = require('./expection')

const abnormal = async (ctx, next) => {
    try {
        await next()
    } catch (error) {
        console.log('错误:',error)
        if (error instanceof expectionResult) {
            ctx.body = {
                msg: error.msg,
            }
            ctx.status = error.code
        } else {
            ctx.body = {
                msg: '未知错误'
            }
            ctx.status = 500
        }  
    }
}

module.exports = abnormal
