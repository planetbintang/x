#!/usr/bin/env node
/**
 * Pengimpor CSV kamus ke berkas .ieje di akar repositori.
 * Jalankan hanya pada dataset yang Anda berhak gunakan dan distribusikan.
 * Pemakaian: node impor-kamus-ieje.mjs /jalur/kamus.csv
 * CSV wajib memiliki kolom word; kolom arti/type bersifat opsional.
 */
import fs from "node:fs";import path from "node:path";
function parseCSV(t){const a=[];let r=[],f="",q=false;for(let i=0;i<t.length;i++){const c=t[i],n=t[i+1];if(q){if(c==='"'&&n==='"'){f+='"';i++;}else if(c==='"')q=false;else f+=c;}else if(c==='"')q=true;else if(c===","){r.push(f);f="";}else if(c==="\n"){r.push(f);a.push(r);r=[];f="";}else if(c!=="\r")f+=c;}if(f.length||r.length){r.push(f);a.push(r);}return a;}
const input=process.argv[2];if(!input||!fs.existsSync(input)){console.error("Gunakan: node impor-kamus-ieje.mjs /jalur/kamus.csv");process.exit(2);}const rows=parseCSV(fs.readFileSync(input,"utf8"));if(!rows.length)throw Error("CSV kosong");const h=rows.shift().map(x=>x.trim().toLowerCase()),wi=h.indexOf("word"),ai=h.indexOf("arti"),ti=h.indexOf("type");if(wi<0)throw Error("Kolom wajib 'word' tidak ditemukan");
const l=path.basename(process.cwd()).toLowerCase(),expected=/^[a-z]$/.test(l)?l:null,counts=new Map();let imported=0,skipped=0;
for(const r of rows){const word=(r[wi]||"").trim().replace(/\s+/g," ");if(!word||(expected&&word[0].toLowerCase()!==expected)){skipped++;continue;}const key=word.toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu,"-").replace(/^-|-$/g,"")||"kata";const seq=(counts.get(key)||0)+1;counts.set(key,seq);const file=seq===1?key+".ieje":key+"--"+String(seq).padStart(3,"0")+".ieje";const d={format:"planetbintang-kata-ieje/1",kata:word,arti:ai>=0?(r[ai]||"").trim():"",kelas_kata_kode:ti>=0?(r[ti]||"").trim():"",bahasa:"Indonesia",sumber_data:path.basename(input),status_verifikasi:"perlu-verifikasi-sumber-dan-hak-penggunaan"};if(fs.existsSync(file)){skipped++;continue;}fs.writeFileSync(file,JSON.stringify(d,null,2)+"\n",{flag:"wx"});imported++;}
console.log(JSON.stringify({repositori:expected||"tanpa-filter",berkas_ditambahkan:imported,baris_dilewati:skipped},null,2));
