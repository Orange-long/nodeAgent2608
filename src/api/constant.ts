
export const WXHttpOrigin = 'https://api.weixin.qq.com';

export const DB_ENV = 'cloud1-7gt6wyxe9527a55d';

export const dbObj = {
    courseDb: 'english-course',
    picToEnglish: 'picToEnglish',
    wordToEnglish: 'wordToEnglish',
    imageDb: 'pic',
    imageList: 'image-list',
}

export const WordToEngHeaders = [
    {header: 'ID', key: 'id', width: 20},
    {header: '中文', key: 'chinese', width: 30},
    {header: '回答', key: 'answer', width: 30},
    {header: '答案', key: 'answerKey', width: 30},
    {header: '英文', key: 'english', width: 30},
    {header: '创建时间', key: 'crtTime', width: 30},
]

export const PICToEngHeaders = [
    {header: 'ID', key: 'id', width: 20},
    {header: '图片url', key: 'picUrl', width: 45},
    {header: '回答', key: 'answer', width: 30},
    {header: '答案', key: 'answerKey', width: 30},
    {header: '英文', key: 'english', width: 30},
    {header: '创建时间', key: 'crtTime', width: 30},
]

export const picInfoHeaders = [
    {header: 'ID', key: 'id', width: 20},
    {header: '名称', key: 'name', width: 30},
    {header: '类型', key: 'type', width: 10},
    {header: '创建时间', key: 'crtTime', width: 30},
    {header: 'url', key: 'url', width: 60},
    {header: '图片路径', key: 'path', width: 100},
]
