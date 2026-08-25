
class SseModel {
    private text: string;
    private url : string = '';
    private type: 'text' | 'img' = 'text';

    constructor(text: string) {
        this.text = text
    }

    getSseModel(){
        return {
            text: this.text,
            url: this.url,
            type: this.type || 'text'
        }
    }
}

export const SseDataModel = (text: string) => {

    return (new SseModel(text)).getSseModel();
}