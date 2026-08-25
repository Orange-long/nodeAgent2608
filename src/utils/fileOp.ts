import  Koa from 'koa'
const fsPromise = require('fs').promises
const path = require('path');
const fs = require('fs');
import { addRowsToPicExcl } from './excelOp';
import { dbObj } from '../api/constant'

// 判断文件夹是否存在， 不存在则新建
export const createDir = async (needDir: string) => {
  // console.log('needDir:', needDir)
  if (!fs.existsSync(needDir)) {
    fs.mkdirSync(needDir, { recursive: true })
  }
}

// 使用 fs.existsSync() 同步判断文件是否存在
export function checkFileExistsSync(filePath: string) {
  createDir(filePath.slice(0, filePath.lastIndexOf('/')))
  const exists = fs.existsSync(filePath);
  if (exists) {
    console.log(`文件 ${filePath} 存在`);
    return true;
  } else {
    console.log(`文件 ${filePath} 不存在`);
    // try {
    //   fs.writeFileSync(filePath);
    //   console.log('同步方式创建文件成功！');
    // } catch (err) {
    //   console.error('同步方式创建文件时出错:', err);
    // }
  }
  return false;
}

// 删除文件根据 filePath;
export const deleteFileFun = async (ctx: Koa.BaseContext & any, next: Koa.Next) => {
  const query = ctx.query;
  if (!query.filePath && !query.path) {
    Object.assign(ctx.request.query, {
      oprateResult: '未找到相应文件'
    })
    next()
    return ;
  }
  const filePath = query?.filePath ?? query.path;
  try {
    await fsPromise.access(filePath)
    await fsPromise.unlink(filePath)
    Object.assign(ctx.request.query, {
      oprateResult: '删除成功'
    })
    next()
  } catch (error) {
    Object.assign(ctx.request.query, {
      oprateResult: '操作出错'
    })
    next()
  } 
 
}

// 查询全部文件
export const getAllFile = async (ctx: Koa.BaseContext & any, next: Koa.Next) => {
  const query = ctx.query;
  let basePath = path.join(__dirname, '../static');
  if (query?.allFile) {
    basePath = path.join(basePath, `file`)
  } else if (query?.allImg) {
    basePath = path.join(basePath, `uploadImg`)
  }
  try {
    const files = fs.readdirSync(basePath);
    const allFiles: any[] = [];
    if (Array.isArray(files)) {
      files.forEach((fItem) => {
        const fullPath = path.join(basePath, fItem);
        allFiles.push({
          id: `${fItem}_${fullPath}`,
          name: fItem,
          filePath: fullPath,
          imgUrl: query?.allImg ? `http://localhost:8000/static/uploadImg/${fItem}` : null,
        })

      })

    }
    Object.assign(ctx.request.query, {
      oprateResult: '操作成功',
      allFiles,
    })
    next()
    
  } catch (error) {
    Object.assign(ctx.request.query, {
      oprateResult: '操作出错'
    })
    next()
  }
}

// 处理保存上传的图片
export const saveUploadImg = async (ctx: Koa.BaseContext & any, next: Koa.Next) => {

  if (ctx.request?.files?.imageFile) {
    try {
      const imageFile = ctx.request.files?.imageFile;
      const oldPath = imageFile?.filepath;
      // console.log('oldPath:', oldPath, 'imageFile:', imageFile)
      const imgName = imageFile?.originalFilename;
      const uploadDir = path.join(__dirname, '../static/uploadImg');
      createDir(uploadDir);
      const newPath = path.join(uploadDir, imgName);
      await fsPromise.rename(oldPath, newPath);
      const imgUrl = `http://localhost:8000/static/uploadImg/${imgName}`;
      const values = [
        [
         (new Date().getTime()).toString(),
         imgName.split('.')[0],
         imgName.split('.')[1],
         imageFile?.lastModifiedDate,
         imgUrl,
         newPath,
        ],
      ]
      await addRowsToPicExcl(dbObj.imageList, values);
      Object.assign(ctx.request.body, {
        oprateResult: '上传成功',
        imgUrl,
        imgName,
      })
      next()
      return ;
    } catch (error) {
      Object.assign(ctx.request.body, {
        oprateResult: '上传的图片入处理，服务器异常'
      })
      next()
      return ;
    }
  } else {
    Object.assign(ctx.request.body, {
      oprateResult: '上传的图片入参不对，请检查imageFile入参'
    })
    next()
    return ;
  }
 
}
