import { findData, deleteContentInArea, deleteRow } from '../utils/excelOp';
import { deleteFileFun } from '../utils/fileOp'

class HandleCourseController {
    filePath: string;
    sheetName: string;
    constructor(filePath: string, sheetName: string){
        this.filePath = filePath;
        this.sheetName = sheetName;
    }

    async findCourseItem(value: string[]){
        const result: any[] = [];
        const findItems = await findData(this.filePath, this.sheetName, value);
        // console.log('findItems:', findItems)
        result.push(...findItems);
        return result;
    }

    async delectCouresItem(deletItems: any[]){
        if (Array.isArray(deletItems) && deletItems?.length > 0) {
            for(let i = 0; i < deletItems.length; i++ ){
                const deletItem = deletItems[i];
                const {position} = deletItem;
                const query = {
                    ...deletItem,
                    filePath: deletItem?.path,
                };
                await deleteFileFun({
                    request: {query},
                    query,
                }, async () => { })
                const deleteResult = await deleteRow(this.filePath, this.sheetName, position?.row)
                console.log('deleteResult:', deleteResult)
            }
        }
        const findCheck = await this.findCourseItem(deletItems?.map(item => item?.id));
        console.log('findCheck:', findCheck);
    }
}

export default HandleCourseController;