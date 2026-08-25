
import { callbackify } from 'node:util'
import request from '../services/index'
import { joinStr } from '../utils/handle'
import { WXHttpOrigin, DB_ENV } from './constant'

class verifyToken {
    constructor(){}

    async getToken () {
        try {
            const params = {
                grant_type: 'client_credential',
                appid: 'wx364d166a9bbb7929',
                secret: 'd38f6b4ee28025bd379bbb3276b6cd06',
            }
            const url = joinStr(`${WXHttpOrigin}/cgi-bin/token?`,params , '&')
           const res = await request.get(url) 
           
           if (res.data.access_token) {
            return {
                scuess: true,
                token: res.data.access_token,
                msg: 'token获取成功'
            }
           }
           throw '获取token错误'
        } catch (error) {
            console.log('tokenErr:', error)
            return {
                scuess: false,
                token: '获取token失败',
                msg: String(error)
            }
        }
    }
}

class dbOperation {
    constructor(){}

    async addData ({
        access_token,
        name,
    }: {
        access_token: string
        [key: string]: any
    }) {
        try {
            const params = {
                access_token,
            }
            const url = joinStr(`${WXHttpOrigin}/tcb/databaseadd?`, params, '&')
            const query = `db.collection("dianchanDemon1").add({
                data: [
                    {
                        name: "${name}"
                    }
                ]
            })`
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
        name,
    }: {
        access_token: string
        [key: string]: string
    }) {
        try {
           const params = {
                access_token,
            }
            const url = joinStr(`${WXHttpOrigin}/tcb/databasequery?`, params, '&')
            const query = `db.collection("dianchanDemon1").where({name: "${name}"}).limit(10).get()`
            // const query = `db.collection("dianchanDemon1").where({name: "${name}"}).limit(10).skip(1).get()`
            const res = await request.post(url, {
                env: DB_ENV,
                query,
            }) 
            console.log('queryRes:',res)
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
    verifyToken,
    dbOperation,
} 
