"use strict";

(() => {
  const inWorker = typeof document === "undefined";
  const scriptURL = inWorker ? self.location?.href : document.currentScript.src;
  const libs = {
    reader: ["./sheetjs-reader.js?v=3d028df93ea5", () => self.XLSX?.read],
    writer: ["./exceljs-browser.js?v=7e49da68588e", () => self.ExcelJS?.Workbook],
  };
  const loading = new Map();
  const yieldToPage = () => new Promise((resolve) => setTimeout(resolve, 0));

  async function requireLibrary(kind) {
    const [file, ready] = libs[kind];
    if (ready()) return;
    if (inWorker) {
      try {
        importScripts(file);
      } catch {
        throw Error(kind);
      }
    } else {
      if (!loading.has(kind)) {
        const job = new Promise((resolve, reject) => {
          const node = document.createElement("script");
          const timer = setTimeout(() => finish(false), 120000);
          function finish(ok) {
            clearTimeout(timer);
            node.onload = node.onerror = null;
            if (ok) resolve();
            else {
              node.remove();
              reject(Error(kind));
            }
          }
          node.src = new URL(file, scriptURL).href;
          node.onload = () => finish(Boolean(ready()));
          node.onerror = () => finish(false);
          document.head.append(node);
        });
        loading.set(
          kind,
          job.finally(() => loading.delete(kind)),
        );
      }
      await loading.get(kind);
    }
    if (!ready()) throw Error(kind);
  }

  function decodeLabCsv(buffer) {
    const bytes = new Uint8Array(buffer);
    if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
    if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(bytes);
    try {
      return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      return new TextDecoder("windows-1256").decode(bytes);
    }
  }

  function readLabWorkbook(buffer, name) {
    try {
      const bytes = new Uint8Array(buffer);
      const binaryExcel = (bytes[0] === 0x50 && bytes[1] === 0x4b) || (bytes[0] === 0xd0 && bytes[1] === 0xcf);
      const isCsv = /\.csv$/i.test(name || "") && !binaryExcel;
      const book = self.XLSX.read(isCsv ? decodeLabCsv(buffer) : buffer, {
        type: isCsv ? "string" : "array",
        dense: true,
        raw: true,
        cellHTML: false,
        cellText: false,
      });
      const sheets = [];
      for (const name of book.SheetNames) {
        const sheet = book.Sheets[name];
        if (!sheet) continue;
        const matrix = [];
        if (Array.isArray(sheet)) {
          // Walk populated cells instead of expanding the workbook's formatted range.
          for (const index of Object.keys(sheet)) {
            const cells = sheet[index];
            if (!Array.isArray(cells)) continue;
            const row = [];
            for (const column of Object.keys(cells)) {
              const cell = cells[column];
              if (cell?.t !== "e" && cell?.v != null && cell.v !== "") row[column] = cell.v;
            }
            if (row.length) matrix.push(row);
          }
        } else {
          // Preserve formats for which SheetJS does not provide a dense sheet.
          for (const row of self.XLSX.utils.sheet_to_json(sheet, { header: 1, blankrows: false, raw: true })) {
            matrix.push(row);
          }
        }
        if (matrix.length) sheets.push({ name, matrix });
      }
      return { sheets, epoch1904:!!book.Workbook?.WBProps?.date1904 };
    } catch {
      return { error: "format" };
    }
  }

  const workbookLogo =
      "iVBORw0KGgoAAAANSUhEUgAAALMAAABOCAMAAABcxtcGAAAAP1BMVEUAAAD///////////////////////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwlEnmAAAAEHRSTlMA/AbNto1OLHEAAAAAAAAAEuRwagAABmlJREFUeNrtm4mO3CAMQIk5//+Ly+mDI4HMdqtKY1WjKZPAi2NsMF6lzgXg1YWwP8DtxfEna3qxsdnit9k9PnR3xbbQ9xI8Hzryg7OrgbiEeKXyukgjAABTWtJY+upFx+s0fht158Zb0rMPjZcFvD89lF4PJCXEUUz97koXoKjhlDkiT+AWzDhi/ESIbiAzu83GO9o1ANlUfP2/Uad6hsUgK+bL5x7iuDN9LpmjplUgpSv2PvIjnDEv0JbMZQyAKdqaOd7GKaM98ic4YqZXtM2cJhGg0raZo1F56gFfU7GUxqxJzA0zDlGvHZi1/CH9xC1D/MqYdXefZa/U0zMXU6t0pmObMgPODOPrD7Zn9u1abo+OHEkR3TFrHMONyjU4bPN8lRmYrJndhU9YLh2ZsZMwaMy2u2BgpqGJGR/VW2EZM+YbPQcEk1OS6xmDADknw+Zj9xq5noFcosvTwMw955ltIOIZsybXesMMaBnl8bAL7poZM00Cky7+mBnQxVhihlvm2Km9hEvr/A1Ax3yJif7EjLJgTvalafjB/ibMaY3BnCDwh2PP8Z4Zm6bMwNzGBcw2UMzADBA6r97FA81WiW+YHYqZMKcVnGajY29026jnLsLi0sjKVcB75ps4mLrmC7/siPT1EAe16rxEdWvkpMWy+OeZTbdG2mSWXgIV3bnXqd/QP8ns5aLsjrlGrOCkRTcz96Oez/zzLTNG2rbm32RO/9G+zU/T63nCzMOg+tCeQ/9+N5lLILEvmPl6A7rmLWZaxkkN3DHTquFAzwvbmK/4w4Ovc8LNbvk6HMN2HnrNzNfPFG15qzawH1PMxWb7Rky52qZbd+74lnljO0xgD7EbQOw4J5amn/YpGpeAP8b8sEYiw3dqshof10iLve+vMgPf6r9gDnTpbzErsVE+Z7Ysl/Mxs9lePyPMuZ61Iz7o9xJlCute8m5Ij5LAMLw3LeBPQfxEGbeAvbF9CjXYfnDrgKf5Wr/+IEf5scCv3PLPWDGAf+UrX/nKV77yla/85/Ifrmngn64dXyKDDW2Zj1moUfdAbXD3Zj59aQjQt9GgZa+qH0baB4EPX1q5f+wFxGegvBymr0CqEoSe4UbPUI6uPkD2IbG4gDvKlNQKKbeVPzkzYO7ItbQo0OYPAqbg6n484IN0Q2qxgT1GzsngzBTELttnOF+zhykjlPetK2bAw6BysuNYrcBgQvGabod9xpxHyuO1c4JCYwEzEPkIL4SSgp0zi7NuwRy1aoO0IXcZsPx86hPmatY5C2c9lQs4nSstdB5nzswSGIK59GbUjzK7TCZtw3DbqM/gfE3vz5hF8YSRzKZLtbRX8t7fxd6tw8/WabBpDubPlt8KlWLBnNNAgVLiHbPMv/jrA3MmFzX6OowbXM9uxaxZ4hk4c873WlEZltyGvw86DxHlsTF7Ols+l35Do5rJ5NocTG4UxCmCQXcDr4jBNyH/DJ7OF4rfqP8WzE3P+YoAg6/j4Tw58twW+/bn8TBVJRhxyqnGEjmuDFgym2rt6UQgKBFT5pGsxp/T0AJdnRbUPLiRGd+sH+e987BmLuljE1o1F/N1Lt2p2gutgXZWRrDHbK4Js7kG5jKGXetZHghbNfMb0E5eOPIh9FBaBrN6sy3mDiM6shvm7lp5xP1oGZNTezohqQVle8ziyMA4uNVzQ56VEuyEwBSk25kZUKlOcVsnerbsyEHdMCOy9tUM9f66tFpBDgRAzNSo9pmZ7lwJRytm3aK8xqbrhNlKjTLmGoQP5mA7Nm5efKlnhtxOjfwpcy7KGfXMFPPMTBalVBcHBz2LIhU4Zg6X6I5Xxnp8kp4ZpswBfQKfKzkiSmZZpHKuZ4/lcNAOgLFnP9dze51T5sDqKWiNNGPGSrdDZlyn22aOpdyHFTvQiXthxkUelclIPXf60GhLANy1lgN+PMQ/YW5lAaHVFpkcWTVOEiq5qJsWVQv6NIBkdpdUdP3VeNQzqwXyxHDKTDHPkasyGmsr6hdjdGvDuuWgOmboywWo4JkKRLriaGzyZ9G7Ff/BoiznWlfCT/Yps/LxDTnbslRriyHJnyB71TN3f3zgbmqaPmbO5panygG0U0MM6+53qz8W+QHmPHTNtcDmGMZzE4bpX6a4Er/1X2FOCsLtCbjwKA53S2CTsNxX+lOnKu2xHLbcyXHuDtThdnKZOYRp0vq9/AE+LTXDERogQAAAAABJRU5ErkJggg==",
    originalColumns = [
      "م",
      "رقم الساب",
      "الاسم",
      "الرقم القومي",
      "رقم التليفون",
      "age",
      "gender",
      "موقف تحليل ال fit",
      "موقف استلام انبوبة الfit",
      "موقف تحليل ال PSA",
      "اسم المعمل",
      "تاريخ حضور المعمل",
      "مسؤول العيادة",
      "موقف التشغيل",
    ],
    printColumns = [
      "م",
      "رقم الساب",
      "الاسم",
      "الرقم القومي",
      "رقم التليفون",
      "age",
      "gender",
      "موقف استلام انبوبة الfit",
      "موقف تحليل ال PSA",
      "اسم المعمل",
      "تاريخ حضور المعمل",
    ],
    aliasesByColumn = {
      م: ["م", "الترتيب", "مسلسل", "ترتيب", "no", "sn", "sr", "serial", "#"],
      "رقم الساب": [
        "رقم الساب",
        "الساب",
        "ساب",
        "كود الساب",
        "كود الموظف",
        "رقم الموظف",
        "الكود",
        "كود",
        "الرقم الوظيفي",
        "الرقم الوظيفى",
        "رقم العامل",
        "كود العامل",
        "الرقم التعريفي",
        "sap",
        "sap id",
        "sap no",
        "sap code",
        "sap number",
        "emp id",
        "emp no",
        "emp code",
        "employee id",
        "employee no",
        "employee number",
        "hr code",
        "staff id",
        "personnel no",
        "code",
      ],
      الاسم: ["الاسم", "اسم الموظف", "اسم المريض", "الموظف", "المريض", "name", "full name", "employee name", "patient name"],
      "الرقم القومي": [
        "الرقم القومي",
        "الرقم القومى",
        "رقم القومي",
        "رقم القومى",
        "رقم قومي",
        "القومي",
        "قومي",
        "رقم البطاقة",
        "رقم البطاقه",
        "البطاقة",
        "البطاقه",
        "رقم الهوية",
        "national id",
        "national_id",
        "nat id",
        "nid",
        "id no",
        "id number",
        "ssn",
        "identity",
      ],
      "رقم التليفون": [
        "رقم التليفون",
        "التليفون",
        "تليفون",
        "رقم التلفون",
        "التلفون",
        "تلفون",
        "رقم الموبايل",
        "الموبايل",
        "موبايل",
        "رقم الموبيل",
        "الموبيل",
        "موبيل",
        "رقم الهاتف",
        "الهاتف",
        "هاتف",
        "المحمول",
        "محمول",
        "التواصل",
        "تواصل",
        "جوال",
        "phone",
        "phone no",
        "phone number",
        "mobile",
        "mobile no",
        "mob",
        "tel",
        "telephone",
        "cell",
        "contact",
        "whatsapp",
      ],
      age: ["age", "السن", "العمر", "سن", "عمر"],
      gender: ["gender", "النوع", "الجنس", "نوع", "جنس", "sex"],
      "موقف تحليل ال fit": [
        "موقف تحليل ال fit",
        "موقف تحليل الfit",
        "موقف تحليل fit",
        "موقف ال fit",
        "موقف الfit",
        "تحليل ال fit",
        "تحليل fit",
        "fit status",
      ],
      "موقف استلام انبوبة الfit": [
        "موقف استلام انبوبة الfit",
        "موقف استلام انبوبة ال fit",
        "موقف استلام انبوبه الfit",
        "استلام انبوبة الfit",
        "استلام انبوبة",
        "انبوبة الfit",
        "انبوبة fit",
        "fit tube",
      ],
      "موقف تحليل ال PSA": [
        "موقف تحليل ال psa",
        "موقف تحليل الpsa",
        "موقف تحليل psa",
        "تحليل ال psa",
        "تحليل psa",
        "موقف ال psa",
        "psa",
        "psa status",
      ],
      "مسؤول العيادة": [
        "مسؤول العيادة",
        "مسئول العيادة",
        "مسؤول العياده",
        "مسئول العياده",
        "العيادة",
        "العياده",
        "الطبيب",
        "دكتور العيادة",
        "clinic",
        "doctor",
        "responsible",
      ],
      "اسم المعمل": ["اسم المعمل", "المعمل", "lab", "lab name"],
      "تاريخ حضور المعمل": ["تاريخ حضور المعمل", "تاريخ الحضور", "التاريخ", "date", "visit date"],
    };
  const normalizeDigits = (e) =>
      String(e ?? "").replace(
        /[٠-٩۰-۹]/g,
        (e) => "0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(e) > -1 ? "٠١٢٣٤٥٦٧٨٩".indexOf(e) : "۰۱۲۳۴۵۶۷۸۹".indexOf(e)],
      ),
    normalizeText = (e, t = !0) => {
      let n = normalizeDigits(e)
        .replace(/[\u061C\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, "")
        .replace(/[\r\n\t]+/g, " ")
        .replace(/[:؛،_]+/g, " ")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");
      return t
        ? n
            .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
            .replace(/[أإآٱ]/g, "ا")
            .replace(/ة/g, "ه")
            .replace(/[ىئ]/g, "ي")
            .replace(/ؤ/g, "و")
        : n;
    },
    localDate = () => {
      const e = new Date();
      return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
    },
    formatVisitDate = (e) => {
      const t = (e || localDate()).split("-");
      return 3 === t.length ? `${t[1]}/${t[2]}/${t[0]}` : e;
    },
    excelColumn = (e) => {
      let t = "";
      for (; e > 0; ) {
        const n = (e - 1) % 26;
        ((t = String.fromCharCode(65 + n) + t), (e = Math.floor((e - 1) / 26)));
      }
      return t;
    };
  function identifierText(e) {
    if (null == e || "" === e) return "";
    if ("number" == typeof e && !isNaN(e)) return Number.isSafeInteger(Math.round(e)) ? String(Math.round(e)) : String(e);
    const t = normalizeDigits(e)
      .replace(/[\u00A0\u200B-\u200F\u202A-\u202E\uFEFF]/g, "")
      .trim();
    if (/^[0-9]+(\.[0-9]+)?e\+[0-9]+$/i.test(t)) {
      const e = Number(t);
      if (Number.isSafeInteger(Math.round(e))) return String(Math.round(e));
    }
    return t.replace(/\.0$/, "");
  }
  const looksLikeNationalId = (e) => {
      const t = identifierText(e).replace(/\D/g, "");
      return 14 === t.length && ("2" === t[0] || "3" === t[0]);
    },
    looksLikePhone = (e) =>
      /^(01[0125]\d{8}|1[0125]\d{8}|201[0125]\d{8}|00201[0125]\d{8})$/.test(identifierText(e).replace(/\D/g, "")),
    looksLikeSap = (e) => {
      const t = identifierText(e).replace(/\D/g, "");
      return t.length >= 5 && t.length <= 9 && !looksLikePhone(e);
    };
  function cleanCellValue(e, t) {
    if (null == e || "" === e) return "";
    if ("age" === t) {
      if ("number" == typeof e && !isNaN(e)) {
        const t = Math.floor(e);
        return t >= 14 && t <= 100 ? String(t) : "";
      }
      const t = normalizeDigits(e)
        .replace(/,/g, ".")
        .match(/\d+(\.\d+)?/);
      if (!t) return "";
      const n = Math.floor(parseFloat(t[0]));
      return n >= 14 && n <= 100 ? String(n) : "";
    }
    if ("الرقم القومي" === t) {
      const t = identifierText(e).replace(/\D/g, "");
      return 14 !== t.length || ("2" !== t[0] && "3" !== t[0]) ? identifierText(e).replace(/\s+/g, "") : t;
    }
    if ("رقم التليفون" === t) {
      let t = identifierText(e).replace(/\D/g, "");
      return (
        t.startsWith("00201") && 14 === t.length ? (t = t.slice(3)) : t.startsWith("201") && 12 === t.length && (t = t.slice(1)),
        /^1[0125]\d{8}$/.test(t) && (t = "0" + t),
        t
      );
    }
    if ("رقم الساب" === t) return identifierText(e).replace(/[\s\u00A0\u200B-\u200F\u202A-\u202E\uFEFF]+/g, "");
    let n = String(e)
      .replace(/\u00A0/g, " ")
      .replace(/[\r\n]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if ("gender" === t) {
      const e = normalizeText(n);
      if (["male", "m", "ذكر", "رجل"].includes(e)) return "Male";
      if (["female", "f", "انثي", "سيده"].includes(e)) return "Female";
    }
    return n;
  }
  function ageAndGender(e, dateIso) {
    const t = normalizeDigits(e).replace(/\D/g, "");
    if (14 !== t.length) return null;
    const n = +t[0],
      s = +t.slice(1, 3),
      o = +t.slice(3, 5),
      a = +t.slice(5, 7);
    if ((2 !== n && 3 !== n) || o < 1 || o > 12 || a < 1 || a > 31) return null;
    const [year, month, day] = (dateIso || localDate()).split("-").map(Number);
    const birthYear = (n === 2 ? 1900 : 2000) + s;
    const birthday = new Date(Date.UTC(birthYear, o - 1, a));
    if (birthday.getUTCMonth() !== o - 1 || birthday.getUTCDate() !== a) return null;
    const age = year - birthYear - Number(month < o || (month === o && day < a));
    return age < 14 || age > 100
      ? null
      : {
          age: String(age),
          gender: +t[12] % 2 == 1 ? "Male" : "Female",
        };
  }
  const columnAliases = new Map();
  for (const [column, aliases] of Object.entries(aliasesByColumn)) {
    for (const alias of [column, ...aliases]) {
      const key = normalizeText(alias);
      if (!columnAliases.has(key)) columnAliases.set(key, column);
    }
  }
  const columnLabel = (value) =>
    String(value ?? "")
      .replace(/\s+/g, " ")
      .trim();
  function matchColumn(e, colMap, lab) {
    const t = columnLabel(e);
    if (!t) return "__IGN__";
    const override = colMap[lab + "|" + t];
    if (override) return override === "__IGN__" ? "__SKIP__" : override;
    const n = normalizeText(t);
    if (columnAliases.has(n)) return columnAliases.get(n);
    return n.includes("انبوب") || (n.includes("استلام") && n.includes("fit"))
      ? "موقف استلام انبوبة الfit"
      : n.includes("fit")
        ? "موقف تحليل ال fit"
        : n.includes("psa")
          ? "موقف تحليل ال PSA"
          : n.includes("عياد") || n.includes("مسئول") || n.includes("مسؤول") || n.includes("clinic")
            ? "مسؤول العيادة"
            : n.includes("ساب") ||
                n.includes("sap") ||
                n.includes("كود") ||
                n.includes("وظيفي") ||
                n.includes("رقم الموظف") ||
                n.includes("emp")
              ? "رقم الساب"
              : n.includes("قومي") || n.includes("بطاق") || n.includes("هوي") || n.includes("national") || n.includes("nid")
                ? "الرقم القومي"
                : n.includes("تليفون") ||
                    n.includes("تلفون") ||
                    n.includes("موبايل") ||
                    n.includes("موبيل") ||
                    n.includes("هاتف") ||
                    n.includes("محمول") ||
                    n.includes("phone") ||
                    n.includes("mob") ||
                    n.includes("tel")
                  ? "رقم التليفون"
                  : n.includes("اسم") || n.includes("name")
                    ? "الاسم"
                    : n.includes("سن") || n.includes("عمر") || "age" === n
                      ? "age"
                      : n.includes("نوع") || n.includes("جنس") || "gender" === n
                        ? "gender"
                        : "__IGN__";
  }
  function inferIdentityColumns(e, t, n) {
    const s = n.includes("الرقم القومي"),
      o = n.includes("رقم التليفون"),
      l = n.includes("رقم الساب");
    if (s && o && l) return n;
    const a = e.slice(t + 1, t + 40),
      i = Math.max(n.length, ...a.map((e) => (Array.isArray(e) ? e.length : 0))),
      r = [...n];
    let d = -1,
      p = 0,
      c = -1,
      m = 0,
      g = -1,
      u = 0;
    for (let e = 0; e < i; e++) {
      if (r[e] && "__IGN__" !== r[e] && "م" !== r[e]) continue;
      let t = 0,
        n = 0,
        i = 0,
        h = 0;
      for (const s of a) {
        const o = s?.[e];
        null != o &&
          "" !== String(o).trim() &&
          (t++, looksLikeNationalId(o) && n++, looksLikePhone(o) && i++, looksLikeSap(o) && h++);
      }
      t &&
        (!s && n >= 1 && n / t >= 0.35 && n > p && ((p = n), (d = e)),
        !o && i >= 1 && i / t >= 0.35 && i > m && ((m = i), (c = e)),
        !l && h >= 1 && h / t >= 0.35 && h > u && ((u = h), (g = e)));
    }
    return (
      !s && d > -1 && (r[d] = "الرقم القومي"),
      !o && c > -1 && c !== d && (r[c] = "رقم التليفون"),
      !l && g > -1 && g !== d && g !== c && (r[g] = "رقم الساب"),
      r
    );
  }
  function findLabHeader(matrix, colMap, lab) {
    let index = 0;
    let bestScore = 0;
    let bestWidth = 0;
    for (let row = 0; row < Math.min(matrix.length - 1, 150); row++) {
      const labels = matrix[row];
      if (!Array.isArray(labels)) continue;
      const mapped = new Set();
      let exact = 0;
      let width = 0;
      for (const label of labels) {
        if (typeof label !== "string" || !label.trim()) continue;
        width++;
        const column = matchColumn(label, colMap, lab);
        if (column === "__IGN__" || column === "__SKIP__") continue;
        if (mapped.has(column)) continue;
        mapped.add(column);
        if (columnAliases.has(normalizeText(label))) exact++;
      }
      if (!row) bestWidth = width;
      if (!bestScore && width > bestWidth) {
        index = row;
        bestWidth = width;
      }
      const identity = mapped.has("رقم الساب") || mapped.has("الرقم القومي") || mapped.has("الاسم");
      if (!exact && (!identity || mapped.size < 2)) continue;
      const score = exact * 10 + mapped.size * 3 + (identity ? 5 : 0);
      if (score > bestScore) {
        index = row;
        bestScore = score;
      }
      // Strong headers in the normal template need no scan through data rows.
      if (identity && exact >= 5) break;
    }
    const header = matrix[index] || [];
    const labels = Array.from(header, (value, column) => columnLabel(value) || `عمود_${column + 1}`);
    const columns = inferIdentityColumns(
      matrix,
      index,
      labels.map((label) => matchColumn(label, colMap, lab)),
    );
    const matched = columns.some((column) => ["رقم الساب", "الرقم القومي", "الاسم"].includes(column));
    const headerKeys = [];
    header.forEach((value, column) => {
      if (columnLabel(value)) headerKeys.push([column, normalizeText(value)]);
    });
    return { index, labels, columns, matched, headerKeys };
  }
  const arabicOrder = new Intl.Collator("ar");
  const exportSummaryTitle = "ملخص إحصائية التحاليل";
  const normalizedExportSummaryTitle = normalizeText(exportSummaryTitle);
  async function processSheets({ files, dateIso, site, colMap }, checkOpen) {
    const e = formatVisitDate(dateIso),
      n = site,
      s = new Map(),
      o = [],
      diagnostics = [];
    for (const t of files) {
      const l = "borg" === t.lab ? "معمل البرج" : "معمل المختبر";
      const report = { name: t.name, sheets: t.sheets.length, usedSheets: 0, rows: 0 };
      for (const a of t.sheets) {
        const i = a.matrix;
        if (!i || i.length < 2) continue;
        const { index: r, labels: p, columns: c, matched, headerKeys } = findLabHeader(i, colMap, l);
        const orderColumns = Object.fromEntries(
          ["FIT", "PSA"].map((kind) => {
            for (const title of [
              "رقم طلب " + kind,
              "رقم إحالة " + kind,
              kind + " Request ID",
              kind + " Referral ID",
              "رقم الطلب",
              "Request ID",
              "Referral ID",
            ]) {
              const pos = p.findIndex((label) => normalizeText(label) === normalizeText(title));
              if (pos >= 0) return [kind, pos];
            }
            return [kind, -1];
          }),
        );
        const firstRowCount = report.rows;
        const nameColumn = c.indexOf("الاسم");
        p.forEach((e, n) => {
          s.has(e + t.lab) ||
            s.set(e + t.lab, {
              orig: e,
              lab: l,
              to: c[n] === "__SKIP__" ? "__IGN__" : c[n] || "__IGN__",
            });
        });
        if (!matched) continue;
        for (let s = r + 1; s < i.length; s++) {
          if (!inWorker && s % 512 === 0) {
            await yieldToPage();
            checkOpen();
          }
          const a = i[s];
          if (!Array.isArray(a) || !a.some((value) => value != null && value !== "")) continue;
          if (headerKeys.every(([column, key]) => normalizeText(a[column]) === key)) continue;
          if (a[nameColumn] && normalizeText(a[nameColumn]) === normalizedExportSummaryTitle) break;
          const r = {
            م: "",
            "رقم الساب": "",
            الاسم: "",
            "الرقم القومي": "",
            "رقم التليفون": "",
            age: "",
            gender: "",
            "موقف تحليل ال fit": "",
            "موقف استلام انبوبة الfit": "",
            "موقف تحليل ال PSA": "",
            "مسؤول العيادة": "",
            "اسم المعمل": l,
            "تاريخ حضور المعمل": e,
            "موقف التشغيل": n,
          };
          if (/^2027-/.test(dateIso)) {
            // Keep the two order identifiers through original merge, outside print/branch columns.
            for (const kind of ["FIT", "PSA"]) {
              const j = orderColumns[kind];
              r["رقم طلب " + kind] = j >= 0 ? String(a[j] ?? "").trim() : "";
            }
          }
          let d = "",
            p = "",
            fit = false,
            psa = false;
          for (let e = 0; e < c.length; e++) {
            const t = c[e];
            if (
              !t ||
              "__IGN__" === t ||
              "__SKIP__" === t ||
              "م" === t ||
              "اسم المعمل" === t ||
              "تاريخ حضور المعمل" === t ||
              "موقف التشغيل" === t
            )
              continue;
            const n = cleanCellValue(a[e], t);
            if (!n) continue;
            if (t === "موقف استلام انبوبة الfit") {
              if (!d) d = n;
              if (/^(?:نعم|yes)(?=$|[\s./،,:؛-])/u.test(normalizeText(n))) fit = true;
            } else if (t === "موقف تحليل ال PSA") {
              if (!p) p = n;
              if (/^تم سحب (?:العينه|عينه)(?=$|[\s./،,:؛-])/u.test(normalizeText(n))) psa = true;
            } else if (!r[t]) {
              r[t] = n;
            }
          }
          if (!r["الرقم القومي"] || !r["رقم التليفون"] || !r["رقم الساب"])
            for (let e = 0; e < a.length; e++)
              (c[e] && "__IGN__" !== c[e]) ||
                (!r["الرقم القومي"] && looksLikeNationalId(a[e])
                  ? (r["الرقم القومي"] = cleanCellValue(a[e], "الرقم القومي"))
                  : !r["رقم التليفون"] && looksLikePhone(a[e])
                    ? (r["رقم التليفون"] = cleanCellValue(a[e], "رقم التليفون"))
                    : !r["رقم الساب"] && looksLikeSap(a[e]) && (r["رقم الساب"] = cleanCellValue(a[e], "رقم الساب")));
          if (
            !r["رقم الساب"] &&
            !r["الرقم القومي"] &&
            (!r["الاسم"] || ["اجمالي", "الاجمالي", "total"].includes(normalizeText(r["الاسم"])))
          )
            continue;
          if (r["الرقم القومي"] && (!r.age || !r.gender)) {
            const e = ageAndGender(r["الرقم القومي"], dateIso);
            e && (r.age || (r.age = e.age), r.gender || (r.gender = e.gender));
          }
          r["موقف استلام انبوبة الfit"] = fit ? "نعم" : d;
          r["موقف تحليل ال PSA"] = psa ? "تم سحب العينة" : p;
          r.__lab = t.lab;
          r.__fit = fit;
          r.__psa = psa;
          o.push(r);
          report.rows++;
        }
        if (report.rows > firstRowCount) report.usedSheets++;
      }
      diagnostics.push(report);
    }
    const a = new Map(),
      i = [],
      r = (e) => originalColumns.reduce((t, n) => t + (e[n] ? 1 : 0), 0);
    const nationalIdsBySap = new Map();
    for (const row of o) {
      if (!row["رقم الساب"] || !looksLikeNationalId(row["الرقم القومي"])) continue;
      const sapKey = row.__lab + "|" + normalizeText(row["رقم الساب"], false);
      const nid = row["الرقم القومي"];
      if (!nationalIdsBySap.has(sapKey)) nationalIdsBySap.set(sapKey, nid);
      else if (nationalIdsBySap.get(sapKey) !== nid) nationalIdsBySap.set(sapKey, "");
    }
    for (const e of o) {
      const sap = normalizeText(e["رقم الساب"], false);
      const validNid = looksLikeNationalId(e["الرقم القومي"]) ? e["الرقم القومي"] : "";
      const nationalId = validNid || (sap && nationalIdsBySap.get(e.__lab + "|" + sap));
      const sourceId = normalizeText(e["الرقم القومي"], false);
      const identity = nationalId
        ? "nid|" + nationalId
        : sap
          ? "sap|" + sap
          : sourceId
            ? "id|" + sourceId
            : "name|" + normalizeText(e["الاسم"]);
      const separate = identity === "name|" || (/^2027-/.test(dateIso) && identity.startsWith("name|"));
      const s =
        e.__lab +
        "|" +
        (separate ? "row|" + a.size : identity) +
        (/^2027-/.test(dateIso) ? JSON.stringify([e["رقم طلب FIT"], e["رقم طلب PSA"]]) : "");
      if (a.has(s)) {
        const n = a.get(s),
          o = n.__fit,
          l = n.__psa,
          d = e.__fit,
          p = e.__psa,
          c = r(e) > r(n) ? e : n,
          m = c === e ? n : e;
        ((c.__fitHits = (n.__fitHits || 0) + (d ? 1 : 0)), (c.__psaHits = (n.__psaHits || 0) + (p ? 1 : 0)));
        for (const e of originalColumns)
          ["م", "اسم المعمل", "تاريخ حضور المعمل", "موقف التشغيل"].includes(e) || (!c[e] && m[e] && (c[e] = m[e]));
        if (nationalId) c["الرقم القومي"] = nationalId;
        ((o || d) && ((c.__fit = !0), (c["موقف استلام انبوبة الfit"] = "نعم")),
          (l || p) && ((c.__psa = !0), (c["موقف تحليل ال PSA"] = "تم سحب العينة")),
          a.set(s, c));
        const g = c["الاسم"] || "بدون اسم",
          u = c["رقم الساب"] || c["الرقم القومي"] || "—",
          h = c["اسم المعمل"];
        (o && !l && !d && p) || (!o && l && d && !p)
          ? i.push({
              type: "merge",
              name: g,
              sap: u,
              lab: h,
              detail: "تم دمج «نعم» (FIT) و«تم سحب العينة» (PSA) في صف واحد بدون تكرار",
            })
          : (o &&
              d &&
              i.push({
                type: "dup_fit",
                name: g,
                sap: u,
                lab: h,
                detail: `تكرر «نعم» (FIT) ${c.__fitHits} مرات — تم حذف التكرار`,
              }),
            l &&
              p &&
              i.push({
                type: "dup_psa",
                name: g,
                sap: u,
                lab: h,
                detail: `تكرر «تم سحب العينة» (PSA) ${c.__psaHits} مرات — تم حذف التكرار`,
              }),
            (o && d) ||
              (l && p) ||
              i.push({
                type: "dup_other",
                name: g,
                sap: u,
                lab: h,
                detail: "موظف مكرر — تم دمج البيانات الناقصة وحذف المكرر",
              }));
      } else ((e.__fitHits = e.__fit ? 1 : 0), (e.__psaHits = e.__psa ? 1 : 0), a.set(s, e));
    }
    const d = new Map();
    for (const e of a.values()) {
      const t = normalizeText(e["رقم الساب"], !1) || normalizeText(e["الرقم القومي"], !1) || normalizeText(e["الاسم"]);
      t &&
        (d.has(t) && d.get(t).__lab !== e.__lab
          ? i.push({
              type: "cross_lab",
              name: e["الاسم"] || "بدون اسم",
              sap: e["رقم الساب"] || e["الرقم القومي"] || "—",
              lab: "البرج + المختبر",
              detail: "تنبيه: هذا الموظف موجود في شيت معمل البرج والمختبر معاً",
            })
          : d.set(t, e));
    }
    const g = Array.from(a.values()).sort(
      (e, t) => arabicOrder.compare(e["اسم المعمل"], t["اسم المعمل"]) || arabicOrder.compare(e["الاسم"] || "", t["الاسم"] || ""),
    );
    g.forEach((e, t) => {
      e["م"] = t + 1;
    });
    const h = (e) =>
      e
        .filter((e) => e.__fit || e.__psa)
        .map((e, t) => ({
          ...e,
          م: t + 1,
          "موقف استلام انبوبة الfit": e.__fit ? "نعم" : "",
          "موقف تحليل ال PSA": e.__psa ? "تم سحب العينة" : "",
        }));
    return {
      origAll: g,
      labBorg: h(g.filter((e) => e.__lab === "borg")),
      labMokh: h(g.filter((e) => e.__lab === "mokhtabar")),
      headers: [...s.values()],
      alerts: i,
      diagnostics,
    };
  }
  async function addWorksheet(e, t, n, s, o, a, i, dateIso, site, checkOpen) {
    const r = e.addWorksheet(n, {
        views: [
          {
            rightToLeft: !0,
            state: "frozen",
            ySplit: 3,
          },
        ],
        pageSetup: {
          paperSize: 9,
          orientation: "landscape",
          fitToPage: !0,
          fitToWidth: 1,
          fitToHeight: 1,
          horizontalCentered: !0,
          verticalCentered: !1,
          margins: {
            left: 0.15,
            right: 0.15,
            top: 0.2,
            bottom: 0.2,
            header: 0.1,
            footer: 0.1,
          },
        },
      }),
      d = {
        م: 8,
        "رقم الساب": 15,
        الاسم: 30,
        "الرقم القومي": 22,
        "رقم التليفون": 18,
        age: 12,
        gender: 13,
        "موقف تحليل ال fit": 24,
        "موقف استلام انبوبة الfit": 30,
        "موقف تحليل ال PSA": 25,
        "مسؤول العيادة": 21,
        "اسم المعمل": 18,
        "تاريخ حضور المعمل": 22,
        "موقف التشغيل": 17,
      },
      c = o.length,
      m = excelColumn(c),
      g = formatVisitDate(dateIso);
    r.columns = o.map((e) => ({
      width: d[e] || 15,
    }));
    const u = {
        name: "Sakkal Majalla",
        size: 13,
        bold: !0,
        color: {
          argb: "FF424242",
        },
      },
      h = {
        name: "Sakkal Majalla",
        size: 14,
        bold: !0,
        color: {
          argb: "FFFFFFFF",
        },
      },
      v = {
        horizontal: "center",
        vertical: "middle",
        wrapText: !0,
      },
      L = {
        horizontal: "center",
        vertical: "middle",
        wrapText: !1,
      },
      A = {
        top: {
          style: "thin",
          color: {
            argb: "FFD9E2F3",
          },
        },
        bottom: {
          style: "thin",
          color: {
            argb: "FFD9E2F3",
          },
        },
        left: {
          style: "thin",
          color: {
            argb: "FFD9E2F3",
          },
        },
        right: {
          style: "thin",
          color: {
            argb: "FFD9E2F3",
          },
        },
      },
      y = {
        top: {
          style: "medium",
          color: {
            argb: "FF0055B8",
          },
        },
        bottom: {
          style: "medium",
          color: {
            argb: "FF0055B8",
          },
        },
        left: {
          style: "medium",
          color: {
            argb: "FF0055B8",
          },
        },
        right: {
          style: "medium",
          color: {
            argb: "FF0055B8",
          },
        },
      };
    r.mergeCells(`A1:${m}1`);
    const E = r.getCell("A1");
    ((E.value = `مجموعة العربي — إدارة الطب المهني  |  ${a}`),
      (E.font = {
        name: "Sakkal Majalla",
        size: 18,
        bold: !0,
        color: {
          argb: "FFFFFFFF",
        },
      }),
      (E.alignment = v),
      (E.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: {
          argb: "FF0055B8",
        },
      }),
      (r.getRow(1).height = 42),
      null !== t &&
        r.addImage(t, {
          tl: {
            col: 0.15,
            row: 0.1,
          },
          ext: {
            width: 96,
            height: 42,
          },
        }),
      r.mergeCells(`A2:${m}2`));
    const F = r.getCell("A2");
    ((F.value = `تاريخ حضور المعمل: ${g}   |   الموقع: ${site}   |   العدد: ${s.length}   |   ELARABY صُناع الثقة`),
      (F.font = {
        name: "Sakkal Majalla",
        size: 13,
        bold: !0,
        color: {
          argb: "FF0055B8",
        },
      }),
      (F.alignment = v),
      (F.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: {
          argb: i ? "FFD6EEFA" : "FFD9E2F3",
        },
      }),
      (r.getRow(2).height = 23));
    const _ = r.getRow(3);
    ((_.values = o),
      (_.height = 30),
      _.eachCell((e) => {
        ((e.font = h),
          (e.alignment = L),
          (e.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: {
              argb: i ? "FF00A7E1" : "FF0055B8",
            },
          }),
          (e.border = y));
      }));
    const M = {
        type: "pattern",
        pattern: "solid",
        fgColor: {
          argb: i ? "FFEBF6FD" : "FFEDF1F8",
        },
      },
      k = {
        type: "pattern",
        pattern: "solid",
        fgColor: {
          argb: "FFFFFFFF",
        },
      };
    let x = 0,
      S = 0;
    for (let t = 0; t < s.length; t++) {
      if (!inWorker && t % 256 === 0) {
        await yieldToPage();
        checkOpen();
      }
      const e = s[t];
      ("نعم" === e["موقف استلام انبوبة الfit"] && x++, "تم سحب العينة" === e["موقف تحليل ال PSA"] && S++);
      const n = r.getRow(4 + t);
      ((n.values = o.map((n) => {
        if ("م" === n) return t + 1;
        const s = e[n];
        if (null == s || "" === String(s).trim()) return null;
        const o = String(s).trim();
        if ("age" === n) {
          const e = parseInt(o, 10);
          return isNaN(e) ? null : e;
        }
        const identifier = n === "رقم الساب" || n === "الرقم القومي" || n === "رقم التليفون";
        return identifier && /^(0|[1-9]\d{0,14})$/.test(o) ? Number(o) : o;
      })),
        (n.height = 22));
      const rowFill = t % 2 == 0 ? M : k;
      for (let e = 1; e <= c; e++) {
        const t = n.getCell(e);
        ((t.font = u), (t.alignment = v), (t.border = A), (t.fill = rowFill));
        const l = o[e - 1];
        "number" == typeof t.value &&
          ("رقم التليفون" === l ? (t.numFmt = "00000000000") : ("الرقم القومي" !== l && "رقم الساب" !== l) || (t.numFmt = "0"));
      }
    }
    const w = Math.max(4, 4 + s.length - 1);
    r.autoFilter = {
      from: {
        row: 3,
        column: 1,
      },
      to: {
        row: w,
        column: c,
      },
    };
    const B = excelColumn(o.indexOf("موقف استلام انبوبة الfit") + 1),
      C = excelColumn(o.indexOf("موقف تحليل ال PSA") + 1),
      $ = w + 2,
      T = c - 2,
      P = T - 1;
    (r.mergeCells(`${excelColumn(3)}${$}:${excelColumn(T)}${$}`),
      Object.assign(r.getCell(`${excelColumn(3)}${$}`), {
        value: exportSummaryTitle,
        font: h,
        alignment: v,
        fill: {
          type: "pattern",
          pattern: "solid",
          fgColor: {
            argb: "FF0055B8",
          },
        },
      }),
      (r.getRow($).height = 24));
    for (let e = 3; e <= T; e++) r.getRow($).getCell(e).border = y;
    [
      ["عدد تحاليل الـ FIT (نعم)", `COUNTIF(${B}4:${B}${w},"نعم")`, x, "FFEDF1F8"],
      ["عدد تحاليل الـ PSA (تم سحب العينة)", `COUNTIF(${C}4:${C}${w},"تم سحب العينة")`, S, "FFEBF6FD"],
      ["الإجمالي الكلي للتحاليل (FIT + PSA)", `SUM(${excelColumn(P)}${$ + 1}:${excelColumn(P)}${$ + 2})`, x + S, "FFD9E2F3"],
    ].forEach(([e, t, n, s], o) => {
      const l = $ + 1 + o;
      (r.mergeCells(`${excelColumn(3)}${l}:${excelColumn(P - 1)}${l}`),
        r.mergeCells(`${excelColumn(P)}${l}:${excelColumn(T)}${l}`),
        Object.assign(r.getCell(`${excelColumn(3)}${l}`), {
          value: e,
          font: {
            name: "Sakkal Majalla",
            size: 14,
            bold: !0,
            color: {
              argb: "FF003E8A",
            },
          },
          alignment: v,
          fill: {
            type: "pattern",
            pattern: "solid",
            fgColor: {
              argb: s,
            },
          },
        }),
        Object.assign(r.getCell(`${excelColumn(P)}${l}`), {
          value: {
            formula: t,
            result: n,
          },
          font: {
            name: "Sakkal Majalla",
            size: 15,
            bold: !0,
            color: {
              argb: "FF0055B8",
            },
          },
          alignment: v,
          fill: {
            type: "pattern",
            pattern: "solid",
            fgColor: {
              argb: s,
            },
          },
        }),
        (r.getRow(l).height = 23));
      for (let e = 3; e <= T; e++) r.getRow(l).getCell(e).border = 2 === o ? y : A;
    });
    const D = $ + 5,
      O = Math.floor(c / 2),
      I = O,
      R = O + 2,
      j = c - 1,
      N =
        a.includes("البرج") && !a.includes("المختبر")
          ? "توقيع المستلم من معمل البرج"
          : a.includes("المختبر") && !a.includes("البرج")
            ? "توقيع المستلم من معمل المختبر"
            : "توقيع المستلم من المعمل (البرج / المختبر)";
    (r.mergeCells(`${excelColumn(2)}${D}:${excelColumn(I)}${D}`),
      r.mergeCells(`${excelColumn(R)}${D}:${excelColumn(j)}${D}`),
      Object.assign(r.getCell(`${excelColumn(2)}${D}`), {
        value: "توقيع المستلم من العربي — الطب المهني",
        font: h,
        alignment: L,
        fill: {
          type: "pattern",
          pattern: "solid",
          fgColor: {
            argb: "FF0055B8",
          },
        },
      }),
      Object.assign(r.getCell(`${excelColumn(R)}${D}`), {
        value: N,
        font: h,
        alignment: L,
        fill: {
          type: "pattern",
          pattern: "solid",
          fgColor: {
            argb: "FF00A7E1",
          },
        },
      }),
      (r.getRow(D).height = 28));
    for (let e = 2; e <= I; e++) r.getRow(D).getCell(e).border = y;
    for (let e = R; e <= j; e++) r.getRow(D).getCell(e).border = y;
    const H = D + 1;
    (r.mergeCells(`${excelColumn(2)}${H}:${excelColumn(I)}${H}`),
      r.mergeCells(`${excelColumn(R)}${H}:${excelColumn(j)}${H}`),
      Object.assign(r.getCell(`${excelColumn(2)}${H}`), {
        value: "التوقيع: ................................................",
        font: {
          name: "Sakkal Majalla",
          size: 14,
          bold: !0,
          color: {
            argb: "FF424242",
          },
        },
        alignment: L,
        fill: {
          type: "pattern",
          pattern: "solid",
          fgColor: {
            argb: "FFFFFFFF",
          },
        },
      }),
      Object.assign(r.getCell(`${excelColumn(R)}${H}`), {
        value: "التوقيع: ................................................",
        font: {
          name: "Sakkal Majalla",
          size: 14,
          bold: !0,
          color: {
            argb: "FF424242",
          },
        },
        alignment: L,
        fill: {
          type: "pattern",
          pattern: "solid",
          fgColor: {
            argb: "FFFFFFFF",
          },
        },
      }),
      (r.getRow(H).height = 38));
    for (let e = 2; e <= I; e++) r.getRow(H).getCell(e).border = y;
    for (let e = R; e <= j; e++) r.getRow(H).getCell(e).border = y;
    ((r.pageSetup.printArea = `A1:${m}${H}`),
      (r.pageSetup.fitToPage = !0),
      (r.pageSetup.fitToWidth = 1),
      (r.pageSetup.fitToHeight = 1),
      delete r.pageSetup.scale);
  }
  async function exportSheets({ kind, dateIso, site, forceLab, origAll, labMerged, labBorg, labMokh }, checkOpen) {
    await requireLibrary("writer");
    const workbook = new self.ExcelJS.Workbook();
    workbook.views = [
      {
        rightToLeft: true,
      },
    ];
    const logo = workbook.addImage({
      base64: workbookLogo,
      extension: "png",
    });
    const add = (name, rows, columns, caption, mokhtabar = false) =>
      addWorksheet(workbook, logo, name, rows, columns, caption, mokhtabar, dateIso, site, checkOpen);
    if (kind === "orig" || kind === "orig27") {
      await add("النسخة الأصلية", origAll, kind === "orig27" ? uploadColumns : originalColumns, "النسخة الأصلية المجمعة — كل البيانات");
    } else {
      if (kind === "both" && labMerged.length) {
        const lab = forceLab === "borg" ? "معمل البرج" : forceLab === "mokhtabar" ? "معمل المختبر" : "معمل البرج والمختبر";
        await add("المجمع بالشروط", labMerged, printColumns, "المجمع بالشروط — " + lab, forceLab === "mokhtabar");
      }
      if ((kind === "both" || kind === "borg") && labBorg.length)
        await add("معمل البرج", labBorg, printColumns, "كشف معمل البرج");
      if ((kind === "both" || kind === "mokh") && labMokh.length)
        await add("معمل المختبر", labMokh, printColumns, "كشف معمل المختبر", true);
    }
    return workbook.xlsx.writeBuffer({
      useSharedStrings: true,
      useStyles: true,
      zip: {
        compression: "DEFLATE",
        compressionOptions: {
          level: 3,
        },
      },
    });
  }

  function readFileBytes(file) {
    if (typeof file.arrayBuffer === "function") return file.arrayBuffer();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(Error("format"));
      reader.readAsArrayBuffer(file);
    });
  }

  // The collector and the legacy tool share a single reader, merge algorithm and writer.
  // Do not clone thousands of keyed objects into the UI. Immutable, in-memory Blobs
  // hold the exact original matrix and the two distinct print projections until reset.
  const uploadColumns = [...originalColumns, "رقم طلب FIT", "رقم طلب PSA"];
  async function prepareCollector({ origAll, labBorg, labMokh, diagnostics }) {
    const matrix = origAll.map(row => uploadColumns.map(key => String(row[key] ?? "")));
    const bytes = new TextEncoder().encode(JSON.stringify(matrix));
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    const pack = rows => new Blob([JSON.stringify(rows.map(row => printColumns.map(key => row[key])))]);
    return {
      diagnostics,
      count: matrix.length,
      preview: matrix.slice(0, 10),
      hash: Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join(""),
      original: new Blob([bytes]),
      borg: pack(labBorg),
      mokh: pack(labMokh),
      borgCount: labBorg.length,
      mokhCount: labMokh.length,
    };
  }

  async function unpackCollector({ kind, dateIso, site, snapshot }) {
    const unpack = async (blob, columns) => JSON.parse(await blob.text()).map(values => {
      const row = {};
      columns.forEach((column, i) => { row[column] = values[i]; });
      return row;
    });
    if (kind === "orig27") {
      return { kind, dateIso, site, origAll: await unpack(snapshot.original, uploadColumns) };
    }
    const labBorg = kind === "mokh" ? [] : await unpack(snapshot.borg, printColumns);
    const labMokh = kind === "borg" ? [] : await unpack(snapshot.mokh, printColumns);
    const labMerged = kind === "both" ? [...labBorg, ...labMokh] : [];
    return { kind, dateIso, site, labBorg, labMokh, labMerged };
  }

  function createLabEngine() {
    const workbooks = new Map();
    let closed = false;
    function checkOpen() {
      if (closed) throw Error("cancelled");
    }
    return {
      async execute(operation, payload) {
        checkOpen();
        if (!inWorker) {
          await yieldToPage();
          checkOpen();
        }
        if (operation === "ready") return true;
        if (operation === "remove") return workbooks.delete(payload.fileId);
        if (operation === "inspectHandoff") {
          await requireLibrary("reader");
          checkOpen();
          const workbook=readLabWorkbook(payload.buffer,payload.name);
          if (workbook.error) throw Error("ملف Excel تالف أو غير صالح.");
          return OPMHandoffRules.inspect(workbook.sheets.map(sheet=>sheet.matrix),workbook.epoch1904,payload.includeDate!==false);
        }
        if (operation === "import") {
          await requireLibrary("reader");
          const bytes = payload.buffer || (await readFileBytes(payload.file));
          checkOpen();
          const { sheets, error } = readLabWorkbook(bytes, payload.name);
          if (error || !sheets.some((sheet) => sheet.matrix.length > 1)) throw Error(error || "empty");
          workbooks.set(payload.fileId, sheets);
          return { sheetCount: sheets.length };
        }
        if (operation === "process" || operation === "prepare27") {
          const files = payload.files.map((file) => ({ ...file, sheets: file.sheets || workbooks.get(file.id) }));
          if (files.some((file) => !file.sheets)) throw Error("missing");
          const result = await processSheets({ ...payload, files }, checkOpen);
          if (operation === "process") return result;
          workbooks.clear();
          checkOpen();
          return prepareCollector(result);
        }
        if (operation === "export") {
          const options = payload.snapshot ? await unpackCollector(payload) : payload;
          checkOpen();
          const bytes = await exportSheets(options, checkOpen);
          checkOpen();
          return bytes instanceof ArrayBuffer ? bytes : bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
        }
        throw Error("operation");
      },
      dispose() {
        closed = true;
        workbooks.clear();
      },
    };
  }

  function workerEngine() {
    const worker = new Worker(scriptURL);
    let pending;
    let sequence = 0;
    let broken = false;
    function settle(error, result) {
      if (!pending) return;
      const job = pending;
      pending = null;
      clearTimeout(job.timer);
      if (error) job.reject(Error(error));
      else job.resolve(result);
    }
    function lostWorker() {
      broken = true;
      settle("worker");
    }
    worker.onerror = (event) => {
      event.preventDefault();
      lostWorker();
    };
    worker.onmessageerror = lostWorker;
    worker.onmessage = ({ data }) => {
      if (pending && data.id === pending.id) settle(data.error, data.result);
    };
    return {
      execute(operation, payload) {
        if (broken) return Promise.reject(Error("worker"));
        return new Promise((resolve, reject) => {
          const id = ++sequence;
          const timer = setTimeout(
            () => settle(operation === "ready" ? "worker" : "timeout"),
            operation === "ready" ? 5000 : 120000,
          );
          pending = { id, timer, resolve, reject };
          try {
            worker.postMessage({ id, operation, payload });
          } catch {
            settle("worker");
          }
        });
      },
      dispose() {
        settle("cancelled");
        worker.terminate();
      },
    };
  }

  // A job owns one worker and is disposed on completion or when its form is retired.
  // Retain the in-page reader for file:// previews and browsers that block Workers.
  // Never rerun a timed-out merge, or silently replace an imported workbook.
  function createCollectorEngine() {
    let runtime, disposed = false;
    const start = async () => {
      if (disposed) throw Error("cancelled");
      if (runtime) return;
      if (scriptURL && typeof Worker === "function" && /^https?:/.test(scriptURL)) {
        try {
          runtime = workerEngine();
          await runtime.execute("ready");
          return;
        } catch {
          runtime?.dispose();
          if (disposed) throw Error("cancelled");
        }
      }
      runtime = createLabEngine();
    };
    return {
      async execute(operation, payload) {
        await start();
        if (disposed) throw Error("cancelled");
        return runtime.execute(operation, payload);
      },
      dispose() {
        disposed = true;
        runtime?.dispose();
        runtime = null;
      },
    };
  }

  if (!inWorker)
    window.OPM27LabEngine = Object.freeze({
      create: createLabEngine,
      createCollector: createCollectorEngine,
      columns: uploadColumns.slice(),
    });
  if (inWorker) {
    const core = createLabEngine();
    self.onmessage = async ({ data: { id, operation, payload } }) => {
      try {
        const result = await core.execute(operation, payload);
        self.postMessage({ id, result }, operation === "export" ? [result] : []);
      } catch (error) {
        self.postMessage({ id, error: error.message || "operation" });
      }
    };
    return;
  }

  (() => {
    "use strict";

    if (window.OPMLabSheetsTool) return;
    const labIcon =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6"/><path d="M10 3v5.2L5.3 16.5A2.5 2.5 0 0 0 7.4 20h9.2a2.5 2.5 0 0 0 2.1-3.5L14 8.2V3"/><path d="M7.2 15h9.6" stroke-opacity=".55"/><circle cx="10.2" cy="17.3" r="0.8" fill="currentColor" stroke="none"/><circle cx="13.8" cy="16.8" r="0.95" fill="currentColor" stroke="none"/><path d="M16.5 4.5h4v4h-4z" stroke-width="1.5"/></svg>',
      state = {
        files: [],
        activeUploads: 0,
        colMap: {},
        headers: [],
        dateIso: "",
        forceLab: "auto",
        view: "merged",
        q: "",
        processed: !1,
        origAll: [],
        labMerged: [],
        labBorg: [],
        labMokh: [],
        alerts: [],
        diagnostics: [],
      };
    let engine;
    let generation = 0;
    let usePage = false;
    let queuedJob = Promise.resolve();
    let queuedImport = Promise.resolve();
    let importCompleted = 0;
    let importTotal = 0;
    const importErrors = [];
    const importMessages = {
      empty: "الملف مفيهوش صفوف بيانات",
      format: "تعذّرت قراءة محتوى الملف. راجع صيغته أو جرّب فتحه في Excel",
      reader: "تعذّر تحميل مكتبة قراءة Excel من الموقع. تحقق من الاتصال وملفات النشر",
      writer: "تعذّر تحميل مكتبة تصدير Excel من الموقع",
      timeout: "العملية استغرقت وقتًا أطول من المتوقع",
      worker: "تعذّر تشغيل المعالجة",
    };

    function stopEngine() {
      engine?.dispose();
      engine = null;
    }

    async function withEngine(owner, selection, task) {
      assertCurrent(owner, selection);
      try {
        if (!engine) {
          generation++;
          engine = usePage ? createLabEngine() : workerEngine();
          await engine.execute("ready");
          assertCurrent(owner, selection);
        }
        return await task(engine);
      } catch (error) {
        assertCurrent(owner, selection);
        if (
          usePage ||
          ![
            "worker",
            "reader",
            "writer",
            "timeout",
            "SecurityError",
            "ReferenceError",
            "TypeError",
            "NetworkError",
            "NotSupportedError",
          ].some((reason) => reason === error.message || reason === error.name)
        )
          throw error;
        stopEngine();
        usePage = true;
        generation++;
        engine = createLabEngine();
        await yieldToPage();
        assertCurrent(owner, selection);
        return task(engine);
      }
    }

    function queueOperation(owner, task, selection) {
      const job = queuedJob.then(() => {
        assertCurrent(owner, selection);
        return task();
      });
      queuedJob = job.catch(() => {});
      return job;
    }

    function assertCurrent(owner, selection) {
      if (owner !== inputRevision || (selection != null && selection !== resultRevision)) {
        throw Error("cancelled");
      }
    }

    async function loadWorkbook(runtime, entry, owner, selection) {
      assertCurrent(owner, selection);
      const info = await runtime.execute("import", { fileId: entry.id, name: entry.name, file: entry.file });
      assertCurrent(owner, selection);
      entry.generation = generation;
      entry.sheetCount = info.sheetCount;
    }
    function currentRole() {
      return String(document.documentElement.dataset.elAuthRole || document.body.dataset.elAuthRole || "").toLowerCase();
    }
    const currentSite = window.OPM_LAB_SHEETS.getOperatingSite;
    const byId = (e) => document.getElementById(e),
      escapeHtml = (e) =>
        String(e ?? "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
    let v = 0;
    function showStatus(e, t = !1, persistent = false) {
      const n = byId("opmLsInlineStatus");
      if (!n) return;
      clearTimeout(v);
      n.textContent = e;
      n.classList.toggle("is-err", t);
      n.hidden = false;
      if (!persistent)
        v = setTimeout(
          () => {
            n.hidden = true;
          },
          t ? 4500 : 2800,
        );
    }
    let inputRevision = 0;
    let resultRevision = 0;
    let fileSequence = 0;
    let exportPending = false;
    let processing = false;
    let resultPage = 0;
    let alertPage = 0;
    let searchTurn = 0;
    let searchTimer;
    const rowsPerPage = 30;
    const alertsPerPage = 24;
    const rowSearchText = new WeakMap();
    function updateUploadState() {
      const busy = state.activeUploads > 0;
      const uploadStatus = byId("opmLsUploadStatus");
      uploadStatus.hidden = !busy;
      if (busy) uploadStatus.textContent = `جارٍ قراءة الملفات ${importCompleted} من ${importTotal}…`;
      const run = byId("opmLsRunBtn");
      run.disabled = busy || processing || !state.files.length;
      run.textContent = processing ? "جارٍ تجهيز الشيتات…" : "تجهيز الشيتات";
      run.setAttribute("aria-busy", String(processing));
      byId("opmLsAdvBtn").disabled = !state.headers.length;
      byId("opmLsNextStep").textContent = busy
        ? "قراءة الملفات على جهازك"
        : processing
          ? "جارٍ الدمج ومراجعة المكررات"
          : state.processed
            ? state.origAll.length
              ? "تم تجهيز المعاينة"
              : "راجع أعمدة الملفات"
            : state.files.length
              ? "راجع تاريخ الحضور ثم اضغط تجهيز الشيتات"
              : "اختر ملفات معمل واحد أو المعملين";
    }
    function invalidateResults() {
      ++resultRevision;
      ++searchTurn;
      processing = false;
      resultPage = alertPage = 0;
      state.processed = false;
      state.headers = [];
      state.origAll = [];
      state.labMerged = [];
      state.labBorg = [];
      state.labMokh = [];
      state.alerts = [];
      state.diagnostics = [];
      byId("opmLsDiagnostics").replaceChildren();
      byId("opmLsInlineStatus").hidden = true;
      byId("opmLsMapGrid").replaceChildren();
      byId("opmLsAdvBox").hidden = true;
      byId("opmLsAdvBtn").setAttribute("aria-expanded", "false");
      byId("opmLsResSec").hidden = true;
    }
    function showImportErrors() {
      const errors = byId("opmLsImportErrors");
      errors.hidden = !importErrors.length;
      const groups = new Map();
      for (const { name, message } of importErrors) {
        if (!groups.has(message)) groups.set(message, []);
        groups.get(message).push(name);
      }
      errors.innerHTML = Array.from(
        groups,
        ([message, names]) =>
          `<li><strong>${escapeHtml(message)}</strong><div>${names.map((name) => `<bdi>${escapeHtml(name)}</bdi>`).join("، ")}</div></li>`,
      ).join("");
    }

    function importFiles(files, lab) {
      const selected = Array.from(files || []);
      if (!selected.length) return;
      const owner = inputRevision;
      if (!state.activeUploads) {
        importTotal = importCompleted = 0;
        importErrors.length = 0;
        showImportErrors();
      }
      invalidateResults();
      state.activeUploads += selected.length;
      importTotal += selected.length;
      updateUploadState();
      queuedImport = queuedImport.then(async () => {
        for (const file of selected) {
          if (owner !== inputRevision) return;
          const entry = { id: "lab-file-" + ++fileSequence, name: file.name, lab, file };
          try {
            await queueOperation(owner, () => withEngine(owner, undefined, (runtime) => loadWorkbook(runtime, entry, owner)));
            if (owner !== inputRevision) return;
            state.files.push(entry);
            paintFileLists();
          } catch (error) {
            if (owner !== inputRevision) return;
            importErrors.push({ name: file.name, message: importMessages[error.message] || importMessages.format });
            showImportErrors();
          }
          state.activeUploads--;
          importCompleted++;
          updateUploadState();
        }
      });
    }

    function removeWorkbook(id) {
      const entry = state.files.find((file) => file.id === id);
      state.files = state.files.filter((file) => file.id !== id);
      if (entry?.generation === generation && engine) {
        void queueOperation(inputRevision, () => {
          if (entry.generation === generation && engine) {
            return engine.execute("remove", { fileId: id });
          }
        }).catch(() => {});
      }
      invalidateResults();
      paintFileLists();
      updateUploadState();
    }

    function resetLabTool() {
      if (!byId("opmLabSheetsOverlay")) return;
      ++inputRevision;
      stopEngine();
      usePage = false;
      queuedImport = Promise.resolve();
      clearTimeout(searchTimer);
      processing = exportPending = false;
      importErrors.length = 0;
      importCompleted = importTotal = 0;
      showImportErrors();
      state.files = [];
      state.activeUploads = 0;
      state.colMap = {};
      state.headers = [];
      state.forceLab = "auto";
      state.q = "";
      state.view = "merged";
      byId("opmLsAlertsBox").open = false;
      byId("opmLsAlertList").replaceChildren();
      byId("opmLsMapGrid").replaceChildren();
      byId("opmLabSheetsOverlay")
        .querySelectorAll("[data-ls-v]")
        .forEach((button) => {
          const selected = button.dataset.lsV === state.view;
          button.classList.toggle("is-active", selected);
          button.setAttribute("aria-pressed", String(selected));
        });
      byId("opmLsTHead").replaceChildren();
      byId("opmLsTBody").replaceChildren();
      byId("opmLsAdvBox").hidden = true;
      byId("opmLsAdvBtn").setAttribute("aria-expanded", "false");
      byId("opmLsQBox").value = "";
      byId("opmLsInlineStatus").hidden = true;
      byId("opmLabSheetsOverlay")
        .querySelectorAll("[data-ls-force]")
        .forEach((button) => button.classList.toggle("is-active", button.dataset.lsForce === "auto"));
      invalidateResults();
      paintFileLists();
      updateUploadState();
    }
    function paintFileLists() {
      [
        ["borg", "opmLsBorgList", "opmLsBorgEmpty", "opmLsBorgCount"],
        ["mokhtabar", "opmLsMokhList", "opmLsMokhEmpty", "opmLsMokhCount"],
      ].forEach(([e, t, n, s]) => {
        const o = state.files.filter((t) => t.lab === e);
        byId(s) && (byId(s).textContent = `(${o.length} ملف)`);
        const a = byId(t),
          i = byId(n);
        if (a && i) {
          if (!o.length) return ((a.hidden = !0), (i.hidden = !1), void (a.innerHTML = ""));
          ((i.hidden = !0),
            (a.hidden = !1),
            (a.innerHTML = o
              .map(
                (e) =>
                  `\n        <div class="opm-ls-file-row">\n          <span title="${escapeHtml(e.name)}">${escapeHtml(e.name)}</span>\n          <button type="button" data-del="${e.id}" aria-label="حذف">✕</button>\n        </div>\n      `,
              )
              .join("")));
        }
      });
    }
    async function prepareSheets(advance = false) {
      if (state.activeUploads || !state.files.length) return;
      const selected = ++resultRevision;
      ++searchTurn;
      processing = true;
      state.processed = false;
      byId("opmLsResSec").hidden = true;
      byId("opmLsInlineStatus").hidden = true;
      updateUploadState();
      updateExportState();
      const owner = inputRevision;
      const site = currentSite();
      try {
        const files = state.files.slice();
        const dateIso = state.dateIso;
        const colMap = { ...state.colMap };
        const result = await queueOperation(
          owner,
          () =>
            withEngine(owner, selected, async (runtime) => {
              for (const entry of files) {
                if (entry.file && entry.generation !== generation) {
                  await loadWorkbook(runtime, entry, owner, selected);
                  assertCurrent(owner, selected);
                }
              }
              return runtime.execute("process", {
                files: files.map(({ id, name, lab, sheets }) => ({ id, name, lab, sheets })),
                dateIso,
                site,
                colMap,
              });
            }),
          selected,
        );
        if (owner !== inputRevision || selected !== resultRevision) return;
        Object.assign(state, result);
        state.processed = true;
        resultPage = alertPage = 0;
        byId("opmLsResSec").hidden = false;
        prepareMergedView();
        if (!state.labMerged.length && state.origAll.length) chooseView("orig");
        paintDiagnostics();
        if (!byId("opmLsAdvBox").hidden) paintColumnMap();
        $();
        if (state.labMerged.length)
          showStatus(`تم تجهيز ${state.origAll.length} سجل. المجمع بالشروط: ${state.labMerged.length}.`);
        if (advance && !byId("opmLabSheetsOverlay").hidden)
          byId("opmLsResSec").scrollIntoView({
            block: "start",
          });
      } catch (error) {
        if (owner === inputRevision && selected === resultRevision) {
          showStatus(importMessages[error.message] || "تعذّر تجهيز الشيتات. اضغط تجهيز الشيتات للمحاولة مرة تانية.", true);
        }
      } finally {
        if (owner === inputRevision && selected === resultRevision) {
          processing = false;
          updateUploadState();
          updateExportState();
        }
      }
    }
    function chooseView(view) {
      state.view = view;
      resultPage = 0;
      byId("opmLabSheetsOverlay")
        .querySelectorAll("[data-ls-v]")
        .forEach((button) => {
          const selected = button.dataset.lsV === view;
          button.classList.toggle("is-active", selected);
          button.setAttribute("aria-pressed", String(selected));
        });
    }

    function paintDiagnostics() {
      const box = byId("opmLsDiagnostics");
      const notes = [];
      if (!state.origAll.length) {
        notes.push("مفيش صفوف اتعرفت كسجلات. راجع أعمدة الساب أو الرقم القومي أو الاسم من «تعديل الأعمدة».");
      } else if (!state.labMerged.length) {
        notes.push("السجلات موجودة في «الأصلية». مفيش حالات مطابقة لشروط استلام أنبوبة FIT أو سحب عينة PSA.");
      }
      for (const { name, rows, sheets, usedSheets } of state.diagnostics) {
        if (!rows) notes.push(`${name} · مفيش تبويب اتعرفت فيه سجلات. راجع عناوين الأعمدة والبيانات.`);
        else if (usedSheets < sheets)
          notes.push(`${name} · اتجمّع ${usedSheets} من ${sheets} تبويب. التبويبات الباقية فاضية أو أعمدتها محتاجة مراجعة.`);
      }
      box.hidden = !notes.length;
      box.innerHTML = notes.map((note) => `<li>${escapeHtml(note)}</li>`).join("");
    }

    function paintColumnMap() {
      const supported = [
        "__IGN__",
        ...originalColumns.filter((column) => !["م", "اسم المعمل", "تاريخ حضور المعمل", "موقف التشغيل"].includes(column)),
      ];
      byId("opmLsMapGrid").innerHTML = state.headers
        .map(
          (header) => `
    <label class="opm-ls-map-row">
      <span title="${escapeHtml(header.orig)}">${escapeHtml(header.orig)} <small>${escapeHtml(header.lab)}</small></span>
      <select data-o="${escapeHtml(header.orig)}" data-lab="${escapeHtml(header.lab)}" class="opm-ls-msel">
        ${supported.map((column) => `<option value="${escapeHtml(column)}" ${column === header.to ? "selected" : ""}>${column === "__IGN__" ? "تجاهل العمود" : escapeHtml(column)}</option>`).join("")}
      </select>
    </label>`,
        )
        .join("");
    }
    function prepareMergedView() {
      const e = [...state.labBorg, ...state.labMokh];
      state.labMerged = e.map((e, t) => ({
        ...e,
        م: t + 1,
        "اسم المعمل":
          "borg" === state.forceLab ? "معمل البرج" : "mokhtabar" === state.forceLab ? "معمل المختبر" : e["اسم المعمل"],
      }));
    }
    function $() {
      let fit = 0,
        psa = 0;
      for (const row of state.labMerged) {
        if (row["موقف استلام انبوبة الfit"] === "نعم") fit++;
        if (row["موقف تحليل ال PSA"] === "تم سحب العينة") psa++;
      }
      byId("opmLsKFit").textContent = fit;
      byId("opmLsKPsa").textContent = psa;
      byId("opmLsKTot").textContent = fit + psa;
      for (const [id, rows] of [
        ["Orig", state.origAll],
        ["Merged", state.labMerged],
        ["Borg", state.labBorg],
        ["Mokh", state.labMokh],
      ]) {
        byId("opmLsC" + id).textContent = byId("opmLsT" + id).textContent = rows.length;
      }
      const alerts = byId("opmLsAlertsBox");
      alerts.hidden = !state.alerts.length;
      byId("opmLsAlertTotal").textContent = state.alerts.length;
      if (alerts.open) paintAlerts();
      updateExportState();
      void paintTable();
    }
    function paintAlerts() {
      const start = alertPage * alertsPerPage;
      byId("opmLsAlertList").innerHTML = state.alerts
        .slice(start, start + alertsPerPage)
        .map(
          (alert) => `
    <div class="opm-ls-arow">
      <div><span class="opm-ls-atag">${escapeHtml(alert.lab)}</span> <b>${escapeHtml(alert.name)}</b> <small>(${escapeHtml(alert.sap)})</small></div>
      <span class="opm-ls-adet ${alert.type === "merge" ? "is-ok" : "is-warn"}">${escapeHtml(alert.detail)}</span>
    </div>`,
        )
        .join("");
      paintPager("Alerts", alertPage, alertsPerPage, state.alerts.length);
    }
    function paintPager(name, page, size, count) {
      const start = page * size;
      byId("opmLs" + name + "Range").textContent = count ? `${start + 1}–${Math.min(start + size, count)} من ${count}` : "0";
      byId("opmLs" + name + "Prev").disabled = start === 0;
      byId("opmLs" + name + "Next").disabled = start + size >= count;
    }
    async function paintTable() {
      if (!state.processed) return;
      const turn = ++searchTurn;
      const columns = state.view === "orig" ? originalColumns : printColumns;
      const rows = {
        orig: state.origAll,
        borg: state.labBorg,
        mokh: state.labMokh,
        merged: state.labMerged,
      }[state.view];
      const query = normalizeText(state.q);
      let matched = rows;
      if (query) {
        matched = [];
        let nextYield = performance.now() + 8;
        for (const row of rows) {
          let values = rowSearchText.get(row);
          if (!values) {
            values = columns.map((column) => normalizeText(row[column] ?? ""));
            rowSearchText.set(row, values);
          }
          if (values.some((value) => value.includes(query))) matched.push(row);
          if (performance.now() >= nextYield) {
            await new Promise((resolve) => setTimeout(resolve, 0));
            if (turn !== searchTurn) return;
            nextYield = performance.now() + 8;
          }
        }
      }
      resultPage = Math.min(resultPage, Math.max(0, Math.ceil(matched.length / rowsPerPage) - 1));
      const offset = resultPage * rowsPerPage;
      byId("opmLsTEmpty").hidden = Boolean(matched.length);
      byId("opmLsTHead").innerHTML = matched.length
        ? `<tr>${columns.map((column) => `<th scope="col">${escapeHtml(column)}</th>`).join("")}</tr>`
        : "";
      byId("opmLsTBody").innerHTML = matched
        .slice(offset, offset + rowsPerPage)
        .map((row) => `<tr>${columns.map((column) => `<td>${escapeHtml(row[column] ?? "")}</td>`).join("")}</tr>`)
        .join("");
      paintPager("Results", resultPage, rowsPerPage, matched.length);
    }
    function updateExportState() {
      const counts = {
        Orig: state.origAll.length,
        Both: state.labMerged.length,
        Borg: state.labBorg.length,
        Mokh: state.labMokh.length,
      };
      for (const [kind, count] of Object.entries(counts)) {
        const button = byId("opmLsExp" + kind);
        button.disabled = processing || exportPending || !state.processed || !count;
        button.setAttribute("aria-busy", String(exportPending));
      }
    }
    async function downloadWorkbook(kind) {
      if (!state.processed || state.activeUploads || processing || exportPending) return;
      exportPending = true;
      updateExportState();
      const owner = inputRevision;
      const revision = resultRevision;
      const site = currentSite();
      const labels = {
        orig: "الأصلية",
        borg: "البرج",
        mokh: "المختبر",
        both: "المجمع_والمعامل",
      };
      const label = labels[kind];
      const date = formatVisitDate(state.dateIso).replaceAll("/", "-");
      showStatus("جارٍ إنشاء ملف Excel…", false, true);
      try {
        const bytes = await queueOperation(
          owner,
          () =>
            withEngine(owner, revision, (runtime) =>
              runtime.execute("export", {
                kind,
                dateIso: state.dateIso,
                site,
                forceLab: state.forceLab,
                origAll: kind === "orig" ? state.origAll : [],
                labMerged: kind === "both" ? state.labMerged : [],
                labBorg: kind === "both" || kind === "borg" ? state.labBorg : [],
                labMokh: kind === "both" || kind === "mokh" ? state.labMokh : [],
              }),
            ),
          revision,
        );
        if (owner !== inputRevision || revision !== resultRevision || !state.processed) return;
        const url = URL.createObjectURL(
          new Blob([bytes], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          }),
        );
        const link = document.createElement("a");
        link.href = url;
        link.download = `ELARABY_${site}_${label}_${date}.xlsx`;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        showStatus("تم تجهيز ملف Excel للتحميل.");
      } catch (error) {
        if (owner === inputRevision && revision === resultRevision)
          showStatus(importMessages[error.message] || "تعذّر تجهيز ملف Excel. أعد المحاولة.", true);
      } finally {
        if (owner === inputRevision) {
          exportPending = false;
          updateExportState();
        }
      }
    }
    function syncSite() {
      const e = byId("opmLsSiteBadge"),
        t = currentSite();
      e && (e.textContent = "موقف التشغيل: " + t);
      const n = byId("opmLsOrigDesc");
      n && (n.textContent = `تشمل كل الحالات وموقف FIT ومسؤول العيادة وموقع ${t}.`);
      const s = byId("opmLsAdminSiteSw");
      if (s) {
        const e = "admin" === currentRole();
        ((s.hidden = !e),
          s.querySelectorAll("[data-ls-site]").forEach((e) => e.classList.toggle("is-active", e.dataset.lsSite === t)));
      }
    }
    function pager(name) {
      return `<nav class="opm-ls-pager" aria-label="${name === "Alerts" ? "صفحات التنبيهات" : "صفحات المعاينة"}">
    <button type="button" id="opmLs${name}Prev" disabled>السابق</button>
    <span id="opmLs${name}Range" role="status"></span>
    <button type="button" id="opmLs${name}Next" disabled>التالي</button>
  </nav>`;
    }
    function bindLabPaging() {
      byId("opmLsResultsPrev").onclick = () => {
        resultPage--;
        void paintTable();
      };
      byId("opmLsResultsNext").onclick = () => {
        resultPage++;
        void paintTable();
      };
      byId("opmLsAlertsPrev").onclick = () => {
        alertPage--;
        paintAlerts();
      };
      byId("opmLsAlertsNext").onclick = () => {
        alertPage++;
        paintAlerts();
      };
      byId("opmLsAlertsBox").ontoggle = () => {
        if (byId("opmLsAlertsBox").open) paintAlerts();
      };
    }
    function openTool() {
      if(document.documentElement.dataset.elAuthRole==="qc")return;
      const active = document.activeElement;
      const e = (function () {
        let e = byId("opmLabSheetsOverlay");
        if (e) return e;
        function t(e, t, n) {
          const s = byId(e),
            o = byId(t);
          (["dragenter", "dragover"].forEach((e) =>
            s.addEventListener(e, (e) => {
              (e.preventDefault(), s.classList.add("is-over"));
            }),
          ),
            ["dragleave", "drop"].forEach((e) =>
              s.addEventListener(e, (e) => {
                (e.preventDefault(), s.classList.remove("is-over"));
              }),
            ),
            s.addEventListener("drop", (e) => {
              e.dataTransfer?.files && importFiles(e.dataTransfer.files, n);
            }),
            o.addEventListener("change", (e) => {
              e.target.files && (importFiles(e.target.files, n), (e.target.value = ""));
            }));
        }
        return (
          (e = document.createElement("dialog")),
          e.setAttribute("aria-labelledby", "opmLsTitle"),
          (e.id = "opmLabSheetsOverlay"),
          (e.className = "opm-ls-overlay"),
          (e.dir = "rtl"),
          (e.hidden = !0),
          (e.innerHTML = `

      <div class="opm-ls-shell">
        <header class="opm-ls-head">
          <div class="opm-ls-head-r">
            <button type="button" id="opmLsCloseBtn" class="opm-ls-back">→ العودة للموقع</button>
            <div class="opm-ls-title">
              <span class="opm-ls-ico">${labIcon}</span>
              <div>
                <h2 id="opmLsTitle">شيتات المعامل</h2>
                <small id="opmLsNextStep" aria-live="polite"></small>
              </div>
            </div>
          </div>
          <div class="opm-ls-head-l">
            <span id="opmLsSiteBadge" class="opm-ls-site-pill">موقف التشغيل: قويسنا</span>
            <div id="opmLsAdminSiteSw" class="opm-ls-site-sw" hidden>
              <button type="button" data-ls-site="قويسنا">قويسنا</button>
              <button type="button" data-ls-site="بنها">بنها</button>
            </div>
            <button type="button" id="opmLsResetBtn" class="opm-ls-ghost is-danger">مسح الملفات</button>
          </div>
        </header>

        <main class="opm-ls-main"><div id="opmLsInlineStatus" class="opm-ls-inline-status" role="status" hidden></div>
          \x3c!-- STEP 1 --\x3e
          <section class="opm-ls-card">
            <div class="opm-ls-sec-hd">
              <div><span class="opm-ls-num">1</span><h3>ملفات المعامل</h3></div>
              <span id="opmLsUploadStatus" class="opm-ls-pulse" role="status" hidden>جارٍ قراءة الملفات…</span>
            </div>
            <ul id="opmLsImportErrors" class="opm-ls-file-notes" aria-live="polite" hidden></ul>
            <div class="opm-ls-drop-grid">
              <div id="opmLsDropBorg" class="opm-ls-drop is-borg">
                <div class="opm-ls-drop-top">
                  <span><i></i><b>معمل البرج</b> <em id="opmLsBorgCount">(0 ملف)</em></span>
                  <button type="button" id="opmLsBtnBorg" class="opm-ls-pick is-borg">+ اختر ملفات</button>
                  <input id="opmLsInBorg" type="file" multiple accept=".xlsx,.xls,.xlsb,.csv" hidden>
                </div>
                <div id="opmLsBorgEmpty" class="opm-ls-empty"><span class="opm-ls-drop-art is-borg" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6h10M17 6v9l-7.5 13A4 4 0 0 0 13 34h14a4 4 0 0 0 3.5-6L23 15V6"/><path d="M12.5 25h15" stroke-opacity=".5"/><circle cx="17" cy="29" r="1.4" fill="currentColor" stroke="none"/><circle cx="23" cy="28" r="1.8" fill="currentColor" stroke="none"/></svg></span><b>اسحب شيتات معمل البرج هنا</b><small>أو اضغط لاختيار ملف أو أكثر (XLSX، XLS، XLSB، CSV)</small></div>
                <div id="opmLsBorgList" class="opm-ls-flist" hidden></div>
              </div>
              <div id="opmLsDropMokh" class="opm-ls-drop is-mokh">
                <div class="opm-ls-drop-top">
                  <span><i></i><b>معمل المختبر</b> <em id="opmLsMokhCount">(0 ملف)</em></span>
                  <button type="button" id="opmLsBtnMokh" class="opm-ls-pick is-mokh">+ اختر ملفات</button>
                  <input id="opmLsInMokh" type="file" multiple accept=".xlsx,.xls,.xlsb,.csv" hidden>
                </div>
                <div id="opmLsMokhEmpty" class="opm-ls-empty"><span class="opm-ls-drop-art is-mokh" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="13" y="6" width="14" height="28" rx="7"/><path d="M13 21h14" stroke-opacity=".55"/><path d="M17 13h6M17 17h4"/><circle cx="20" cy="27" r="2.2" fill="currentColor" stroke="none"/></svg></span><b>اسحب شيتات معمل المختبر هنا</b><small>أو اضغط لاختيار ملف أو أكثر (XLSX، XLS، XLSB، CSV)</small></div>
                <div id="opmLsMokhList" class="opm-ls-flist" hidden></div>
              </div>
            </div>
          </section>

          \x3c!-- STEP 2 --\x3e
          <section class="opm-ls-card">
            <div class="opm-ls-run-row">
              <div class="opm-ls-sec-hd" style="margin:0"><div><span class="opm-ls-num">2</span><h3>التاريخ والتجهيز</h3></div></div>
              <div class="opm-ls-run-ctrl">
                <label class="opm-ls-date-box">
                  <span>تاريخ الحضور:</span>
                  <input id="opmLsDateInp" type="date">
                  <span id="opmLsDateTag" class="opm-ls-date-tag"></span>
                </label>
                <button type="button" id="opmLsRunBtn" class="opm-ls-primary" disabled>تجهيز الشيتات</button>
              </div>
            </div>
            <div class="opm-ls-hint-bar">
              <button type="button" id="opmLsAdvBtn" class="opm-ls-link" aria-controls="opmLsAdvBox" aria-expanded="false">تعديل الأعمدة</button>
            </div>
            <div id="opmLsAdvBox" class="opm-ls-adv" hidden>
              <div class="opm-ls-adv-hd">
                <span>ربط الأعمدة المكتشفة</span>
                <button type="button" id="opmLsApplyMapBtn" class="opm-ls-pick is-borg">تطبيق</button>
              </div>
              <div id="opmLsMapGrid" class="opm-ls-map-grid"></div>
            </div>
          </section>

          \x3c!-- STEP 3 --\x3e
          <section id="opmLsResSec" class="opm-ls-res" hidden>
            <ul id="opmLsDiagnostics" class="opm-ls-card opm-ls-file-notes" aria-live="polite" hidden></ul>
            <div class="opm-ls-kpis">
              <div class="opm-ls-kpi is-teal"><small>تحاليل FIT (نعم)</small><strong id="opmLsKFit">0</strong></div>
              <div class="opm-ls-kpi is-sky"><small>تحاليل PSA (تم سحب العينة)</small><strong id="opmLsKPsa">0</strong></div>
              <div class="opm-ls-kpi is-hero"><small>الإجمالي (FIT + PSA)</small><strong id="opmLsKTot">0</strong></div>
            </div>

            <div class="opm-ls-card">
              <div class="opm-ls-sec-hd"><div><span class="opm-ls-num">3</span><h3>تصدير Excel</h3></div></div>
              <div class="opm-ls-exp-grid">
                <div class="opm-ls-exp-box">
                  <div>
                    <h4>1) النسخة الأصلية (كل البيانات بدون شروط)</h4>
                    <p id="opmLsOrigDesc">تشمل كل الحالات وموقف FIT ومسؤول العيادة.</p>
                  </div>
                  <button type="button" id="opmLsExpOrig" class="opm-ls-primary" style="width:100%">⬇ تحميل النسخة الأصلية (<span id="opmLsCOrig">0</span>)</button>
                </div>
                <div class="opm-ls-exp-box is-sky">
                  <div>
                    <h4>2) المجمع ونسخ المعامل (مطبق عليها الشروط للطباعة)</h4>
                    <div class="opm-ls-force-row">
                      <span>اسم المعمل:</span>
                      <button type="button" data-ls-force="auto" class="opm-ls-fbtn is-active">عادي (البرج والمختبر)</button>
                      <button type="button" data-ls-force="borg" class="opm-ls-fbtn">الكل برج</button>
                      <button type="button" data-ls-force="mokhtabar" class="opm-ls-fbtn">الكل مختبر</button>
                    </div>
                  </div>
                  <div class="opm-ls-exp-btns">
                    <button type="button" id="opmLsExpBoth" class="opm-ls-dark-btn">المجمع بالشروط + المعملين (<span id="opmLsCMerged">0</span>)</button>
                    <button type="button" id="opmLsExpBorg" class="opm-ls-pick is-borg">البرج (<span id="opmLsCBorg">0</span>)</button>
                    <button type="button" id="opmLsExpMokh" class="opm-ls-pick is-mokh">المختبر (<span id="opmLsCMokh">0</span>)</button>
                  </div>
                </div>
              </div>
            </div>

            <details id="opmLsAlertsBox" class="opm-ls-card opm-ls-alerts" hidden>
              <summary class="opm-ls-alerts-hd">
                <b>تنبيهات الدمج والمكررات (<span id="opmLsAlertTotal">0</span>)</b>
              </summary>
              <div id="opmLsAlertList" class="opm-ls-alist"></div>
              ${pager("Alerts")}
            </details>

            <div class="opm-ls-card" style="padding:0;overflow:hidden">
              <div class="opm-ls-tbl-bar">
                <div class="opm-ls-tabs">
                  <button type="button" data-ls-v="merged" class="opm-ls-pill is-active" aria-pressed="true">المجمع بالشروط (<span id="opmLsTMerged">0</span>)</button>
                  <button type="button" data-ls-v="orig" class="opm-ls-pill" aria-pressed="false">الأصلية (<span id="opmLsTOrig">0</span>)</button>
                  <button type="button" data-ls-v="borg" class="opm-ls-pill" aria-pressed="false">البرج (<span id="opmLsTBorg">0</span>)</button>
                  <button type="button" data-ls-v="mokh" class="opm-ls-pill" aria-pressed="false">المختبر (<span id="opmLsTMokh">0</span>)</button>
                </div>
                <input id="opmLsQBox" type="search" class="opm-ls-search" aria-label="البحث في المعاينة" placeholder="الاسم أو الساب أو أي قيمة">
              </div>
              <div class="opm-ls-tbl-wrap">
                <table class="opm-ls-tbl"><thead id="opmLsTHead"></thead><tbody id="opmLsTBody"></tbody></table>
                <div id="opmLsTEmpty" class="opm-ls-empty" hidden>لا توجد صفوف هنا.</div>
              </div>
              ${pager("Results")}
            </div>
          </section>
        </main>
      </div>
    `),
          document.body.appendChild(e),
          bindLabPaging(),
          (state.dateIso = localDate()),
          (byId("opmLsDateInp").value = state.dateIso),
          (byId("opmLsDateTag").textContent = formatVisitDate(state.dateIso)),
          byId("opmLsDateInp").addEventListener("change", (e) => {
            ((state.dateIso = e.target.value || localDate()),
              (byId("opmLsDateTag").textContent = formatVisitDate(state.dateIso)),
              (state.processed || processing) && prepareSheets());
          }),
          byId("opmLsCloseBtn").addEventListener("click", closeTool),
          e.addEventListener("cancel", (event) => {
            event.preventDefault();
            closeTool();
          }),
          t("opmLsDropBorg", "opmLsInBorg", "borg"),
          t("opmLsDropMokh", "opmLsInMokh", "mokhtabar"),
          byId("opmLsBtnBorg").addEventListener("click", () => byId("opmLsInBorg").click()),
          byId("opmLsBorgEmpty").addEventListener("click", () => byId("opmLsInBorg").click()),
          byId("opmLsBtnMokh").addEventListener("click", () => byId("opmLsInMokh").click()),
          byId("opmLsMokhEmpty").addEventListener("click", () => byId("opmLsInMokh").click()),
          ["opmLsBorgList", "opmLsMokhList"].forEach((e) =>
            byId(e).addEventListener("click", (e) => {
              const t = e.target.closest("button[data-del]");
              if (t) removeWorkbook(t.dataset.del);
            }),
          ),
          byId("opmLsRunBtn").addEventListener("click", () => prepareSheets(true)),
          byId("opmLsResetBtn").addEventListener("click", resetLabTool),
          byId("opmLsAdvBtn").addEventListener("click", () => {
            const map = byId("opmLsAdvBox");
            map.hidden = !map.hidden;
            byId("opmLsAdvBtn").setAttribute("aria-expanded", String(!map.hidden));
            if (!map.hidden) paintColumnMap();
          }),
          byId("opmLsApplyMapBtn").addEventListener("click", () => {
            (e.querySelectorAll(".opm-ls-msel").forEach((e) => {
              state.colMap[e.dataset.lab + "|" + e.dataset.o] = e.value;
            }),
              prepareSheets());
          }),
          e.querySelectorAll("[data-ls-force]").forEach((t) =>
            t.addEventListener("click", () => {
              if (state.forceLab === t.dataset.lsForce) return;
              state.forceLab = t.dataset.lsForce;
              e.querySelectorAll("[data-ls-force]").forEach((button) => button.classList.toggle("is-active", button === t));
              if (state.processed && !processing) {
                resultRevision++;
                if (exportPending) byId("opmLsInlineStatus").hidden = true;
                resultPage = 0;
                prepareMergedView();
                $();
              }
            }),
          ),
          e.querySelectorAll("[data-ls-v]").forEach((t) =>
            t.addEventListener("click", () => {
              chooseView(t.dataset.lsV);
              void paintTable();
            }),
          ),
          e.querySelectorAll("[data-ls-site]").forEach((e) =>
            e.addEventListener("click", () => {
              ((document.body.dataset.opmLabSite = e.dataset.lsSite),
                syncSite(),
                (state.processed || processing) && prepareSheets());
            }),
          ),
          byId("opmLsQBox").addEventListener("input", (e) => {
            state.q = e.target.value;
            resultPage = 0;
            ++searchTurn;
            clearTimeout(searchTimer);
            searchTimer = setTimeout(paintTable, 140);
          }),
          byId("opmLsExpOrig").addEventListener("click", () => downloadWorkbook("orig")),
          byId("opmLsExpBoth").addEventListener("click", () => downloadWorkbook("both")),
          byId("opmLsExpBorg").addEventListener("click", () => downloadWorkbook("borg")),
          byId("opmLsExpMokh").addEventListener("click", () => downloadWorkbook("mokh")),
          e
        );
      })();
      syncSite();
      if (e.hidden) e.returnFocus = active;
      e.hidden = false;
      if (!e.open) e.showModal();
      document.body.classList.add("opm-ls-open");
      updateUploadState();
      byId("opmLsCloseBtn").focus();
    }
    function closeTool() {
      const overlay = byId("opmLabSheetsOverlay");
      if (!overlay || overlay.hidden) return;
      overlay.close();
      overlay.hidden = true;
      document.body.classList.remove("opm-ls-open");
      overlay.returnFocus?.focus();
      overlay.returnFocus = null;
    }
    window.OPMSessionModules.subscribe(syncSite);
    document.addEventListener("dashboardRegionChanged", syncSite);
    window.OPMLabSheetsTool = Object.freeze({
      open: openTool,
      close: closeTool,
      reset: resetLabTool,
    });
  })();
})();
