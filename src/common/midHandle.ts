import  Koa from 'koa'
const fsPromise = require('fs').promises
const path = require('path');
const fs = require('fs');
import { queryAllData } from '../utils/excelOp'
import { dbObj } from '../api/constant'

/**
	* 读取处理englishCourse.xlsx文件数据
  * params courseType: 课的类型对应表的sheetName名称
	* return []
 	* */
export const handleEnglishCourse = async (ctx: Koa.BaseContext & any, next: Koa.Next) => {
  const query = ctx.query;
  const filePath = path.join(__dirname, `../static/file/${dbObj.courseDb}.xlsx`);
  // console.log('query:', query)
  try {
    const courseData = await queryAllData(filePath, query?.courseType);
    const results: any[] = [];
    courseData.eachRow((row: any, rowNumber: number) => {
      if (rowNumber < 2) return ;
      const data = {};
      row.eachCell((cell: any, colNumber: number) => {
        if (rowNumber > 1) {
          if (query?.courseType === dbObj.picToEnglish) {
            switch (colNumber) {
              case 1:
                return Object.assign(data, {id: cell.value});
              case 2:
                return Object.assign(data, {url: cell.value});
              case 3:
                return Object.assign(data, {answer: cell.value});
              case 4:
                return Object.assign(data, {answerKey: cell.value});
              case 5:
                return Object.assign(data, {english: cell.value});
              case 6:
                return Object.assign(data, {crtTime: cell.value});
            }

          } else if (query?.courseType === dbObj.wordToEnglish) {
            switch (colNumber) {
              case 1:
                return Object.assign(data, {id: cell.value});
              case 2:
                return Object.assign(data, {chinese: cell.value});
              case 3:
                return Object.assign(data, {answer: cell.value});
              case 4:
                return Object.assign(data, {answerKey: cell.value});
              case 5:
                return Object.assign(data, {english: cell.value});
              case 6:
                return Object.assign(data, {crtTime: cell.value});
            }
          }
        }
      });
      results.push(data);
    });
    // console.log('results:', results);
    Object.assign(ctx.request.query, {
      oprateResult: '操作成功',
      data: results,
    })
    next()
    
  } catch (error) {
    Object.assign(ctx.request.query, {
      oprateResult: '操作出错'
    })
    next()
  }
}
