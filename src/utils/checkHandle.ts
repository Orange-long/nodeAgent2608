
import { TRACEID_LISTS } from '../config/constant'

export const checkingNullAndUndefiend = (checkArgs: {[key: string]: any}, checkOption: string[]) => {
    const undefiendOptins: string[] = [], nullOptions: string[] = [];
    try {
        if (checkOption?.length > 0) {
            const checkKeys = Object.keys(checkArgs)
            if (checkKeys.length < 1) {
                return {
                    isAbnormal: true,
                    result: '所需参数为空，请检查',
                    traceId: TRACEID_LISTS.checkNull,
                }   
            }

            checkOption.forEach((checkItem: string) => {
                const checkPaths = checkItem.split('.');
                const pathsLength = checkPaths.length;
                let midArg;
                for (let i = 0; i < pathsLength; i++) {
                    midArg = checkArgs[checkPaths[i]];
                    if (i < pathsLength) {
                        if (midArg === undefined) {
                            undefiendOptins.push(`必须参数${checkPaths.slice(0, i+1).join('.')}为undefined`)
                        } else if (midArg === null) {
                            nullOptions.push(`必须参数${checkPaths.slice(0, i+1).join('.')}为null`)
                        }
                    }
                }
            })

        }
        
    } catch (error) {
        return {
            isAbnormal: true,
            result: '服务端异常，请排查',
            traceId: TRACEID_LISTS.checkUndefiendNull,
        }   
    }

    return {
        traceId: TRACEID_LISTS.checkUndefinedNullResult,
        isAbnormal: undefiendOptins.length > 0 || nullOptions.length > 0,
        result: undefiendOptins.concat(nullOptions).join(',')
    }
}

export const checkPhoneNum = (phone: string) => {
    let isAbnormal = false;
    try {
        // 中国手机号码正则表达式
        const phoneRegex = /-9]\d{9}$/;
        
        // 更严格的校验规则
        const strictPhoneRegex = /(3[0-9]|4[01456879]|5[0-13-9]|6[2567]|7[0-8]|8[0-9]|9[0-8])\d{8}$/;
        
        // 去除空格和特殊字符
        const cleanPhone = phone.replace(/\s+/g, '').replace(/-/g, '');
        
        // 基本格式校验
        if (!phoneRegex.test(cleanPhone)) {
            isAbnormal = true;
        }
        
        // 严格格式校验
        isAbnormal = strictPhoneRegex.test(cleanPhone);
    } catch (error) {
        
    }

    return {
        traceId: TRACEID_LISTS.checkPhoneNum,
        isAbnormal,
        result: '手机号码格式不对'
    }
}
