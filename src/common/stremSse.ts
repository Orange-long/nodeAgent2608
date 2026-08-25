import  Koa from 'koa'
import { StartAgent } from '../utils/agent/start';
import { SseDataModel } from './handleSsedata';

const Router = require('@koa/router')
const router = new Router()

const MODEL = 'qwen3.7-plus-2026-05-26'

// 路由：SSE (Server-Sent Events) 流式接口
router.post('/sse', async (ctx: Koa.BaseContext & any, next: Koa.Next) => {
  console.log('ctx:+++++++++++',ctx.request.body)
  const streamRes = ctx.res;
  // 设置 SSE 必要的响应头
  // ctx.response.type = 'text/event-stream';
  streamRes.setHeader('Content-Type', 'text/event-stream');
  streamRes.setHeader('Cache-Control', 'no-cache');
  streamRes.setHeader('Connection', 'keep-alive');
  // streamRes.setHeader('Transfer-Encoding', 'chunked');
  // streamRes.setHeader('Access-Control-Allow-Origin', '*');
  streamRes.setHeader('X-Accel-Buffering', 'no');

  ctx.status = 200;

  try {
    const agentS = new StartAgent({ques: '询问'});
    if (!agentS.agentAi) return;
    const stream = await agentS.agentAi.chat.completions.create({
      model: MODEL,  //模型列表: https://help.aliyun.com/model-studio/getting-started/models
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        { role: "user", content: ctx.request.body?.message || "你是谁？" }
      ],
      stream: true,
      stream_options: { include_usage: true }
    });
    // 3. 处理流式响应
    // const contentParts = [];
    // process.stdout.write("AI: ");
    
    for await (const chunk of stream) {
      // 最后一个chunk不包含choices，但包含usage信息。
      if (chunk.choices && chunk.choices.length > 0) {
        const content = chunk.choices[0]?.delta?.content || "";
        // process.stdout.write(content);
        // contentParts.push(content);
        const payload = `data: ${JSON.stringify(SseDataModel(content))} \n\n`;
        streamRes.write(payload);
        if (streamRes.flush) streamRes.flush();
      } else if (chunk.usage) {
        // 请求结束，打印Token用量。
        console.log("\n--- 请求用量 ---");
        console.log(`输入 Tokens: ${chunk.usage.prompt_tokens}`);
        console.log(`输出 Tokens: ${chunk.usage.completion_tokens}`);
        console.log(`总计 Tokens: ${chunk.usage.total_tokens}`);
      }
    }
    streamRes.write(`data: ${JSON.stringify({status: 'finish'})} \n\n`);
    streamRes.end();
    // const fullResponse = contentParts.join("");
  } catch (error) {
    streamRes.write(`data: ${{errmsg: '出错'}} \n\n`);
    streamRes.end();
    console.log(`错误信息：${error}`);
    console.log("请参考文档：https://help.aliyun.com/model-studio/developer-reference/error-code");
  } 

  // 封装写入函数，处理背压
  // const writeData = (data: any) => {
  //   return new Promise((resolve) => {
  //     // const payload = `data: ${new Date().toISOString()}\n\n`;
  //     const payload = `data: ${JSON.stringify(data)}\n\n`;
  //     const canContinue = streamRes.write(payload);
      
  //     if (canContinue) {
  //       resolve(true);
  //     } else {
  //       // 如果缓冲区满了，等待 drain 事件
  //       streamRes.once('drain', () => resolve(true));
  //     }
  //     if (streamRes.flush) streamRes.flush();
  //   });
  // };
  // stream.intervalId = setInterval(async () => {  
  //   console.log('ss39e:',ctx.request.query);
  //   const eventData = {
  //     data: `${new Date().toISOString()}`,
  //     msg: new Date().toISOString(),
  //   };
  //   writeData(eventData)

  // }, 1000);

  // setTimeout(() => {
    
  //   clearInterval(streamRes.intervalId);
  //   streamRes.end();
  // }, 5000)


  // 监听客户端断开连接
  const onClose = (arg: number) => {
    console.log('Client disconnected',arg);
    clearInterval(streamRes.intervalId); // 清除定时器
    streamRes.end();
  };
  
  ctx.req.on('close', () => onClose(1));
  ctx.req.on('error', () => onClose(2));
  ctx.respond = false;
  
});

// 路由：普通 HTTP Chunked Transfer Encoding 流式接口
router.get('/chunked', async (ctx: Koa.BaseContext & any, next: Koa.Next) => {
  ctx.set({
    'Content-Type': 'application/json',
    'Transfer-Encoding': 'chunked',
    'Access-Control-Allow-Origin': '*'
  });

  let count = 0;
  const maxCount = 5;

  const sendJsonChunk = () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        count++;
        const chunk = JSON.stringify({
          type: 'chunk',
          index: count,
          content: `Chunked Data ${count}`
        }) + '\n'; // 添加换行符以便前端解析
        
        ctx.res.write(chunk);

        if (count >= maxCount) {
          ctx.res.end();
          resolve(false);
        } else {
          resolve(true);
        }
      }, 800);
    });
  };

  const chunkLoop = async () => {
    const shouldContinue = await sendJsonChunk();
    if (shouldContinue) {
      await chunkLoop();
    }
  };

  chunkLoop().catch(err => {
    console.error('Chunked stream error:', err);
    ctx.res.end();
  });

  ctx.req.on('close', () => {
    console.log('Client disconnected from Chunked Stream');
  });
});


module.exports = router.routes()