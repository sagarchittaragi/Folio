const $=s=>document.querySelector(s),main=$('main'),dlg=$('dialog'),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),paths={
lab:'M10 4Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4ZM19 1v7M15 5h8',build:'M13 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M10 14l-1 2 3-1L22 5l-3-3L9 12v4',
lib:'M4 4v16M9 4v16M14 5l5 15M3 8h2M8 16h2',
compare:'M3 4h7v16H3zM14 4h7v16h-7z',
student:'M2 8l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 8v8',
save:'M6 21V4q0-1 1-1h10q1 0 1 1v17l-6-4z',
print:'M6 9V3h12v6M6 18H2V9h20v9h-4M6 14h12v7H6zM18 12h1',
share:'M9 8l6-3M9 15l6 4M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
stars:'M10 4Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4ZM19 1v7M15.5 4.5h7M4 3v4M2 5h4',
settings:'M3 6h5m4 0h9M3 17h10m4 0h4M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
key:'M14 14a6 6 0 1 0-4-4L2 18v4h5v-3h3v-3zM16 8h.1',
eye:'M2 12Q12-4 22 12Q12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
bulb:'M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
refresh:'M20 10a8 8 0 1 0-2 8M20 4v6h-6',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.1'}
const icon=k=>paths[k]?'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>':''
const btn=(id,label,k,cls='')=>'<button class="'+cls+'"¶»§q«^