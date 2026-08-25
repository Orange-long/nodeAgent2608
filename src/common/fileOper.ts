
import  Koa from 'koa'
const Router = require('@koa/router')
const router = new Router()
import { verifyToken } from '../api/getToken'
import { CourseDbOperation } from '../api/courseController'
import { checkingNullAndUndefiend } from '../utils/checkHandle'
import { dbObj } from '../api/constant'
const path = require('path')
const fs = require('fs')
const fsPromise = require('fs').promises

import { getAllFile, deleteFileFun, saveUploadImg } from '../utils/fileOp'

const BaseResult = require('../config/baseResult.ts')


// 删除图片
router.get('/deleteImg', deleteFileFun,async (ctx: Koa.BaseContext & any, next: Koa.Next) => {
  // 从上下文中直接获取GET参数
  const query = ctx.query;
  // 获取原始查询字符串
  const querystring = ctx.querystring;

  // 从request对象中获取GET参数
  const req_query = ctx.request.query;
  const req_querystring = ctx.request.querystring;
  // console.log('request::', ctx.request.query)
  
  
  new BaseResult(ctx, {
    code: 200,
    ...query,
    msg: req_query?.oprateResult ?? '服务器错误',
  }).response();  

})

// 删除文件
router.get('/deleteFile', deleteFileFun,async (ctx: Koa.BaseContext & any, next: Koa.Next) => {
  // 从上下文中直接获取GET参数
  const query = ctx.query;
  // 获取原始查询字符串
  const querystring = ctx.querystring;

  // 从request对象中获取GET参数
  const req_query = ctx.request.query;
  const req_querystring = ctx.request.querystring;
  // console.log('request::', ctx.request.query)
  
  
  new BaseResult(ctx, {
    code: 200,
    ...query,
    msg: req_query?.oprateResult ?? '服务器错误',
  }).response();  

})

// 上传图片
router.post('/uploadImg', saveUploadImg, async (ctx: Koa.BaseContext & any, next: Koa.Next) => {
  //   ctx.body = 'Hello World!';
  // 校验参数数据的合法性
  const checkResult = checkingNullAndUndefiend({...ctx.request.body}, [])
  const { wordToEnglish, picToEnglish, imgName, imgUrl, oprateResult } = ctx?.request?.body ?? {}
  // console.log('checkResult', ctx.request.body, '文件2：',ctx.request.files.imageFile)
  if (ctx.request?.files?.imageFile) {
    try {        
        new BaseResult(ctx, {
            code: 200,
            imgUrl,
            imgName,
            msg: oprateResult ?? '未知结果'
            }).response();
            return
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
        
        }
    
    } catch (error) {
        console.log('error:', error)
        new BaseResult(ctx, {
            code: 500,
            msg: '服务器错误'
        }).response()
    }
  } else {
    new BaseResult(ctx, {
        code: 500,
        msg: '服务器错误'
    }).response()
  }
})


router.get('/queryAllFile', getAllFile, async (ctx: Koa.BaseContext & any, next: Koa.Next) => {
  const query = ctx.query;
  const req_query = ctx.request.query;
  console.log('query:', query);
  
  new BaseResult(ctx, {
    code: 200,
    ...query,
    msg: req_query?.oprateResult ?? '服务器错误',
  }).response(); 
})

module.exports = router.routes()