(function(){"use strict";const d="314.0.7",p=`https://cdn.jsdelivr.net/pyodide/v${d}/full/`;let r=null,c=null;const f=new Set;async function m(l){return r||(c||(c=(async()=>{l("Starting Python "+d+" in your browser");const{loadPyodide:a}=await import(`${p}pyodide.mjs`),n=await a({indexURL:p});return n.FS.mkdirTree("/data"),r=n,n})()),c)}const g=`
import json as _json, io as _io, base64 as _b64, os as _os
DATA = _json.loads(_DATA_JSON)
FIGS = []
def data_file(name):
    return '/data/' + name
def show():
    import matplotlib.pyplot as plt
    buf = _io.BytesIO()
    plt.gcf().savefig(buf, format='png', dpi=110, bbox_inches='tight')
    plt.close('all')
    FIGS.append(_b64.b64encode(buf.getvalue()).decode())
RESULT = {}
`,y=`
def _clean(v):
    import math
    try:
        import numpy as _np
        if isinstance(v, _np.generic): v = v.item()
        if isinstance(v, _np.ndarray): v = v.tolist()
    except Exception:
        pass
    if isinstance(v, float) and not math.isfinite(v): return None
    if isinstance(v, dict): return {str(k): _clean(x) for k, x in v.items()}
    if isinstance(v, (list, tuple)): return [_clean(x) for x in v]
    return v
_json.dumps({'result': _clean(RESULT), 'figs': FIGS})
`;self.onmessage=async l=>{const{id:a,code:n,packages:b=[],files:_={},data:S=null}=l.data,o=t=>self.postMessage({id:a,type:"status",text:t});let i="";const u=performance.now();try{const t=await m(o),s=[...new Set(b)].filter(e=>!f.has(e));s.length&&(o("Loading "+s.join(", ")),await t.loadPackage(s,{messageCallback:()=>{}}),s.forEach(e=>f.add(e))),o("Loading the packages the code imports"),await t.loadPackagesFromImports(n,{messageCallback:()=>{}});for(const[e,k]of Object.entries(_))t.FS.writeFile("/data/"+e,new Uint8Array(k));t.setStdout({batched:e=>{i+=e+`
`}}),t.setStderr({batched:e=>{i+=e+`
`}}),/\bmatplotlib\b/.test(n)&&await t.runPythonAsync(`import matplotlib
matplotlib.use('Agg')`),t.globals.set("_DATA_JSON",JSON.stringify(S)),o("Running"),await t.runPythonAsync(g+`
`+n);const h=t.runPython(y),{result:v,figs:w}=JSON.parse(h);self.postMessage({id:a,type:"done",ok:!0,result:v,figs:w,stdout:i,ms:performance.now()-u})}catch(t){const s=String(t&&t.message?t.message:t);self.postMessage({id:a,type:"done",ok:!1,error:s.split(`
`).slice(-12).join(`
`),stdout:i,ms:performance.now()-u})}}})();
