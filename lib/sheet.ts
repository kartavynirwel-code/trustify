import { parseCsv } from "./records";
export async function sheet(file: File) {
  if (file.size > 1024 * 1024) throw Error("Maximum file size is 1 MB.");
  if (/\.csv$/i.test(file.name)) return parseCsv(await file.text());
  if (!/\.xlsx$/i.test(file.name))
    throw Error("Save the spreadsheet as .xlsx or CSV.");
  const { unzipSync, strFromU8 } = await import("fflate");
  let bytes = 0;
  const parts = unzipSync(new Uint8Array(await file.arrayBuffer()), {
    filter: (f) => {
      if (!/^xl\/(sharedStrings|worksheets\/sheet1)\.xml$/.test(f.name))
        return false;
      bytes += f.originalSize;
      if (bytes > 4_000_000) throw Error("Workbook is too large.");
      return true;
    },
  });
  function doc(path: string) {
    const xml = strFromU8(parts["xl/" + path + ".xml"]);
    if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw Error("Unsupported workbook.");
    const d = new DOMParser().parseFromString(xml, "application/xml");
    if (d.querySelector("parsererror,f"))
      throw Error("Use values only, without formulas.");
    return d;
  }
  const strings = parts["xl/sharedStrings.xml"]
    ? Array.from(
        doc("sharedStrings").querySelectorAll("si"),
        (s) => s.textContent || "",
      )
    : [];
  if (!parts["xl/worksheets/sheet1.xml"])
    throw Error("Use a workbook with data on Sheet1.");
  return Array.from(doc("worksheets/sheet1").querySelectorAll("row"), (r) => {
    const row: string[] = [];
    for (const c of r.querySelectorAll("c")) {
      const ref = c.getAttribute("r") || "";
      if (!/^[A-Z]\d+$/.test(ref)) throw Error("Use the template columns.");
      const j = ref.charCodeAt(0) - 65;
      const v = c.textContent || "";
      row[j] =
        c.getAttribute("t") === "s"
          ? strings[Number(v)] || ""
          : j === 8 && /^\d{5}$/.test(v)
            ? new Date((Number(v) - 25569) * 86400000)
                .toISOString()
                .slice(0, 10)
            : v;
    }
    return row;
  }).filter((row) => row.some(Boolean));
}
