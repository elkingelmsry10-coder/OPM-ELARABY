"use strict";
importScripts("./sheetjs-reader.js?v=c9506197caf8");
self.onmessage = ({data: {id, buffer}}) => {
  try {
    const book = XLSX.read(buffer, {type:"array", cellDates:true, raw:true});
    const sheets = [];
    for (const name of book.SheetNames) {
      const matrix = XLSX.utils.sheet_to_json(book.Sheets[name], {header:1, defval:"", blankrows:false, raw:true});
      if (matrix.length) sheets.push({name, matrix});
    }
    self.postMessage({id, sheets});
  } catch {
    self.postMessage({id, error:true});
  }
};
