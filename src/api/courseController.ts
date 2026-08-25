import { createDir, checkFileExistsSync } from '../utils/fileOp';
import { appendDataToSheet, queryDataByKeyWords, createExcelWithContent, existSheet } from '../utils/excelOp'
import request from '../services/index'
import { joinStr } from '../utils/handle'
import { WXHttpOrigin, DB_ENV, dbObj, WordToEngHeaders, PICToEngHeaders } from './constant'
const path = require('path');


export interface WordToEng {
    chinese: string;
    english?: string;
    id?: string;
    answer?: string;
    answerKey?: string;
}

export interface PICToEng {
    picUrl: string;
    english?: string;
    id?: string;
    answer?: string;
    answerKey?: string;
}

class CourseDbOperation {
    wordToEngItems: WordToEng[];
    picToEngItems: PICToEng[];
    filePath = path.join(__dirname, `../static/file/${dbObj.courseDb}.xlsx`);
    sheetName1 = dbObj.wordToEnglish;
    sheetName2 = dbObj.picToEnglish;
    fileHeaders1 = WordToEngHeaders;
    fileHeaders2 = PICToEngHeaders;

    constructor(wordToEnglishItems?: WordToEng[], picToEngItems?: PICToEng[]) {
        this.wordToEngItems = wordToEnglishItems ?? [];
        this.picToEngItems = picToEngItems ?? [];
        createDir(this.filePath.slice(0, this.filePath.lastIndexOf('/')));
    }

    // 新增 汉字译英
    async addWordToEnglishCourseItem () {
        const result = {};
        try {
            const checkfileExists = await checkFileExistsSync(this.filePath);
            // console.log('checkfileExists:', checkfileExists)
            if (!checkfileExists) {
                await createExcelWithContent(this.filePath.slice(this.filePath.lastIndexOf('/') + 1, this.filePath.lastIndexOf('.')), this.sheetName1, this.fileHeaders1)
            }
            const findRes = await this.queryWordToEnglishCourse();
            if (findRes?.data) {
                Object.assign(result, {
                    success: true,
                    code: 200,
                    data: findRes?.data,
                    msg: '已存在该条数据，无法新增'
                })
                return result;
            }
            const time = new Date();
            const appendData: string[][] = [];
            this.wordToEngItems.forEach((wordToEngItem, indexNum) => {
                appendData.push([
                (time.getTime()).toString() + indexNum.toString(),
                wordToEngItem.chinese,
                wordToEngItem.answer ?? '',
                wordToEngItem.answerKey ?? '',
                wordToEngItem.english ?? '',
                `${time.getFullYear()}-${time.getMonth() + 1}-${time.getDate()}  ${time.getHours()}:${time.getMinutes()}:${time.getSeconds()}`
            ])
            })
            const addResult = await appendDataToSheet(this.filePath, this.sheetName1, appendData);
            console.log('addResult:', addResult);
            Object.assign(result, {
                success: true,
                code: 200,
                msg: '新增成功'
            })
        } catch (error) {
            Object.assign(result, {
                success: false,
                code: 500,
                msg: '新增出错，请排查'
            })
        }
        return result;
    }
    // 删除 汉字译英
    async deleteWordToEnglishCourseItem () {

    }
    // 查询 汉字译英
    async queryWordToEnglishCourse () {
        const result: any = {};
        try {
            let finallyResult = false;
            const findData: any[] = [];
            for(let i = 0; i < this.wordToEngItems?.length; i++) {
                const findResult = await queryDataByKeyWords(this.filePath, this.sheetName1, {chinese: this.wordToEngItems[i]?.chinese});
                if (Boolean(findResult)) {
                    finallyResult = true;
                    findData.push(...findResult);
                }
                console.log(`findResult_${i}:`, findResult, Boolean(findResult));
            }
            Object.assign(result, {
                success: true,
                code: 200,
                data: finallyResult ? findData : null,
                msg: '查询成功'
            })
        } catch (error) {
            Object.assign(result, {
                success: false,
                code: 500,
                msg: '查询异常，请排查'
            })
        }
        return result
    }
    // 修改 汉字译英
    async updateWordToEnglishCourse () {

    }
    // 新增 图片译英
    async addPicToEnglishCourseItem () {
        const result = {};
        try {
            const checkfileExists = await checkFileExistsSync(this.filePath);
            // console.log('checkfileExists:', checkfileExists)
            if (!checkfileExists) {
                await createExcelWithContent(this.filePath.slice(this.filePath.lastIndexOf('/') + 1, this.filePath.lastIndexOf('.')), this.sheetName2, this.fileHeaders2)
            }
            await existSheet(this.filePath, this.sheetName2, true, this.fileHeaders2);
            const findRes = await this.queryPicToEnglishCourse();
            console.log('picfindRes:', findRes)
            if (findRes?.data) {
                Object.assign(result, {
                    success: true,
                    code: 200,
                    data: findRes?.data,
                    msg: '已存在该条数据，无法新增'
                })
                return result;
            }
            const time = new Date();
            const appendData: string[][] = [];
            this.picToEngItems.forEach((wordToEngItem, indexNum) => {
                appendData.push([
                (time.getTime()).toString() + indexNum.toString(),
                wordToEngItem.picUrl,
                wordToEngItem.answer ?? '',
                wordToEngItem.answerKey ?? '',
                wordToEngItem.english ?? '',
                `${time.getFullYear()}-${time.getMonth() + 1}-${time.getDate()}  ${time.getHours()}:${time.getMinutes()}:${time.getSeconds()}`
            ])
            })
            const addResult = await appendDataToSheet(this.filePath, this.sheetName2, appendData);
            console.log('addResult:', addResult);
            Object.assign(result, {
                success: true,
                code: 200,
                msg: '新增成功'
            })
        } catch (error) {
            Object.assign(result, {
                success: false,
                code: 500,
                msg: '新增出错，请排查'
            })
        }
        return result;
    }
    // 删除 图片译英
    async deletePicToEnglishCourseItem () {

    }
    // 查询 图片译英
    async queryPicToEnglishCourse () {
        const result: any = {};
        try {
            let finallyResult = false;
            const findData: any[] = [];
            for(let i = 0; i < this.picToEngItems?.length; i++) {
                const findResult = await queryDataByKeyWords(this.filePath, this.sheetName2, {picUrl: this.picToEngItems[i]?.picUrl});
                if (Boolean(findResult)) {
                    finallyResult = true;
                    findData.push(...findResult);
                }
                console.log(`findPICResult_${i}:`, findResult, Boolean(findResult));
            }
            Object.assign(result, {
                success: true,
                code: 200,
                data: finallyResult ? findData : null,
                msg: '查询成功'
            })
        } catch (error) {
            Object.assign(result, {
                success: false,
                code: 500,
                msg: '查询异常，请排查'
            })
        }
        return result
    }
    // 修改 图片译英
    async updatePicToEnglishCourse () {

    }

    async addData ({
        access_token,
        collectionName,
        data,
    }: {
        access_token: string
        [key: string]: any
    }) {
        try {
            const params = {
                access_token,
            }
            const url = joinStr(`${WXHttpOrigin}/tcb/databaseadd?`, params, '&')
            const query = `db.collection("${collectionName}").add({data: ${JSON.stringify(data)}})`
            const res = await request.post(url, {
                env: DB_ENV,
                query,
            }) 
            console.log('addRes:',res)
            if (res.data.errcode === 0) {
                return {
                    scuess: true,
                    msg: '创建成功'
                }
            } else {
                throw '创建失败'
            }
        } catch (error) {
            return {
                scuess: true,
                msg: error
            } 
        }
    }

    async queryBy ({
        access_token,
        collectionName,
        queryKey,
        queryVal,
    }: {
        access_token: string
        [key: string]: string
    }) {
        try {
           const params = {
                access_token,
            }
            const url = joinStr(`${WXHttpOrigin}/tcb/databasequery?`, params, '&')
            const query = `db.collection("${collectionName}").limit(10).get()`
            const res = await request.post(url, {
                env: DB_ENV,
                query,
            }) 
            // console.log('queryRes:',res)
            if (res.data.errcode === 0) {
                return {
                    scuess: true,
                    data: res.data.data,
                    pager: res?.data?.pager
                }
            }

        } catch (error) {
            console.log('queryErr:', error) 
            return {
                scuess: true,
                msg: error
            }  
        }
    }

}

export {
    CourseDbOperation,
} 
