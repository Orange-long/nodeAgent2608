import {} from 'koa-router'
import  Koa from 'koa'
const Router = require('@koa/router')
const router = new Router()
import { verifyToken, dbOperation } from '../api/getToken'
import { checkingNullAndUndefiend } from '../utils/checkHandle'

const BaseResult = require('../config/baseResult.ts')

// 注册账号
router.post('/register', async (ctx: Koa.BaseContext & any, next: Koa.Next) => {
  //   ctx.body = 'Hello World!';
  // 校验参数数据的合法性
  const checkResult = checkingNullAndUndefiend({...ctx.request.body}, ['name', 'password'])
  
  if (checkResult.isAbnormal) {
    new BaseResult(ctx, {
      code: 400,
      msg: checkResult.result,
      traceId: checkResult.traceId,
    }).response()

    return ;
  }

  // 获取数据库操作需要的token
  const verifyRes = await new verifyToken().getToken()

  if (!verifyRes.scuess) {
    new BaseResult(ctx, {
      code: 500,
      msg: verifyRes.token
    }).response()

  } else {
    // 检查是否已有判断是否要创建
    if (true) {

    }
    const queryRes = await new dbOperation().queryBy({access_token: verifyRes.token, ...ctx.request.body})
    console.log('queryRes:', queryRes)
  }
})

// 账号登录
router.post('/login', async (ctx: Koa.BaseContext & any, next: Koa.Next) => {
  //   ctx.body = 'Hello World!';
  // 校验参数数据的合法性
  const checkResult = checkingNullAndUndefiend({...ctx.request.body}, ['name', 'password'])
  console.log('checkResult', checkResult, ctx.request.body)
  if (checkResult.isAbnormal) {
    new BaseResult(ctx, {
      code: 400,
      msg: checkResult.result,
      traceId: checkResult.traceId,
    }).response()

    return ;
  }

  // 获取数据库操作需要的token
  const verifyRes = await new verifyToken().getToken()
  console.log('verifyRes:', verifyRes)
  if (!verifyRes.scuess) {
    new BaseResult(ctx, {
      code: 500,
      msg: verifyRes.token
    }).response()

  } else {
    // 检查是否已有判断是否要创建
    if (true) {

    }
    const addRes = await new dbOperation().addData({access_token: verifyRes.token, ...ctx.request.body})
    new BaseResult(ctx, {
      code: 200,
      msg: '新建成功'
    }).response()
  }
})

module.exports = router.routes()