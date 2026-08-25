import  Koa from 'koa'

interface BaseResultArgs {
    msg: string // 提示信息
    success: boolean // 成功失败
    code: number // code码
    [key: string]: number | string | Object 
}

class BasResult {
    ctx: Koa.Context
    another: BaseResultArgs
    code = 200

    constructor(ctx: Koa.Context, another: BaseResultArgs){
        this.ctx = ctx;
        this.another = another;
    }
    
    response(){
        // console.log('resoponse:', this.another)
        this.ctx.body = {
            ...this.another,
        }
        this.ctx.status = this.another.code ?? this.code
        
    }
}

module.exports = BasResult;