const ExcelJS = require('exceljs');
const path = require('path')
import { checkFileExistsSync, createDir } from './fileOp';
import { picInfoHeaders, dbObj } from '../api/constant'

class ExcelOpControler {
  excelName: string; // excel文件名称
  sheetName: string[]; // 要操作的工作表名称
  baseFilePath: string; // 存放文件的地址
  workBook; // 工作薄
  constructor(fileName: string, sheetName: string[]){
    this.excelName = fileName;
    this.sheetName = sheetName;
    this.baseFilePath = path.join(__dirname, `../static/file`);
    this.workBook = new ExcelJS.Workbook();
  }
  // 创建文件
  async createExcel(){
    await this.workBook.xlsx.writeFile(`${this.baseFilePath}/${this.excelName}.xlsx`);
  }

}

export default ExcelOpControler;

// 判断excel文件是否存在某表单
export async function existSheet(filePath: string, sheetName: string, needAddSheet = false, sheetHeaders: any[] = []){
  const workbook = new ExcelJS.Workbook();
  
  // 读取现有文件
  await workbook.xlsx.readFile(filePath);
  
  // 读取指定工作表
  const worksheetToDelete = workbook.getWorksheet(sheetName);
  if (worksheetToDelete) {
    return true;
  }
  if (needAddSheet) {
    // 添加工作表
    const worksheet = workbook.addWorksheet(sheetName);
    worksheet.columns = sheetHeaders;
    // 保存文件
    await workbook.xlsx.writeFile(filePath);
  }
  return false;
}

// 创建Excel文件并写入内容
export async function createExcelWithContent(fileName: string,sheetName: string, headers: any[]) {
  // 创建工作簿
  const workbook = new ExcelJS.Workbook();
  
  // 添加工作表
  const worksheet = workbook.addWorksheet(sheetName);
  
  // 设置列宽
  worksheet.columns = headers || [
    { header: 'ID', key: 'id', width: 10 },
    { header: '姓名', key: 'name', width: 20 },
    { header: '年龄', key: 'age', width: 10 },
    { header: '邮箱', key: 'email', width: 30 }
  ];
  
  
  // 保存文件
  const filePath = path.join(__dirname, `../static/file`)
  await workbook.xlsx.writeFile(`${filePath}/${fileName}.xlsx`);
  console.log('Excel文件创建成功！');
}

// 删除工作表
export async function deleteWorksheet() {
  const workbook = new ExcelJS.Workbook();
  
  // 读取现有文件
  await workbook.xlsx.readFile('example.xlsx');
  
  // 删除指定工作表
  const worksheetToDelete = workbook.getWorksheet('Sheet1');
  if (worksheetToDelete) {
    workbook.removeWorksheet(worksheetToDelete);
    console.log('工作表已删除');
  }
  
  // 保存修改后的文件
  await workbook.xlsx.writeFile('example.xlsx');
}

// 更改工作表名称
export async function renameWorksheet() {
  const workbook = new ExcelJS.Workbook();
  
  // 读取现有文件
  await workbook.xlsx.readFile('example.xlsx');
  
  // 获取工作表并重命名
  const worksheet = workbook.getWorksheet('Sheet1');
  if (worksheet) {
    worksheet.name = '新工作表名称';
    console.log('工作表名称已更改');
  }
  
  // 保存修改后的文件
  await workbook.xlsx.writeFile('example.xlsx');
}

// 删除指定工作表中的指定内容
export async function deleteSpecificContent(filePath: string, sheetName: string, searchValue: any) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  
  const worksheet = workbook.getWorksheet(sheetName);
  
  // 查找并删除指定内容
  worksheet.eachRow((row: any, rowNumber: number) => {
    row.eachCell((cell: any, colNumber: number) => {
      if (cell.value === searchValue) {
        cell.value = null; // 清空单元格内容
      }
    });
  });
  
  // 保存文件
  await workbook.xlsx.writeFile(filePath);
  console.log(`已删除工作表 ${sheetName} 中所有 "${searchValue}" 内容`);
}

// 清空多个指定内容
export async function clearMultipleContent(filePath: string, sheetName: string, searchValues: any) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  
  const worksheet = workbook.getWorksheet(sheetName);
  
  // 遍历所有单元格，清空指定内容
  worksheet.eachRow((row: any, rowNumber: number) => {
    row.eachCell((cell: any, colNumber: number) => {
      if (searchValues.includes(cell.value)) {
        cell.value = null; // 清空单元格内容
      }
    });
  });
  
  // 保存文件
  await workbook.xlsx.writeFile(filePath);
  console.log(`已清空工作表 ${sheetName} 中指定的多个内容`);
}

// 清除整个工作表的所有内容
export async function clearAllContent(filePath: string, sheetName: string) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  
  const worksheet = workbook.getWorksheet(sheetName);
  
  // 清空所有单元格内容
  worksheet.eachRow((row: any, rowNumber: number) => {
    row.eachCell((cell: any, colNumber: number) => {
      cell.value = null; // 清空单元格内容
    });
  });
  
  // 保存文件
  await workbook.xlsx.writeFile(filePath);
  console.log(`已清空工作表 ${sheetName} 的所有内容`);
}

// 删除指定行
export async function deleteRow(filePath: string, sheetName: string, rowIndex: number) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  
  const worksheet = workbook.getWorksheet(sheetName);
  if (!worksheet) {
    return {
      success: false,
      msg: `未找到指定的_${sheetName}`,
    }
  }

  
  try {
    const outputFilePath = path.join(__dirname, `../static/archive/`)
    await createDir(outputFilePath);
    const fullOutputFilePath = path.join(outputFilePath, `${filePath.slice(filePath.lastIndexOf('/') + 1)}`);
    await workbook.xlsx.writeFile(fullOutputFilePath);
    // 删除指定行，后续行自动上移
    worksheet.spliceRows(rowIndex, 1);
    await workbook.xlsx.writeFile(filePath);

    return {
      success: true,
      msg: `操作成功`,
    }
  } catch (error) {
   return {
    success: false,
    msg: `删除错误，请排查`,
   } 
  }
}

// 删除指定区域的内容
export async function deleteContentInArea(filePath: string, sheetName: string, startRow: number, endRow: number, startCol: number, endCol: number) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  
  const worksheet = workbook.getWorksheet(sheetName);
  
  // 清空指定区域的内容
  for (let row = startRow; row <= endRow; row++) {
    for (let col = startCol; col <= endCol; col++) {
      console.log('deleteExcel:', filePath, sheetName, 'row:', row, col,' endCol:',endCol);
      worksheet.getCell(row, col).value = null;
    }
  }
  
  // 保存文件
  await workbook.xlsx.writeFile(filePath);
  console.log(`已删除工作表 ${sheetName} 中指定区域的内容`);
}

// 追加内容到指定工作表
export async function appendDataToSheet(filePath: string, sheetName: string, newData: any) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  await existSheet(filePath, sheetName, true);
  const worksheet = workbook.getWorksheet(sheetName);
  
  // 添加新行数据
  worksheet.addRows(newData);
  
  // 保存文件
  await workbook.xlsx.writeFile(filePath);
  console.log('数据已追加到工作表');
}

// 修改指定单元格内容
export async function updateCell(filePath: string, sheetName: string, row: number, col: number, newValue: any) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  
  const worksheet = workbook.getWorksheet(sheetName);
  
  // 修改指定单元格的值
  worksheet.getCell(row, col).value = newValue;
  
  // 保存文件
  await workbook.xlsx.writeFile(filePath);
  console.log('单元格内容已更新');
}

// 根据所给参数查找是否存在数据
export async function queryDataByKeyWords(filePath: string, sheetName: string, params: {[keys: string]: string}) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  
  const worksheet = workbook.getWorksheet(sheetName);
  const results: any = [];
  const parmKeys = Object.keys(params);
  const getCellValue = (rowNumber: number, colNum: number) => worksheet.getCell(rowNumber, colNum).value;
  for (const element of parmKeys) {
    let matchColNum = 0;
    switch(element){
      case 'id':
        matchColNum = 1;
        break;
      case 'chinese':
      case 'picUrl':
        matchColNum = 2;
        break;
      case 'answer':
        matchColNum = 3;
        break;
      case 'answerKey':
        matchColNum = 4;
        break;
      case 'english':
        matchColNum = 5;
        break;
      case 'crtTime':
        matchColNum = 6;
        break;
    }

    worksheet.eachRow((row: any, rowNumber: number) => {
      if (rowNumber < 2) return ;
      const data: any = {};
      const cellValue = getCellValue(rowNumber, matchColNum);
      if (params[element].includes(cellValue)) {
        Object.assign(data, {
          id: getCellValue(rowNumber, 1),
          chinese: getCellValue(rowNumber, 2),
          answer: getCellValue(rowNumber, 3),
          answerKey: getCellValue(rowNumber, 4),
          english: getCellValue(rowNumber, 5),
          crtTime: getCellValue(rowNumber, 6),
          position: {
            row: rowNumber,
            colEnd: 6,
          }
        })
      }
      
      
      if (Object.keys(data)?.length) {
        results.push(data);
      }
    });
  
  }
  
  return results?.length > 0 ? results : false;
}

/**
 * 查找指定内容
 * searchValue为查找的ids
 * id为表格数据的第一列
 * */ 
export async function findData(filePath: string, sheetName: string, searchValue: string[]) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  
  const worksheet = workbook.getWorksheet(sheetName);
  // console.log('searchValue:', searchValue)
  // 遍历所有行和列查找内容
  const results: any = [];
  worksheet.eachRow((row: any, rowNumber: number) => {
    if (rowNumber < 2) return ;
    const data: any = {};
    let isFind = false;
    row.eachCell((cell: any, colNumber: number) => {
      if (colNumber === 1) {
        // console.log(cell.value)
        if (searchValue.includes(cell.value)) {
          isFind = true;
          Object.assign(data, {
            position: {
              row: rowNumber,
            }
          })
        } else {
          isFind = false;
        }
      }
      if (isFind) {
        switch (colNumber) {
          case 1:
            return Object.assign(data, {id: cell.value});
          case 2:
            return Object.assign(data, {name: cell.value});
          case 3:
            return Object.assign(data, {type: cell.value});
          case 4:
            return Object.assign(data, {crtTime: cell.value});
          case 5:
            return Object.assign(data, {url: cell.value});
          case 6:
            return Object.assign(data, {
              path: cell.value,
              position: {
                ...(data?.position ?? {}),
                colEnd: colNumber,
              }
            });
        }
      }
    });
    if (Object.keys(data)?.length) {
      results.push(data);
    }
  });
  
  return results;
}

// 获取指定单元表的全部数据
export async function queryAllData(filePath: string, sheetName: string) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  
  const worksheet = workbook.getWorksheet(sheetName);
  return worksheet ?? []
}

// 添加数据
export async function addRowsToPicExcl(sheetName: string, addValues: any[]){
   
    const picExclPath = path.join(__dirname, `../static/file/${dbObj.imageDb}.xlsx`);
    const existFile = checkFileExistsSync(picExclPath);
    console.log('existFile:',existFile)
    if (!existFile) {
      await createExcelWithContent(dbObj.imageDb, sheetName, picInfoHeaders)
    };

    await appendDataToSheet(picExclPath, sheetName, addValues);
    
}