const API = 'https://api.github.com';

function config() {
  const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO } = process.env;
  if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) {
    throw new Error('Missing GitHub configuration. Set GITHUB_TOKEN, GITHUB_OWNER, and GITHUB_REPO in Vercel.');
  }
  return {
    token: GITHUB_TOKEN, owner: GITHUB_OWNER, repo: GITHUB_REPO,
    branch: process.env.GITHUB_BRANCH || 'main',
    path: process.env.GITHUB_FILE_PATH || 'licenses.txt'
  };
}
async function githubRequest(url, options={}) {
  const c=config();
  const res=await fetch(url,{
    ...options,
    headers:{
      'Accept':'application/vnd.github+json',
      'Authorization':`Bearer ${c.token}`,
      'X-GitHub-Api-Version':'2022-11-28',
      'User-Agent':'CuanNearby-License-Admin',
      ...(options.headers||{})
    }
  });
  const data=await res.json().catch(()=>({}));
  if(!res.ok) {
    if(res.status===404) throw new Error('GitHub file not found. Create licenses.txt in the repository first.');
    throw new Error(data.message || `GitHub API error (${res.status})`);
  }
  return data;
}
async function readRecords() {
  const c=config();
  const url=`${API}/repos/${c.owner}/${c.repo}/contents/${encodeURIComponent(c.path).replace(/%2F/g,'/') }?ref=${encodeURIComponent(c.branch)}`;
  const data=await githubRequest(url);
  if(data.type!=='file') throw new Error('Configured GitHub path is not a file.');
  const content=Buffer.from(data.content.replace(/\n/g,''),'base64').toString('utf8');
  const records=content.split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map(line=>{
    const split=line.indexOf('|');
    if(split<1)return null;
    return {service:line.slice(0,split).trim(),serial:line.slice(split+1).trim()};
  }).filter(r=>r&&r.service&&r.serial);
  return {records, sha:data.sha, config:c};
}
async function saveRecords(records, sha, message) {
  const c=config();
  const content=records.map(r=>`${r.service}|${r.serial}`).join('\n') + (records.length?'\n':'');
  const url=`${API}/repos/${c.owner}/${c.repo}/contents/${encodeURIComponent(c.path).replace(/%2F/g,'/')}`;
  const body={message,content:Buffer.from(content,'utf8').toString('base64'),branch:c.branch};
  if(sha)body.sha=sha;
  await githubRequest(url,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
}
module.exports={readRecords,saveRecords};
