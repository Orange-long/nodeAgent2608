import OpenAI from "openai";

class StartAgent<T> {
    agentAi: OpenAI | undefined;
    constructor(props: T){
        console.log('propsAgent', props)
        this.agentAi = new OpenAI(
        {
            // 若没有配置环境变量，请用阿里云百炼API Key将下行替换为: apiKey: "sk-xxx",
            // 新加坡和北京地域的API Key不同。获取API Key: https://help.aliyun.com/model-studio/get-api-key
            apiKey: 'sk-c39fbf919d6948fb88214916b2932ba5',
            // 以下是北京地域base_url，如果使用新加坡地域的模型，需要将base_url替换为: https://dashscope-intl.aliyuncs.com/compatible-mode/v1
            baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1"
        }
    );
        // this.initAgent();
    }

    async initAgent(){

    }

}

export {
    StartAgent,
}
