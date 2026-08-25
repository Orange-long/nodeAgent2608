import {} from 'koa-router'
import  Koa from 'koa'
const Router = require('@koa/router')
const router = new Router()
import { verifyToken } from '../api/getToken'
import { CourseDbOperation } from '../api/courseController'
import { checkingNullAndUndefiend } from '../utils/checkHandle'
import { dbObj } from '../api/constant'
const path = require('path')
const fs = require('fs')
import { deleteFileFun,  } from '../utils/fileOp'
import { handleEnglishCourse } from '../common/midHandle'
import HandleCourseController from './midHandlecourse'

const BaseResult = require('../config/baseResult.ts')


router.get('/queryCourse', handleEnglishCourse, async (ctx: Koa.BaseContext & any, next: Koa.Next) => {
  
  const query = ctx.query;
  const req_query = ctx.request.query;

  new BaseResult(ctx, {
    code: 200,
    ...query,
    msg: req_query?.oprateResult ?? '服务器错误',
  }).response();  

})


// 删除数据
router.get('/deleteCourse', async (ctx: Koa.BaseContext & any, next: Koa.Next) => {
  // 从上下文中直接获取GET参数
  const query = ctx.query;
  // 获取原始查询字符串
  const querystring = ctx.querystring;

  // 从request对象中获取GET参数
  const req_query = ctx.request.query;
  const req_querystring = ctx.request.querystring;
  const filePath = path.join(__dirname, `../static/file/${dbObj.imageDb}.xlsx`);
  const midController = new HandleCourseController(filePath, dbObj.imageList)
  const findItmes = await midController.findCourseItem([req_query.id])
  // console.log('request::', ctx.request.query)
  if(findItmes?.length > 0 ) await midController.delectCouresItem(findItmes);
  
  new BaseResult(ctx, {
    code: 200,
    ...query,
    findItmes,
    msg: '查询成功',
  }).response();  

})


// 课程数据新建
router.post('/addCourse', async (ctx: Koa.BaseContext & any, next: Koa.Next) => {
  //   ctx.body = 'Hello World!';
  // 校验参数数据的合法性
  const checkResult = checkingNullAndUndefiend({...ctx.request.body}, [])
  const { wordToEnglish, picToEnglish } = ctx?.request?.body ?? {}
  // console.log('checkResult', ctx.request.body, '文件2：',ctx.request.picToEnglish, 'ctx.request:', ctx.request.wordToEnglish )
  try {
  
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
      let addWordToEngResult = {};
      let addPICToEngResult = {};
      // 检查是否已有判断是否要创建
      if (true) {
  
      }
      if (wordToEnglish || picToEnglish) {
        const courseController = new CourseDbOperation(wordToEnglish ?? [], picToEnglish ?? [])
        if (Array.isArray(wordToEnglish) && wordToEnglish?.length) { // 汉语拼写单词新建
          addWordToEngResult = await courseController.addWordToEnglishCourseItem()
          
          // const addRes = await new CourseDbOperation().addData({access_token: verifyRes.token, data: {...wordToEnglish}, collectionName: dbObj.wordToEnglish})
        }
        if (Array.isArray(picToEnglish) && picToEnglish?.length) { // 图片对应单词
          addPICToEngResult = await courseController.addPicToEnglishCourseItem()
          // const addRes = await new CourseDbOperation().addData({access_token: verifyRes.token, data: {...picToEnglish}, collectionName: dbObj.picToEnglish})
          
        }
      }
      new BaseResult(ctx, {
        code: 200,
        msg: '新建成功',
        ...addWordToEngResult,
        ...addPICToEngResult,
      }).response();
    
    }
    
  } catch (error) {
    console.log('error:', error)
    new BaseResult(ctx, {
      code: 500,
      msg: '服务器错误'
    }).response()
  }
})

router.post('/pic', async (ctx: Koa.BaseContext & any, next: Koa.Next) => {
  const checkResult = checkingNullAndUndefiend({...ctx.request.body}, [])
  const { id } = ctx?.request?.body ?? {}
  console.log('checkResult', ctx.request.body )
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
    const imageRes = await new CourseDbOperation().queryBy({access_token: verifyRes.token, queryKey: 'id', queryVal: id, collectionName: dbObj.imageList})
    console.log('imageres:', JSON.parse(imageRes?.data?.[0]))
    new BaseResult(ctx, {
      code: 200,
      ...JSON.parse(imageRes?.data?.[0]),
      msg: '查询成功'
    }).response();
  }
})

module.exports = router.routes()