

export const joinStr = (joinStr: string, objKeyValue: {[key: string]: string}, joinPiece: string='') => {
    const keys = Object.keys(objKeyValue);
    if (keys.length > 0) {
        keys.forEach((keyItem: string, indexNum: number) => {
            joinStr += `${keyItem}=${objKeyValue[keyItem]}${indexNum === (keys.length - 1) ? '' : joinPiece }`
        })
    } 
    return joinStr;
}